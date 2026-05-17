/**
 * Parser for rule cards from guidelines/rules/
 */

export interface RuleMetadata {
  rule_id: string;
  title: string;
  status: string;
  priority: string;
  severity: 'error' | 'warning' | 'info';
  scope: string[];
}

export interface Rule {
  filename: string;
  metadata: RuleMetadata;
  content: string;
  searchText: string;
}

/**
 * Extract YAML-like metadata from markdown frontmatter
 */
function parseMetadata(text: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = text.split('\n');
  let inMetadata = false;

  for (const line of lines) {
    if (line.trim() === '## Metadata') {
      inMetadata = true;
      continue;
    }
    if (inMetadata && line.startsWith('## ')) {
      // Next section, stop parsing metadata
      break;
    }
    if (inMetadata && line.trim().startsWith('- ')) {
      // Parse "- key: value"
      const match = line.match(/^-\s+(\w+):\s*(.+)$/);
      if (match) {
        result[match[1]] = match[2].trim();
      }
    }
  }
  return result;
}

/**
 * Parse a single rule markdown file
 */
export function parseRule(filename: string, content: string): Rule | null {
  const metadata = parseMetadata(content);

  if (!metadata.rule_id || !metadata.title) {
    return null;
  }

  const scope = metadata.scope ? metadata.scope.split('|').map(s => s.trim()) : [];

  return {
    filename,
    metadata: {
      rule_id: metadata.rule_id,
      title: metadata.title,
      status: metadata.status || 'draft',
      priority: metadata.priority || 'P3',
      severity: (metadata.severity as 'error' | 'warning' | 'info') || 'warning',
      scope,
    },
    content,
    searchText: `${metadata.rule_id} ${metadata.title} ${metadata.scope || ''}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' '),
  };
}

/**
 * Parse all rules from a collection of files
 */
export function parseRules(files: Record<string, string>): Rule[] {
  const rules: Rule[] = [];

  for (const [filename, content] of Object.entries(files)) {
    const rule = parseRule(filename, content);
    if (rule) {
      rules.push(rule);
    }
  }

  // Sort by priority then rule_id
  rules.sort((a, b) => {
    const priorityOrder = { P0: 0, P1: 1, P2: 2, P3: 3 };
    const aPrio = priorityOrder[a.metadata.priority as keyof typeof priorityOrder] ?? 4;
    const bPrio = priorityOrder[b.metadata.priority as keyof typeof priorityOrder] ?? 4;
    if (aPrio !== bPrio) return aPrio - bPrio;
    return a.metadata.rule_id.localeCompare(b.metadata.rule_id);
  });

  return rules;
}

/**
 * Get all unique scopes from rules
 */
export function getAllScopes(rules: Rule[]): string[] {
  const scopes = new Set<string>();
  for (const rule of rules) {
    for (const scope of rule.metadata.scope) {
      scopes.add(scope);
    }
  }
  return Array.from(scopes).sort();
}
