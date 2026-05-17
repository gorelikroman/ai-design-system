const scanBtn = document.getElementById('scan')!;
const clearBtn = document.getElementById('clear')!;
const copyBtn = document.getElementById('copy') as HTMLButtonElement;
const filtersEl = document.getElementById('filters') as HTMLDivElement;
const contentEl = document.getElementById('content')!;

type ViolationCategory = 'color' | 'typography' | 'radius' | 'spacing' | 'touch' | 'overflow';
type ViolationSeverity = 'error' | 'warning';

interface PerfMetric {
  id: string;
  name: string;
  unit: 'ms' | 'count' | 'cls';
  value: number | null;
  target: number;
  pass: 'pass' | 'fail' | 'unknown';
  notes: string;
}

interface PerfSnapshot {
  platform: 'desktop' | 'mobile';
  navigationType: string;
  metrics: PerfMetric[];
  summary: { pass: number; fail: number; unknown: number };
  longTaskCount: number;
  layoutShiftCount: number;
}

interface ScanResponse {
  elements: number;
  errors: number;
  warnings: number;
  results: Array<{
    selector: string;
    tagName: string;
    violations: Array<{
      category: ViolationCategory;
      message: string;
      severity: ViolationSeverity;
    }>;
  }>;
  perf?: PerfSnapshot;
}

let lastScanResponse: ScanResponse | null = null;
const activeSeverityFilters = new Set<ViolationSeverity>(['error', 'warning']);
const activeCategoryFilters = new Set<ViolationCategory>(['color', 'typography', 'radius', 'spacing', 'touch', 'overflow']);

function showStatus(icon: string, text: string): void {
  contentEl.innerHTML = `<div class="status"><div class="icon">${icon}</div><div>${text}</div></div>`;
}

function escapeHtml(s: string): string {
  const el = document.createElement('span');
  el.textContent = s;
  return el.innerHTML;
}

function setFiltersVisible(visible: boolean): void {
  filtersEl.classList.toggle('hidden', !visible);
}

function countTotals(data: ScanResponse): { errors: number; warnings: number } {
  let errors = 0;
  let warnings = 0;

  for (const row of data.results) {
    for (const v of row.violations) {
      if (v.severity === 'error') errors += 1;
      else warnings += 1;
    }
  }

  return { errors, warnings };
}

function filterResults(data: ScanResponse): ScanResponse {
  const filteredResults = data.results
    .map((row) => {
      const violations = row.violations.filter((v) =>
        activeSeverityFilters.has(v.severity) && activeCategoryFilters.has(v.category)
      );

      return { ...row, violations };
    })
    .filter((row) => row.violations.length > 0);

  const totals = countTotals({ ...data, results: filteredResults, elements: filteredResults.length });

  return {
    elements: filteredResults.length,
    errors: totals.errors,
    warnings: totals.warnings,
    results: filteredResults,
  };
}

function buildViolationLog(data: ScanResponse): string {
  const lines: string[] = [];

  lines.push('Design Lint Report');
  lines.push(`Elements with violations: ${data.elements}`);
  lines.push(`Errors: ${data.errors}`);
  lines.push(`Warnings: ${data.warnings}`);
  lines.push('');

  if (data.perf) {
    lines.push(`Performance (UX Book §4) — ${data.perf.platform}`);
    lines.push(`  pass=${data.perf.summary.pass}  fail=${data.perf.summary.fail}  n/a=${data.perf.summary.unknown}`);
    for (const m of data.perf.metrics) {
      const dot = m.pass === 'pass' ? '✓' : m.pass === 'fail' ? '✗' : '·';
      const val = m.value === null ? 'n/a' : m.unit === 'ms' ? `${Math.round(m.value)}ms` : m.unit === 'cls' ? m.value.toFixed(3) : String(m.value);
      lines.push(`  ${dot} ${m.name}: ${val}  (target ≤ ${m.target}${m.unit === 'ms' ? 'ms' : ''})`);
    }
    lines.push('');
  }

  for (const row of data.results) {
    lines.push(`<${row.tagName}>`);
    lines.push(row.selector);
    for (const violation of row.violations) {
      const marker = violation.severity === 'error' ? '●' : '◐';
      lines.push(`${marker} ${violation.message}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim();
}

async function copyTextToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}

function flashCopyButtonLabel(label: string): void {
  const old = copyBtn.textContent || 'Copy log';
  copyBtn.textContent = label;
  window.setTimeout(() => {
    copyBtn.textContent = old;
  }, 1200);
}

function rerenderFromLastScan(): void {
  if (!lastScanResponse) return;
  renderResults(lastScanResponse);
}

async function getActiveTab(): Promise<chrome.tabs.Tab | null> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab ?? null;
}

async function injectContentScript(tabId: number): Promise<void> {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['content.js'],
  });
}

filtersEl.querySelectorAll<HTMLButtonElement>('[data-filter-kind][data-filter-value]').forEach((button) => {
  button.addEventListener('click', () => {
    const kind = button.dataset.filterKind;
    const value = button.dataset.filterValue;
    if (!kind || !value) return;

    if (kind === 'severity') {
      const typed = value as ViolationSeverity;
      if (activeSeverityFilters.has(typed)) {
        if (activeSeverityFilters.size === 1) return;
        activeSeverityFilters.delete(typed);
      } else {
        activeSeverityFilters.add(typed);
      }
      button.classList.toggle('is-active', activeSeverityFilters.has(typed));
    }

    if (kind === 'category') {
      const typed = value as ViolationCategory;
      if (activeCategoryFilters.has(typed)) {
        if (activeCategoryFilters.size === 1) return;
        activeCategoryFilters.delete(typed);
      } else {
        activeCategoryFilters.add(typed);
      }
      button.classList.toggle('is-active', activeCategoryFilters.has(typed));
    }

    rerenderFromLastScan();
  });
});

scanBtn.addEventListener('click', async () => {
  showStatus('⏳', 'Scanning…');

  const tab = await getActiveTab();
  if (!tab?.id) {
    showStatus('⚠️', 'No active tab found.');
    return;
  }

  try {
    await injectContentScript(tab.id);
  } catch {
    showStatus('⚠️', 'Cannot scan this page.<br/>Extension pages and browser internals are restricted.');
    return;
  }

  chrome.tabs.sendMessage(tab.id, { type: 'scan' }, (response) => {
    if (chrome.runtime.lastError || !response) {
      showStatus('⚠️', 'Could not connect to page.<br/>Try reloading the tab.');
      return;
    }

    renderResults(response as ScanResponse);
  });
});

clearBtn.addEventListener('click', async () => {
  const tab = await getActiveTab();
  if (!tab?.id) return;
  chrome.tabs.sendMessage(tab.id, { type: 'clear' });
  lastScanResponse = null;
  setFiltersVisible(false);
  showStatus('🔍', 'Overlays cleared.<br/>Click <b>Scan</b> to re-check.');
});

copyBtn.addEventListener('click', async () => {
  if (!lastScanResponse) {
    flashCopyButtonLabel('No log');
    return;
  }

  try {
    await copyTextToClipboard(buildViolationLog(lastScanResponse));
    flashCopyButtonLabel('Copied');
  } catch {
    flashCopyButtonLabel('Copy failed');
  }
});

function formatMetricValue(metric: PerfMetric): string {
  if (metric.value === null) return '—';
  if (metric.unit === 'ms') return `${Math.round(metric.value)} ms`;
  if (metric.unit === 'cls') return metric.value.toFixed(3);
  return String(metric.value);
}

function formatMetricTarget(metric: PerfMetric): string {
  if (metric.unit === 'ms') return `≤ ${metric.target} ms`;
  if (metric.unit === 'cls') return `≤ ${metric.target}`;
  return `≤ ${metric.target}`;
}

function renderPerfBlock(perf: PerfSnapshot): string {
  const { metrics, platform, summary } = perf;
  let html = '<div class="perf">';
  html += '<div class="perf-head">';
  html += '<div class="perf-title">Performance (UX Book §4)</div>';
  html += `<div class="perf-platform">${platform}</div>`;
  html += '</div>';
  html += '<div class="perf-summary">';
  if (summary.pass > 0) html += `<span class="badge badge-pass">${summary.pass} pass</span>`;
  if (summary.fail > 0) html += `<span class="badge badge-error">${summary.fail} fail</span>`;
  if (summary.unknown > 0) html += `<span class="badge badge-info">${summary.unknown} n/a</span>`;
  html += '</div>';
  html += '<div class="perf-list">';
  for (const m of metrics) {
    const cls = m.pass === 'pass' ? 'is-pass' : m.pass === 'fail' ? 'is-fail' : 'is-unknown';
    const dot = m.pass === 'pass' ? '●' : m.pass === 'fail' ? '●' : '○';
    html += `<div class="perf-row ${cls}">`;
    html += `<div class="perf-row-head">`;
    html += `<span class="perf-dot">${dot}</span>`;
    html += `<span class="perf-name">${escapeHtml(m.name)}</span>`;
    html += `<span class="perf-value">${escapeHtml(formatMetricValue(m))}</span>`;
    html += '</div>';
    html += `<div class="perf-row-meta">`;
    html += `<span class="perf-target">${escapeHtml(formatMetricTarget(m))}</span>`;
    html += `<span class="perf-notes">${escapeHtml(m.notes)}</span>`;
    html += '</div>';
    html += '</div>';
  }
  html += '</div>';
  html += '</div>';
  return html;
}

function renderResults(data: ScanResponse): void {
  lastScanResponse = data;
  setFiltersVisible(data.results.length > 0);

  const filteredData = filterResults(data);
  let html = '<div class="summary">';

  const isFilterCuttingResults =
    filteredData.results.length !== data.results.length ||
    filteredData.errors !== data.errors ||
    filteredData.warnings !== data.warnings;

  if (filteredData.errors === 0 && filteredData.warnings === 0) {
    html += '<span class="badge badge-pass">All clear — no violations</span>';
  } else {
    if (filteredData.errors > 0) html += `<span class="badge badge-error">${filteredData.errors} error${filteredData.errors !== 1 ? 's' : ''}</span>`;
    if (filteredData.warnings > 0) html += `<span class="badge badge-warning">${filteredData.warnings} warning${filteredData.warnings !== 1 ? 's' : ''}</span>`;
  }

  if (isFilterCuttingResults) {
    html += `<span class="badge badge-info">${filteredData.elements}/${data.elements} elements</span>`;
  } else {
    html += `<span class="badge badge-info">${filteredData.elements} element${filteredData.elements !== 1 ? 's' : ''}</span>`;
  }

  html += '</div>';

  if (data.perf) {
    html += renderPerfBlock(data.perf);
  }

  if (filteredData.results.length > 0) {
    html += '<div class="results">';
    for (const r of filteredData.results) {
      html += `<div class="result-row">`;
      html += `<div class="tag">&lt;${r.tagName}&gt;</div>`;
      html += `<div class="selector">${escapeHtml(r.selector)}</div>`;
      html += `<div class="msgs">`;
      for (const v of r.violations) {
        const cls = v.severity === 'error' ? 'err' : 'warn';
        const dot = v.severity === 'error' ? '●' : '◐';
        html += `<div class="${cls}">${dot} ${escapeHtml(v.message)}</div>`;
      }
      html += '</div></div>';
    }
    html += '</div>';
  } else if (data.results.length > 0) {
    html += '<div class="status"><div>Filters are active, but no violations match.</div></div>';
  }

  contentEl.innerHTML = html;
}
