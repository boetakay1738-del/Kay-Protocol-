import type { AnalysisRecord, Outcome, Proposal, StrategyVersion } from "./types";

export function isExecuted(o: Outcome | null): o is "executed-win" | "executed-loss" | "executed-be" {
  return o === "executed-win" || o === "executed-loss" || o === "executed-be";
}

export interface Perf {
  analyses: number;
  buys: number;
  sells: number;
  noTrades: number;
  executed: number;
  wins: number;
  losses: number;
  be: number;
  ignored: number;
  missed: number;
  notExecuted: number;
  invalidated: number;
  winRate: number | null;
  avgRR: number | null;
  expectancyR: number | null;
  profitFactor: number | null;
  maxDrawdownR: number | null;
  sample: number;
}

function rrOf(a: AnalysisRecord): number | null {
  const r = a.decision.rr;
  return r !== null && Number.isFinite(r) ? r : null;
}

export function performance(rows: AnalysisRecord[]): Perf {
  const executed = rows.filter((r) => isExecuted(r.outcome));
  const wins = executed.filter((r) => r.outcome === "executed-win");
  const losses = executed.filter((r) => r.outcome === "executed-loss");
  const be = executed.filter((r) => r.outcome === "executed-be");
  const winR = wins.reduce((s, r) => s + (rrOf(r) ?? 0), 0);
  const lossR = losses.length;
  const wr = executed.length ? wins.length / executed.length : null;
  const lr = executed.length ? losses.length / executed.length : null;
  const avgWin = wins.length ? winR / wins.length : 0;
  const expectancy = wr === null || lr === null ? null : wr * avgWin - lr * 1;
  let peak = 0;
  let eq = 0;
  let maxDd = 0;
  for (const r of [...executed].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    if (r.outcome === "executed-win") eq += rrOf(r) ?? 0;
    else if (r.outcome === "executed-loss") eq -= 1;
    peak = Math.max(peak, eq);
    maxDd = Math.max(maxDd, peak - eq);
  }
  const planned = rows.filter((r) => r.decision.side !== "NO TRADE" && r.decision.rr);
  const avgRR = planned.length
    ? planned.reduce((s, r) => s + (r.decision.rr ?? 0), 0) / planned.length
    : null;
  return {
    analyses: rows.length,
    buys: rows.filter((r) => r.decision.side === "BUY").length,
    sells: rows.filter((r) => r.decision.side === "SELL").length,
    noTrades: rows.filter((r) => r.decision.side === "NO TRADE").length,
    executed: executed.length,
    wins: wins.length,
    losses: losses.length,
    be: be.length,
    ignored: rows.filter((r) => r.outcome === "ignored").length,
    missed: rows.filter((r) => r.outcome === "missed").length,
    notExecuted: rows.filter((r) => r.outcome === "not-executed").length,
    invalidated: rows.filter((r) => r.outcome === "invalidated").length,
    winRate: wr,
    avgRR,
    expectancyR: expectancy,
    profitFactor: lossR === 0 ? (winR > 0 ? Infinity : null) : winR / lossR,
    maxDrawdownR: executed.length ? maxDd : null,
    sample: executed.length,
  };
}

export function sliceBy<T extends string>(rows: AnalysisRecord[], key: (r: AnalysisRecord) => T): { key: T; perf: Perf }[] {
  const map = new Map<T, AnalysisRecord[]>();
  for (const r of rows) {
    const k = key(r);
    map.set(k, [...(map.get(k) ?? []), r]);
  }
  return [...map.entries()].map(([k, list]) => ({ key: k, perf: performance(list) }));
}

/** Propose a stricter H4 block only when measured executed trades support it. Never auto-applies. */
export function maybePropose(rows: AnalysisRecord[], versions: StrategyVersion[], existing: Proposal[]): Proposal | null {
  if (existing.some((p) => p.status === "pending")) return null;
  if (versions.some((v) => v.status === "active" && v.blockAgainstH4)) return null;
  const executed = rows.filter((r) => isExecuted(r.outcome));
  if (executed.length < 12) return null;
  const against = executed.filter((r) => {
    const side = r.decision.side;
    const h4 = r.input.biases.H4;
    return (side === "BUY" && h4 === "bearish") || (side === "SELL" && h4 === "bullish");
  });
  const withTrend = executed.filter((r) => !against.includes(r));
  if (against.length < 5 || withTrend.length < 5) return null;
  const a = performance(against);
  const w = performance(withTrend);
  if (a.winRate === null || w.winRate === null) return null;
  if (w.winRate - a.winRate < 0.15) return null;
  return {
    id: `prop-${Date.now()}`,
    createdAt: new Date().toISOString(),
    title: "Block entries against H4 bias",
    reason: `Executed trades against H4 won ${(a.winRate * 100).toFixed(0)}% (n=${against.length}). Trades with H4 won ${(w.winRate * 100).toFixed(0)}% (n=${withTrend.length}). Difference is at least 15 points. This does not change the live rules until you approve it. Baseline 1.0 stays restorable.`,
    sampleSize: against.length + withTrend.length,
    patch: { blockAgainstH4: true },
    status: "pending",
  };
}

export function accountProjection(riskPct: number, rr: number | null) {
  if (rr === null) return null;
  return {
    riskPct,
    winPct: riskPct * rr,
  };
}
