import React, { useEffect, useMemo, useRef, useState } from 'react';
import { parseRules, getAllScopes } from './parser';
import type { Rule } from './parser';
import { renderMarkdown } from './markdown';
import './rules.css';

// Load all rules from guidelines/rules/
const rulesModules = import.meta.glob('../../guidelines/rules/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const rulesData = Object.entries(rulesModules).reduce(
  (acc, [path, content]) => {
    const filename = path.split('/').pop() || '';
    acc[filename] = content as string;
    return acc;
  },
  {} as Record<string, string>
);

const allRules = parseRules(rulesData);
const allScopes = getAllScopes(allRules);

// Highlight search query in text
function highlight(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const q = query.trim().toLowerCase();
  if (!q) return text;
  const lower = text.toLowerCase();
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < text.length) {
    const found = lower.indexOf(q, i);
    if (found < 0) {
      out.push(text.slice(i));
      break;
    }
    if (found > i) out.push(text.slice(i, found));
    out.push(
      <mark key={`m-${found}`}>{text.slice(found, found + q.length)}</mark>
    );
    i = found + q.length;
  }
  return <>{out}</>;
}

function severityBadge(
  severity: 'error' | 'warning' | 'info'
): { label: string; className: string } {
  const badges = {
    error: { label: '✗ Error', className: 'badge-error' },
    warning: { label: '⚠ Warning', className: 'badge-warning' },
    info: { label: 'ℹ Info', className: 'badge-info' },
  };
  return badges[severity];
}

function priorityBadge(priority: string): string {
  return priority;
}

export default function RulesApp() {
  const [query, setQuery] = useState('');
  const [activeScope, setActiveScope] = useState<string | 'all'>('all');
  const [activeRuleId, setActiveRuleId] = useState<string>(
    allRules[0]?.metadata.rule_id || ''
  );
  const searchRef = useRef<HTMLInputElement>(null);

  // Filter rules by query and scope
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRules.filter((rule) => {
      if (activeScope !== 'all' && !rule.metadata.scope.includes(activeScope)) {
        return false;
      }
      if (!q) return true;
      return rule.searchText.includes(q);
    });
  }, [query, activeScope]);

  // Get active rule content
  const activeRule = useMemo(
    () => allRules.find((r) => r.metadata.rule_id === activeRuleId),
    [activeRuleId]
  );

  // Group rules by scope for sidebar
  const rulesByScope = useMemo(() => {
    const map = new Map<string, Rule[]>();
    for (const scope of allScopes) {
      map.set(scope, []);
    }
    for (const rule of filtered) {
      for (const scope of rule.metadata.scope) {
        const list = map.get(scope);
        if (list) list.push(rule);
      }
    }
    return map;
  }, [filtered]);

  return (
    <div className="rules-app">
      {/* Sidebar */}
      <div className="rules-sidebar">
        <div className="rules-brand">
          <div className="rules-brand-title">Design System</div>
          <div className="rules-brand-subtitle">Rules & Guidelines</div>
        </div>

        {/* Search */}
        <div className="rules-search-container">
          <input
            ref={searchRef}
            type="search"
            placeholder="Search rules..."
            className="rules-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* Scope filters */}
        <div className="rules-filters">
          <button
            className={`rules-filter-btn ${activeScope === 'all' ? 'active' : ''}`}
            onClick={() => setActiveScope('all')}
          >
            All Rules
          </button>
          {allScopes.map((scope) => (
            <button
              key={scope}
              className={`rules-filter-btn ${activeScope === scope ? 'active' : ''}`}
              onClick={() => setActiveScope(scope)}
            >
              {scope}
            </button>
          ))}
        </div>

        {/* Rules list */}
        <div className="rules-list">
          {filtered.length === 0 ? (
            <div className="rules-empty">No rules found</div>
          ) : (
            filtered.map((rule) => {
              const badge = severityBadge(rule.metadata.severity);
              return (
                <button
                  key={rule.metadata.rule_id}
                  className={`rules-list-item ${
                    rule.metadata.rule_id === activeRuleId ? 'active' : ''
                  }`}
                  onClick={() => setActiveRuleId(rule.metadata.rule_id)}
                >
                  <div className="rules-list-item-header">
                    <span className={`badge ${badge.className}`}>
                      {badge.label}
                    </span>
                    <span className="rules-list-item-priority">
                      {priorityBadge(rule.metadata.priority)}
                    </span>
                  </div>
                  <div className="rules-list-item-title">
                    {highlight(rule.metadata.title, query)}
                  </div>
                  <div className="rules-list-item-id">
                    {highlight(rule.metadata.rule_id, query)}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Content */}
      <div className="rules-content">
        {activeRule ? (
          <div className="rules-content-inner">
            <div className="rules-header">
              <div className="rules-title">
                <h1>{activeRule.metadata.title}</h1>
                <div className="rules-meta">
                  <span className={`badge ${severityBadge(activeRule.metadata.severity).className}`}>
                    {severityBadge(activeRule.metadata.severity).label}
                  </span>
                  <span className="badge badge-priority">
                    {activeRule.metadata.priority}
                  </span>
                  <span className="rules-rule-id">{activeRule.metadata.rule_id}</span>
                </div>
              </div>
            </div>
            <div className="rules-markdown">
              {renderMarkdown(activeRule.content)}
            </div>
          </div>
        ) : (
          <div className="rules-empty-state">Select a rule to view details</div>
        )}
      </div>
    </div>
  );
}
