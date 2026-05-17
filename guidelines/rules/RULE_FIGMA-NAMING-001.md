# Rule Card

## Metadata
- rule_id: FIGMA-NAMING-001
- title: Capture layer names must encode component and style intent
- status: draft
- owner:
- priority: P1
- severity: warn
- scope: figma | code-to-canvas | normalization

## Intent
- business_goal: Increase deterministic post-capture normalization in Figma without manual relabeling.
- ux_goal: Preserve style semantics (component type, color token hints, text role) when moving screens from code to Figma.

## Conditions (when rule applies)
- condition_1: Screen is prepared for Code to Canvas capture from localhost or preview URL.
- condition_2: The captured layout will be processed by DoktorABC Normalize plugin.
- condition_3: Wrapper elements are available around design-kit components or semantic blocks.

## Must
- must_1: Wrapper layer names MUST include component semantic name (examples: `MainInput`, `MainButton`, `MainTabs`, `QuizCard`, `QuizActions`).
- must_2: Wrapper names SHOULD include style directives when known: `@fill:<token>`, `@stroke:<token>`, `@text:<token>`.
- must_3: Text role blocks SHOULD include semantic role markers in name (examples: `Title`, `Label`, `Body`, `ButtonText`).
- must_4: Use one naming format consistently: `<LayerName> @fill:... @stroke:... @text:...`.

## Must Not
- must_not_1: Do not use generic names only (`Container`, `Frame`, `Paragraph`) for key form blocks.
- must_not_2: Do not rely on visual order alone to infer style intent for plugin automation.
- must_not_3: Do not mix different directive syntaxes inside one page.

## Fallback
- fallback_if_conflict: If capture flow drops wrapper names, normalization should fallback to color/radius/spacing matching and local text-style matching by size.
- fallback_if_missing_data: If directives are absent, plugin should bind by nearest semantic token and emit `missingTokens` for manual review.

## Evidence
- source_component: src/app/App.tsx wrappers with data-name directives
- source_plugin: figma-plugin/src/code.ts normalizeSelection / directive parsing
- source_flow: MCP Code to Canvas capture + Figma local normalization

## Validation Mapping
- validator_check_id: CHECK-FIGMA-NAMING-001
- expected_failure_message: "Capture layer naming lacks component/style intent; normalization precision may degrade."
- autofix_policy: suggest-only

## Examples
- positive_example: `<div data-name="MainInput @fill:mapped-surface-background @stroke:mapped-border-default @text:mapped-text-secondary">...</div>`
- positive_example_2: `<div data-name="QuizTitleBlock Title @text:mapped-text-primary">...</div>`
- negative_example: `<div data-name="Container">...</div>`

## Approval
- proposed_by:
- reviewed_by:
- approved_by:
- approved_at:
