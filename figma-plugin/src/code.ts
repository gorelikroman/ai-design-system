import { checkColors } from './checks/colors';
import { checkTypography } from './checks/typography';
import { checkRadius } from './checks/radius';
import { checkSpacing } from './checks/spacing';
import { checkTouchTarget } from './checks/touch';
import { checkButtonHierarchy } from './checks/buttons';
import type { Violation } from './types';

// Show the UI panel
figma.showUI(__html__, { width: 400, height: 520 });

// ── Traversal ───────────────────────────────────────────────────────

function pushAll(target: Violation[], source: Violation[]): void {
  for (let i = 0; i < source.length; i++) target.push(source[i]);
}

function traverse(node: SceneNode, violations: Violation[]): void {
  // Per-node checks
  pushAll(violations, checkColors(node));
  pushAll(violations, checkTypography(node));
  pushAll(violations, checkRadius(node));
  pushAll(violations, checkSpacing(node));
  pushAll(violations, checkTouchTarget(node));

  // Recurse into children
  if ('children' in node) {
    for (const child of (node as ChildrenMixin).children) {
      traverse(child as SceneNode, violations);
    }
  }
}

// ── Run Lint ────────────────────────────────────────────────────────

function runLint(): { violations: Violation[]; hasSelection: boolean } {
  const selection = figma.currentPage.selection;

  if (selection.length === 0) {
    return { violations: [], hasSelection: false };
  }

  const violations: Violation[] = [];

  for (const node of selection) {
    traverse(node, violations);
    // Button hierarchy is checked per top-level frame
    pushAll(violations, checkButtonHierarchy(node));
  }

  return { violations, hasSelection: true };
}

// ── Normalize (Capture -> DS) ──────────────────────────────────────

type RGB = { r: number; g: number; b: number };

const COLORS = {
  white: { r: 1, g: 1, b: 1 },
  borderSubtle: { r: 222 / 255, g: 227 / 255, b: 237 / 255 },
  borderDefault: { r: 181 / 255, g: 189 / 255, b: 204 / 255 },
  surfaceMuted: { r: 245 / 255, g: 246 / 255, b: 247 / 255 },
  primaryA: { r: 38 / 255, g: 156 / 255, b: 110 / 255 },
  primaryB: { r: 122 / 255, g: 186 / 255, b: 71 / 255 },
  textPrimary: { r: 8 / 255, g: 8 / 255, b: 10 / 255 },
  textSecondary: { r: 97 / 255, g: 105 / 255, b: 117 / 255 },
  textTertiary: { r: 153 / 255, g: 163 / 255, b: 178 / 255 },
  textDisabled: { r: 166 / 255, g: 176 / 255, b: 191 / 255 },
  textOnPrimary: { r: 1, g: 1, b: 1 },
};

function colorDistance(a: RGB, b: RGB): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function paintToRgb(paint: SolidPaint): RGB {
  return {
    r: paint.color.r,
    g: paint.color.g,
    b: paint.color.b,
  };
}

function nearestSemanticToken(rgb: RGB, kind: 'fill' | 'stroke' | 'text'): string | null {
  const candidates: Array<{ token: string; color: RGB }> =
    kind === 'fill'
      ? [
          { token: 'mapped-surface-background', color: COLORS.white },
          { token: 'mapped-surface-card', color: COLORS.surfaceMuted },
          { token: 'mapped-surface-disabled', color: COLORS.surfaceMuted },
        ]
      : kind === 'stroke'
        ? [
            { token: 'mapped-border-subtle', color: COLORS.borderSubtle },
            { token: 'mapped-border-default', color: COLORS.borderDefault },
          ]
        : [
            { token: 'mapped-text-primary', color: COLORS.textPrimary },
            { token: 'mapped-text-secondary', color: COLORS.textSecondary },
            { token: 'mapped-text-tertiary', color: COLORS.textTertiary },
            { token: 'mapped-text-on-disabled', color: COLORS.textDisabled },
            { token: 'mapped-text-on-primary', color: COLORS.textOnPrimary },
            { token: 'mapped-text-success', color: { r: 97 / 255, g: 163 / 255, b: 51 / 255 } },
          ];

  let best: { token: string; distance: number } | null = null;
  for (const c of candidates) {
    const d = colorDistance(rgb, c.color);
    if (!best || d < best.distance) {
      best = { token: c.token, distance: d };
    }
  }

  // Tolerance in 0..1 color space.
  if (best && best.distance <= 0.12) return best.token;
  return null;
}

function solid(color: RGB, opacity = 1): SolidPaint {
  return { type: 'SOLID', color, opacity };
}

function gradientLR(a: RGB, b: RGB): GradientPaint {
  return {
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops: [
      { position: 0, color: { ...a, a: 1 } },
      { position: 1, color: { ...b, a: 1 } },
    ],
  };
}

function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

type VariableEntry = { key: string; collectionKey: string; variable: Variable };
type VariableIndex = VariableEntry[];
type TextStyleEntry = { key: string; style: TextStyle };
type TextStyleIndex = TextStyleEntry[];

type DirectiveBag = {
  fill?: string;
  stroke?: string;
  text?: string;
};

function parseDirectives(nodeName: string): DirectiveBag {
  const directives: DirectiveBag = {};
  const lower = nodeName.toLowerCase();

  const fill = lower.match(/@fill:([a-z0-9_\-/]+)/);
  const stroke = lower.match(/@stroke:([a-z0-9_\-/]+)/);
  const text = lower.match(/@text:([a-z0-9_\-/]+)/);

  if (fill?.[1]) directives.fill = fill[1];
  if (stroke?.[1]) directives.stroke = stroke[1];
  if (text?.[1]) directives.text = text[1];

  return directives;
}

function candidateNames(raw: string): string[] {
  const base = raw.toLowerCase().trim();
  const dash = base.replace(/[\s_/]+/g, '-');
  const slash = base.replace(/[\s_-]+/g, '/');
  return Array.from(new Set([base, dash, slash]));
}

function semanticTokenCandidates(name: string): string[] {
  const n = name.toLowerCase().trim();
  const out = new Set<string>();

  for (const c of candidateNames(n)) out.add(c);

  const map: Record<string, string[]> = {
    'mapped-surface-background': ['surface/background', 'background', 'neutral/0'],
    'mapped-surface-card': ['surface/card', 'surface/background-subtle', 'neutral/100'],
    'mapped-surface-disabled': ['surface/disabled', 'surface/disabled-light', 'neutral/100'],
    'mapped-surface-primary': ['surface/primary', 'primary/400'],
    'mapped-border-default': ['border/default', 'border/subtle', 'neutral/600'],
    'mapped-border-subtle': ['border/subtle', 'neutral/300'],
    'mapped-text-primary': ['text/primary', 'neutral/1400'],
    'mapped-text-secondary': ['text/secondary', 'neutral/1200'],
    'mapped-text-tertiary': ['text/tertiary', 'neutral/900'],
    'mapped-text-on-primary': ['text/on-primary', 'text/inverse', 'neutral/0'],
    'mapped-text-on-disabled': ['text/on-disabled', 'text/disabled', 'neutral/800'],
  };

  if (map[n]) {
    for (const alias of map[n]) {
      for (const c of candidateNames(alias)) out.add(c);
    }
  }

  return Array.from(out);
}

async function buildVariableIndex(): Promise<VariableIndex> {
  const index: VariableIndex = [];
  const collections = await figma.variables.getLocalVariableCollectionsAsync();

  for (const collection of collections) {
    const collectionKey = normalizeName(collection.name);
    for (const varId of collection.variableIds) {
      const variable = await figma.variables.getVariableByIdAsync(varId);
      if (!variable) continue;
      index.push({
        key: normalizeName(variable.name),
        collectionKey,
        variable,
      });
    }
  }

  return index;
}

function findVariable(index: VariableIndex, names: string[]): Variable | null {
  const normalized = names.map((n) => normalizeName(n));

  for (const n of normalized) {
    const direct = index.find((entry) => entry.key === n);
    if (direct) return direct.variable;
  }

  for (const n of normalized) {
    const contains = index.find((entry) => entry.key.includes(n));
    if (contains) return contains.variable;
  }

  return null;
}

function findVariableFromCollections(
  index: VariableIndex,
  names: string[],
  preferredCollections: string[],
): Variable | null {
  const preferred = preferredCollections.map((n) => normalizeName(n));
  const scoped = index.filter((entry) => preferred.some((p) => entry.collectionKey.includes(p)));
  if (scoped.length === 0) return null;
  return findVariable(scoped, names);
}

async function buildTextStyleIndex(): Promise<TextStyleIndex> {
  const index: TextStyleIndex = [];
  const styles = await figma.getLocalTextStylesAsync();
  for (const s of styles) {
    index.push({ key: normalizeName(s.name), style: s });
  }
  return index;
}

function styleWeightHint(name: string): number {
  const n = name.toLowerCase();
  if (n.includes('thin')) return 100;
  if (n.includes('extralight') || n.includes('extra light')) return 200;
  if (n.includes('light')) return 300;
  if (n.includes('regular')) return 400;
  if (n.includes('medium')) return 500;
  if (n.includes('semibold') || n.includes('semi bold')) return 600;
  if (n.includes('bold')) return 700;
  if (n.includes('extrabold') || n.includes('extra bold')) return 800;
  if (n.includes('black')) return 900;
  return 400;
}

function fontWeightHintFromNode(node: TextNode): number {
  if (node.fontName === figma.mixed) return 400;
  return styleWeightHint((node.fontName as FontName).style);
}

function fontWeightHintFromStyle(style: TextStyle): number {
  const font = style.fontName;
  if (font === figma.mixed) return 400;
  return styleWeightHint((font as FontName).style);
}

function findTextStyle(index: TextStyleIndex, names: string[], node: TextNode): TextStyle | null {
  const targets = names.map((n) => normalizeName(n));
  const nodeSize = typeof node.fontSize === 'number' ? node.fontSize : null;
  const nodeWeight = fontWeightHintFromNode(node);

  let best: { style: TextStyle; score: number; sizeDiff: number } | null = null;

  for (const entry of index) {
    const nameHit = targets.some((t) => entry.key.includes(t));
    if (!nameHit) continue;

    let score = 100;
    let sizeDiff = 0;

    const styleSize = typeof entry.style.fontSize === 'number' ? entry.style.fontSize : null;
    if (nodeSize !== null && styleSize !== null) {
      sizeDiff = Math.abs(styleSize - nodeSize);
      score -= sizeDiff * 12;
    }

    const weightDiff = Math.abs(fontWeightHintFromStyle(entry.style) - nodeWeight);
    score -= weightDiff / 20;

    if (!best || score > best.score) {
      best = { style: entry.style, score, sizeDiff };
    }
  }

  if (!best) return null;
  if (nodeSize !== null && best.sizeDiff > 2) return null;
  return best.style;
}

function applyTextStyleByNames(node: TextNode, styles: TextStyleIndex, names: string[]): boolean {
  const style = findTextStyle(styles, names, node);
  if (!style) return false;
  try {
    node.textStyleId = style.id;
    return true;
  } catch {
    return false;
  }
}

function getFirstNumericModeValue(variable: Variable): number | null {
  const values = Object.values(variable.valuesByMode);
  for (const v of values) {
    if (typeof v === 'number' && Number.isFinite(v)) return v;
  }
  return null;
}

function getClosestNumericDistance(variable: Variable, target: number): number | null {
  let best: number | null = null;
  const values = Object.values(variable.valuesByMode);
  for (const v of values) {
    if (typeof v !== 'number' || !Number.isFinite(v)) continue;
    const d = Math.abs(v - target);
    if (best === null || d < best) best = d;
  }
  return best;
}

function pickNearestFloatByValue(candidates: Variable[], target: number): Variable | null {
  let best: { variable: Variable; distance: number } | null = null;

  for (const variable of candidates) {
    if (variable.resolvedType !== 'FLOAT') continue;
    const distance = getClosestNumericDistance(variable, target);
    if (distance === null) continue;
    if (!best || distance < best.distance) {
      best = { variable, distance };
    }
  }

  return best ? best.variable : null;
}

function pickFloatVariable(variables: VariableIndex, names: string[], value: number): Variable | null {
  const semanticNames = names.flatMap(semanticTokenCandidates);

  const responsiveEntries = variables.filter(
    (entry) => entry.variable.resolvedType === 'FLOAT' && entry.collectionKey.includes('responsive'),
  );

  const responsiveByName = responsiveEntries
    .filter((entry) => semanticNames.some((n) => entry.key.includes(normalizeName(n))))
    .map((entry) => entry.variable);
  const responsiveAny = responsiveEntries.map((entry) => entry.variable);

  // Priority 1: responsive + semantic name + nearest value.
  const bestResponsiveNamed = pickNearestFloatByValue(responsiveByName, value);
  if (bestResponsiveNamed) return bestResponsiveNamed;

  // Priority 2: any responsive float + nearest value.
  const bestResponsive = pickNearestFloatByValue(responsiveAny, value);
  if (bestResponsive) return bestResponsive;

  // Priority 3: all collections, semantic name + nearest value.
  const allByName = variables
    .filter((entry) => entry.variable.resolvedType === 'FLOAT')
    .filter((entry) => semanticNames.some((n) => entry.key.includes(normalizeName(n))))
    .map((entry) => entry.variable);
  const bestNamed = pickNearestFloatByValue(allByName, value);
  if (bestNamed) return bestNamed;

  // Priority 4: any float, nearest value.
  const allFloats = variables
    .filter((entry) => entry.variable.resolvedType === 'FLOAT')
    .map((entry) => entry.variable);
  return pickNearestFloatByValue(allFloats, value);
}

function countUniqueVariables(variables: VariableIndex): number {
  const ids = new Set<string>();
  for (const entry of variables) ids.add(entry.variable.id);
  return ids.size;
}

function countVariablesInCollection(variables: VariableIndex, collectionHint: string): number {
  const hint = normalizeName(collectionHint);
  const ids = new Set<string>();
  for (const entry of variables) {
    if (entry.collectionKey.includes(hint)) ids.add(entry.variable.id);
  }
  return ids.size;
}

function bindNumericVariable(node: SceneNode, field: string, variable: Variable): boolean {
  const bindable = node as unknown as {
    setBoundVariable: (field: string, variable: Variable) => void;
  };
  try {
    bindable.setBoundVariable(field, variable);
    return true;
  } catch {
    return false;
  }
}

function bindNumericLayoutVariables(node: SceneNode, variables: VariableIndex): number {
  let binds = 0;

  const bindByValue = (field: string, value: number, names: string[]): void => {
    const variable = pickFloatVariable(variables, names, value);
    if (variable && bindNumericVariable(node, field, variable)) binds++;
  };

  const layoutNode = node as unknown as {
    itemSpacing?: number;
    paddingTop?: number;
    paddingBottom?: number;
    paddingLeft?: number;
    paddingRight?: number;
    cornerRadius?: number;
    strokeWeight?: number;
  };

  if (typeof layoutNode.itemSpacing === 'number') {
    bindByValue('itemSpacing', layoutNode.itemSpacing, ['gap', 'vertical_gap', 'horizontal_gap', 'size-gap']);
  }
  if (typeof layoutNode.paddingTop === 'number') {
    bindByValue('paddingTop', layoutNode.paddingTop, ['padding', 'vertical_paddings', 'vertical-padding', 'size-gap']);
  }
  if (typeof layoutNode.paddingBottom === 'number') {
    bindByValue('paddingBottom', layoutNode.paddingBottom, ['padding', 'vertical_paddings', 'vertical-padding', 'size-gap']);
  }
  if (typeof layoutNode.paddingLeft === 'number') {
    bindByValue('paddingLeft', layoutNode.paddingLeft, ['padding', 'horizontal_paddings', 'horizontal-padding', 'size-gap']);
  }
  if (typeof layoutNode.paddingRight === 'number') {
    bindByValue('paddingRight', layoutNode.paddingRight, ['padding', 'horizontal_paddings', 'horizontal-padding', 'size-gap']);
  }
  if (typeof layoutNode.cornerRadius === 'number') {
    bindByValue('cornerRadius', layoutNode.cornerRadius, ['radius', 'border-radius', 'size-radius']);
  }
  if (typeof layoutNode.strokeWeight === 'number') {
    bindByValue('strokeWeight', layoutNode.strokeWeight, ['border-weight', 'stroke-weight', 'border']);
  }

  return binds;
}

function bindSolidPaintVariable(paint: SolidPaint, variable: Variable): SolidPaint {
  const variablesApi = figma.variables as unknown as {
    setBoundVariableForPaint: (paint: SolidPaint, field: 'color', variable: Variable) => SolidPaint;
  };
  return variablesApi.setBoundVariableForPaint(paint, 'color', variable);
}

function bindFillVariable(node: SceneNode, variable: Variable): boolean {
  if (!('fills' in node) || node.fills === figma.mixed) return false;
  const current = node.fills;
  const solidPaint = (current.find((p) => p.type === 'SOLID') as SolidPaint | undefined) || solid(COLORS.white);
  try {
    const bound = bindSolidPaintVariable(solidPaint, variable);
    node.fills = [bound];
    return true;
  } catch {
    return false;
  }
}

function bindStrokeVariable(node: SceneNode, variable: Variable): boolean {
  if (!('strokes' in node) || node.strokes === figma.mixed) return false;
  const current = node.strokes;
  const solidPaint = (current.find((p) => p.type === 'SOLID') as SolidPaint | undefined) || solid(COLORS.borderDefault);
  try {
    const bound = bindSolidPaintVariable(solidPaint, variable);
    node.strokes = [bound];
    return true;
  } catch {
    return false;
  }
}

function bindTextVariable(node: TextNode, variable: Variable): boolean {
  if (node.fills === figma.mixed) return false;
  const current = node.fills;
  const solidPaint = (current.find((p) => p.type === 'SOLID') as SolidPaint | undefined) || solid(COLORS.textPrimary);
  try {
    const bound = bindSolidPaintVariable(solidPaint, variable);
    node.fills = [bound];
    return true;
  } catch {
    return false;
  }
}

function autoBindFillFromCurrentColor(node: SceneNode, variables: VariableIndex): boolean {
  if (!('fills' in node) || node.fills === figma.mixed) return false;
  const solidPaint = node.fills.find((p) => p.type === 'SOLID') as SolidPaint | undefined;
  if (!solidPaint) return false;
  const token = nearestSemanticToken(paintToRgb(solidPaint), 'fill');
  if (!token) return false;
  const variable = findVariable(variables, semanticTokenCandidates(token));
  if (!variable) return false;
  return bindFillVariable(node, variable);
}

function autoBindStrokeFromCurrentColor(node: SceneNode, variables: VariableIndex): boolean {
  if (!('strokes' in node) || node.strokes === figma.mixed) return false;
  const solidPaint = node.strokes.find((p) => p.type === 'SOLID') as SolidPaint | undefined;
  if (!solidPaint) return false;
  const token = nearestSemanticToken(paintToRgb(solidPaint), 'stroke');
  if (!token) return false;
  const variable = findVariable(variables, semanticTokenCandidates(token));
  if (!variable) return false;
  return bindStrokeVariable(node, variable);
}

function autoBindTextFromCurrentColor(node: TextNode, variables: VariableIndex): boolean {
  if (node.fills === figma.mixed) return false;
  const solidPaint = node.fills.find((p) => p.type === 'SOLID') as SolidPaint | undefined;
  if (!solidPaint) return false;
  const token = nearestSemanticToken(paintToRgb(solidPaint), 'text');
  if (!token) return false;
  const variable = findVariable(variables, semanticTokenCandidates(token));
  if (!variable) return false;
  return bindTextVariable(node, variable);
}

function hasAllowedFont(node: TextNode): boolean {
  if (node.fontName === figma.mixed) return false;
  const family = (node.fontName as FontName).family;
  return family === 'Poppins' || family === 'Roboto';
}

async function setTextStyle(
  node: TextNode,
  font: FontName,
  color?: RGB,
  underline?: boolean,
): Promise<boolean> {
  let updated = false;
  try {
    await figma.loadFontAsync(font);
    node.fontName = font;
    updated = true;
  } catch {
    // Keep going if font style isn't available.
  }

  if (color) {
    node.fills = [solid(color)];
    updated = true;
  }

  if (typeof underline === 'boolean') {
    node.textDecoration = underline ? 'UNDERLINE' : 'NONE';
    updated = true;
  }

  return updated;
}

function setFillsIfPossible(node: SceneNode, paints: Paint[]): boolean {
  if (!('fills' in node)) return false;
  if (node.fills === figma.mixed) return false;
  node.fills = paints;
  return true;
}

function setStrokesIfPossible(node: SceneNode, paints: Paint[], strokeWeight = 1): boolean {
  if (!('strokes' in node)) return false;
  if (node.strokes === figma.mixed) return false;
  node.strokes = paints;
  node.strokeWeight = strokeWeight;
  return true;
}

function setRadiusIfPossible(node: SceneNode, radius: number): boolean {
  if (!('cornerRadius' in node)) return false;
  node.cornerRadius = radius;
  return true;
}

function getTextDescendants(node: BaseNode): TextNode[] {
  if (!('findAll' in node)) return [];
  return node.findAll((n) => n.type === 'TEXT') as TextNode[];
}

function findFirstText(node: BaseNode): TextNode | null {
  const texts = getTextDescendants(node);
  return texts.length > 0 ? texts[0] : null;
}

type NormalizeStats = {
  updates: number;
  binds: number;
  missing: Set<string>;
};

async function normalizeNode(
  node: SceneNode,
  variables: VariableIndex,
  textStyles: TextStyleIndex,
): Promise<NormalizeStats> {
  let updates = 0;
  let binds = 0;
  const missing = new Set<string>();
  const n = node.name.toLowerCase();
  const directives = parseDirectives(node.name);

  const bindTextByNames = (textNode: TextNode, names: string[]): boolean => {
    const variable = findVariable(variables, names.flatMap(semanticTokenCandidates));
    if (!variable) {
      if (names[0]) missing.add(names[0]);
      return false;
    }
    return bindTextVariable(textNode, variable);
  };

  const bindFillByNames = (targetNode: SceneNode, names: string[]): boolean => {
    const variable = findVariable(variables, names.flatMap(semanticTokenCandidates));
    if (!variable) {
      if (names[0]) missing.add(names[0]);
      return false;
    }
    return bindFillVariable(targetNode, variable);
  };

  const bindStrokeByNames = (targetNode: SceneNode, names: string[]): boolean => {
    const variable = findVariable(variables, names.flatMap(semanticTokenCandidates));
    if (!variable) {
      if (names[0]) missing.add(names[0]);
      return false;
    }
    return bindStrokeVariable(targetNode, variable);
  };

  if (node.type === 'TEXT') {
    const parentName = node.parent ? node.parent.name.toLowerCase() : '';
    const isButtonText = parentName.includes('mainbutton') || parentName.includes('tab');
    const isLabelText = parentName.includes('label');
    const isHeading = parentName.includes('heading') || (typeof node.fontSize === 'number' && node.fontSize >= 20);

    if (!hasAllowedFont(node) || isHeading || isButtonText || isLabelText) {
      if (isHeading) {
        if (await setTextStyle(node, { family: 'Poppins', style: 'SemiBold' }, COLORS.textPrimary)) updates++;
        if (bindTextByNames(node, candidateNames(directives.text || 'mapped-text-primary'))) binds++;
        if (applyTextStyleByNames(node, textStyles, ['h1', 'heading', 'title', 'text-h1'])) updates++;
      } else if (isButtonText) {
        if (await setTextStyle(node, { family: 'Poppins', style: 'Medium' })) updates++;
        if (directives.text && bindTextByNames(node, candidateNames(directives.text))) binds++;
        if (applyTextStyleByNames(node, textStyles, ['button', 'text-button', 'cta'])) updates++;
      } else if (isLabelText) {
        if (await setTextStyle(node, { family: 'Roboto', style: 'Regular' }, COLORS.textSecondary)) updates++;
        if (bindTextByNames(node, candidateNames(directives.text || 'mapped-text-secondary'))) binds++;
        if (applyTextStyleByNames(node, textStyles, ['label', 'text-label', 'caption'])) updates++;
      } else if (await setTextStyle(node, { family: 'Poppins', style: 'Regular' })) {
        updates++;
        if (applyTextStyleByNames(node, textStyles, ['body', 'text-body', 'paragraph'])) updates++;
      }
    }

    // Fallback: bind text by current color if still not token-bound by rule.
    if (autoBindTextFromCurrentColor(node, variables)) binds++;
  }

  if (n === 'text input') {
    if (setFillsIfPossible(node, [solid(COLORS.white)])) updates++;
    if (setStrokesIfPossible(node, [solid(COLORS.borderDefault)], 1)) updates++;
    if (setRadiusIfPossible(node, 8)) updates++;
    if (bindFillByNames(node, candidateNames(directives.fill || 'mapped-surface-background'))) binds++;
    if (bindStrokeByNames(node, candidateNames(directives.stroke || 'mapped-border-default'))) binds++;
  }

  // Generic fallback for captured frames with loose naming.
  if (autoBindFillFromCurrentColor(node, variables)) binds++;
  if (autoBindStrokeFromCurrentColor(node, variables)) binds++;
  binds += bindNumericLayoutVariables(node, variables);

  if (n === 'mainprogressbar') {
    if (setFillsIfPossible(node, [solid(COLORS.surfaceMuted)])) updates++;
    if (setRadiusIfPossible(node, 999)) updates++;
    if (bindFillByNames(node, candidateNames(directives.fill || 'mapped-surface-card'))) binds++;
    if ('children' in node && node.children.length > 0) {
      const fillChild = node.children[0] as SceneNode;
      if (setFillsIfPossible(fillChild, [gradientLR(COLORS.primaryA, COLORS.primaryB)])) updates++;
      if (setRadiusIfPossible(fillChild, 999)) updates++;
    }
  }

  if (n === 'tab list') {
    if (setFillsIfPossible(node, [solid(COLORS.surfaceMuted)])) updates++;
    if (setRadiusIfPossible(node, 12)) updates++;
    if (bindFillByNames(node, candidateNames(directives.fill || 'mapped-surface-card'))) binds++;
  }

  if (n === 'tab') {
    const label = findFirstText(node);
    const text = label?.characters?.toLowerCase() || '';
    if (text.includes('for myself')) {
      if (setFillsIfPossible(node, [gradientLR(COLORS.primaryA, COLORS.primaryB)])) updates++;
      if (label && (await setTextStyle(label, { family: 'Poppins', style: 'Medium' }, COLORS.textOnPrimary, false))) updates++;
      if (label && bindTextByNames(label, candidateNames(directives.text || 'mapped-text-on-primary'))) binds++;
    } else {
      if (setFillsIfPossible(node, [])) updates++;
      if (label && (await setTextStyle(label, { family: 'Poppins', style: 'Regular' }, COLORS.textTertiary, false))) updates++;
      if (label && bindTextByNames(label, candidateNames(directives.text || 'mapped-text-tertiary'))) binds++;
    }
    if (setRadiusIfPossible(node, 8)) updates++;
  }

  if (n === 'mainbutton') {
    const label = findFirstText(node);
    const text = label?.characters?.toLowerCase() || '';

    if (text.includes('skip')) {
      if (setFillsIfPossible(node, [])) updates++;
      if (setStrokesIfPossible(node, [], 0)) updates++;
      if (label && (await setTextStyle(label, { family: 'Poppins', style: 'Medium' }, COLORS.textSecondary, true))) updates++;
      if (label && bindTextByNames(label, candidateNames(directives.text || 'mapped-text-secondary'))) binds++;
    } else if (text.includes('continue')) {
      if (setFillsIfPossible(node, [solid(COLORS.surfaceMuted)])) updates++;
      if (setStrokesIfPossible(node, [], 0)) updates++;
      if (label && (await setTextStyle(label, { family: 'Poppins', style: 'Medium' }, COLORS.textDisabled, false))) updates++;
      if (bindFillByNames(node, candidateNames(directives.fill || 'mapped-surface-disabled'))) binds++;
      if (label && bindTextByNames(label, candidateNames(directives.text || 'mapped-text-on-disabled'))) binds++;
    } else {
      if (setFillsIfPossible(node, [gradientLR(COLORS.primaryA, COLORS.primaryB)])) updates++;
      if (setStrokesIfPossible(node, [], 0)) updates++;
      if (label && (await setTextStyle(label, { family: 'Poppins', style: 'Medium' }, COLORS.textOnPrimary, false))) updates++;
      if (label && bindTextByNames(label, candidateNames(directives.text || 'mapped-text-on-primary'))) binds++;
    }
    if (setRadiusIfPossible(node, 8)) updates++;
  }

  if (node.type === 'FRAME' && n === 'container') {
    const hasTextInput = 'children' in node && node.children.some((c) => c.name.toLowerCase() === 'text input');
    if (hasTextInput) {
      node.layoutMode = 'VERTICAL';
      node.itemSpacing = 8;
      updates++;
    }
  }

  return { updates, binds, missing };
}

async function normalizeSelection(): Promise<{
  ok: boolean;
  updatedNodes?: number;
  variableBindings?: number;
  missingTokens?: string[];
  localVariables?: number;
  responsiveVariables?: number;
  localTextStyles?: number;
  error?: string;
}> {
  const selection = figma.currentPage.selection;
  if (selection.length === 0) {
    return { ok: false, error: 'Select at least one frame.' };
  }

  let updatedNodes = 0;
  let variableBindings = 0;
  const variables = await buildVariableIndex();
  const textStyles = await buildTextStyleIndex();
  const missing = new Set<string>();

  async function visit(node: SceneNode): Promise<void> {
    const normalized = await normalizeNode(node, variables, textStyles);
    updatedNodes += normalized.updates;
    variableBindings += normalized.binds;
    for (const m of normalized.missing) missing.add(m);

    if ('children' in node) {
      // Copy to avoid mutation issues if children change during traversal.
      const children = [...node.children] as SceneNode[];
      for (const child of children) {
        await visit(child);
      }
    }
  }

  for (const node of selection) {
    await visit(node);
  }

  return {
    ok: true,
    updatedNodes,
    variableBindings,
    missingTokens: Array.from(missing).sort(),
    localVariables: countUniqueVariables(variables),
    responsiveVariables: countVariablesInCollection(variables, 'responsive'),
    localTextStyles: textStyles.length,
  };
}

// ── Message Handling ────────────────────────────────────────────────

figma.ui.onmessage = async (msg: { type: string; nodeId?: string }) => {
  if (msg.type === 'run-lint') {
    const result = runLint();
    figma.ui.postMessage({ type: 'lint-results', ...result });
  }

  if (msg.type === 'normalize-selection') {
    const result = await normalizeSelection();
    figma.ui.postMessage({ type: 'normalize-results', ...result });
    if (result.ok) {
      const lintResult = runLint();
      figma.ui.postMessage({ type: 'lint-results', ...lintResult });
    }
  }

  if (msg.type === 'select-node' && msg.nodeId) {
    const node = figma.getNodeById(msg.nodeId);
    if (node && node.type !== 'DOCUMENT' && node.type !== 'PAGE') {
      const sceneNode = node as SceneNode;
      figma.currentPage.selection = [sceneNode];
      figma.viewport.scrollAndZoomIntoView([sceneNode]);
    }
  }

  if (msg.type === 'close') {
    figma.closePlugin();
  }
};

// Auto-run on open
const initialResult = runLint();
figma.ui.postMessage({ type: 'lint-results', ...initialResult });

// Re-run when selection changes
figma.on('selectionchange', () => {
  const result = runLint();
  figma.ui.postMessage({ type: 'lint-results', ...result });
});
