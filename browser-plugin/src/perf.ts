// Performance UX checks per UX Book §4 ("Performance as a UX Responsibility").
//
// The content script is injected on demand by the popup, so we install observers
// with `buffered: true` to replay any events that already happened on the page
// (FCP, LCP, long tasks, layout shifts, input latencies). State lives on the
// `window` object so a re-injection reuses the existing observers instead of
// double-installing them.

export type PerfMetric = {
  id: string;
  name: string;
  unit: 'ms' | 'count' | 'cls';
  value: number | null; // null = supported by browser, not yet observed
  target: number;
  pass: 'pass' | 'fail' | 'unknown';
  notes: string;
};

export type PerfSnapshot = {
  platform: 'desktop' | 'mobile';
  navigationType: string;
  metrics: PerfMetric[];
  summary: { pass: number; fail: number; unknown: number };
  longTaskCount: number;
  layoutShiftCount: number;
};

type State = {
  fcp: number | null;
  lcp: number | null;
  maxLongTask: number;
  longTaskCount: number;
  cumulativeLayoutShift: number;
  maxLayoutShift: number;
  layoutShiftCount: number;
  maxInputDelay: number;
  maxInteractionDuration: number;
  observers: PerformanceObserver[];
};

declare global {
  interface Window {
    __dabcPerfState__?: State;
  }
}

const STATE_KEY = '__dabcPerfState__' as const;

function ensureState(): State {
  if (window[STATE_KEY]) return window[STATE_KEY]!;

  const state: State = {
    fcp: null,
    lcp: null,
    maxLongTask: 0,
    longTaskCount: 0,
    cumulativeLayoutShift: 0,
    maxLayoutShift: 0,
    layoutShiftCount: 0,
    maxInputDelay: 0,
    maxInteractionDuration: 0,
    observers: [],
  };
  window[STATE_KEY] = state;

  const tryObserve = (init: PerformanceObserverInit, cb: PerformanceObserverCallback): void => {
    try {
      const po = new PerformanceObserver(cb);
      po.observe(init);
      state.observers.push(po);
    } catch {
      // entry type unsupported in this browser — skip
    }
  };

  tryObserve({ type: 'paint', buffered: true }, (list) => {
    for (const e of list.getEntries()) {
      if (e.name === 'first-contentful-paint') state.fcp = e.startTime;
    }
  });

  tryObserve({ type: 'largest-contentful-paint', buffered: true }, (list) => {
    for (const e of list.getEntries()) state.lcp = e.startTime;
  });

  tryObserve({ type: 'longtask', buffered: true }, (list) => {
    for (const e of list.getEntries()) {
      state.longTaskCount++;
      if (e.duration > state.maxLongTask) state.maxLongTask = e.duration;
    }
  });

  tryObserve({ type: 'layout-shift', buffered: true }, (list) => {
    for (const e of list.getEntries() as Array<PerformanceEntry & { value: number; hadRecentInput?: boolean }>) {
      if (e.hadRecentInput) continue;
      state.layoutShiftCount++;
      state.cumulativeLayoutShift += e.value;
      if (e.value > state.maxLayoutShift) state.maxLayoutShift = e.value;
    }
  });

  // Event Timing API: input → next paint latency. durationThreshold=16 → only
  // surface interactions that exceed a single 60Hz frame, otherwise everything
  // qualifies and the buffer fills with noise.
  tryObserve({ type: 'event', buffered: true, durationThreshold: 16 } as PerformanceObserverInit, (list) => {
    for (const e of list.getEntries() as Array<PerformanceEventTiming>) {
      const delay = e.processingStart - e.startTime;
      if (delay > state.maxInputDelay) state.maxInputDelay = delay;
      if (e.duration > state.maxInteractionDuration) state.maxInteractionDuration = e.duration;
    }
  });

  return state;
}

export function startPerfTracking(): void {
  ensureState();
}

function classify(value: number | null, target: number, lower: boolean = true): 'pass' | 'fail' | 'unknown' {
  if (value === null) return 'unknown';
  if (lower) return value <= target ? 'pass' : 'fail';
  return value >= target ? 'pass' : 'fail';
}

export function getPerfSnapshot(): PerfSnapshot {
  const state = ensureState();
  const platform: 'desktop' | 'mobile' = window.innerWidth < 768 ? 'mobile' : 'desktop';

  // UX Book §4 numeric targets.
  const fmpTarget = platform === 'mobile' ? 2000 : 1500;
  const ttiTarget = platform === 'mobile' ? 3000 : 2500;
  const inputTarget = 100;

  // TTI proxy via navigation timing.
  let domInteractive: number | null = null;
  let navType = 'unknown';
  const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (navEntries.length > 0) {
    const nav = navEntries[0];
    domInteractive = nav.domInteractive;
    navType = nav.type;
  }

  const metrics: PerfMetric[] = [
    {
      id: 'fcp',
      name: 'First Contentful Paint',
      unit: 'ms',
      value: state.fcp,
      target: fmpTarget,
      pass: classify(state.fcp, fmpTarget),
      notes: `Proxy for FMP — ${platform} target ≤ ${fmpTarget}ms`,
    },
    {
      id: 'lcp',
      name: 'Largest Contentful Paint',
      unit: 'ms',
      value: state.lcp,
      target: fmpTarget,
      pass: classify(state.lcp, fmpTarget),
      notes: 'Stronger FMP signal — main content visible',
    },
    {
      id: 'tti',
      name: 'DOM Interactive',
      unit: 'ms',
      value: domInteractive,
      target: ttiTarget,
      pass: classify(domInteractive, ttiTarget),
      notes: `Proxy for TTI — ${platform} target ≤ ${ttiTarget}ms`,
    },
    {
      id: 'input-delay',
      name: 'Max input → feedback delay',
      unit: 'ms',
      value: state.maxInputDelay > 0 ? state.maxInputDelay : null,
      target: inputTarget,
      pass: state.maxInputDelay > 0 ? classify(state.maxInputDelay, inputTarget) : 'unknown',
      notes:
        state.maxInputDelay > 0
          ? `Worst observed pointer/key → JS handler delay`
          : 'No tracked interactions yet — click around the page, then Scan again',
    },
    {
      id: 'inp',
      name: 'Worst interaction → next paint',
      unit: 'ms',
      value: state.maxInteractionDuration > 0 ? state.maxInteractionDuration : null,
      target: 200,
      pass:
        state.maxInteractionDuration > 0
          ? classify(state.maxInteractionDuration, 200)
          : 'unknown',
      notes: 'Web Vitals INP proxy — UX Book §4 "responsiveness"',
    },
    {
      id: 'longtask',
      name: 'Longest blocking task',
      unit: 'ms',
      value: state.maxLongTask > 0 ? state.maxLongTask : 0,
      target: 50,
      pass: state.maxLongTask > 50 ? 'fail' : 'pass',
      notes:
        state.longTaskCount > 0
          ? `${state.longTaskCount} long task(s) detected — every >50ms task is a freeze candidate`
          : 'No long tasks observed (≤50ms)',
    },
    {
      id: 'cls',
      name: 'Cumulative layout shift',
      unit: 'cls',
      value: Number(state.cumulativeLayoutShift.toFixed(3)),
      target: 0.1,
      pass: state.cumulativeLayoutShift <= 0.1 ? 'pass' : 'fail',
      notes:
        state.layoutShiftCount > 0
          ? `${state.layoutShiftCount} shift(s) without user input — UX Book §4: "Stability: 0 allowed after interaction"`
          : 'No layout shifts observed',
    },
  ];

  let pass = 0,
    fail = 0,
    unknown = 0;
  for (const m of metrics) {
    if (m.pass === 'pass') pass++;
    else if (m.pass === 'fail') fail++;
    else unknown++;
  }

  return {
    platform,
    navigationType: navType,
    metrics,
    summary: { pass, fail, unknown },
    longTaskCount: state.longTaskCount,
    layoutShiftCount: state.layoutShiftCount,
  };
}
