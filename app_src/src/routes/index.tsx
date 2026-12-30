import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell, Panel } from "@/components/kay/shell";
import { activeStrategy, useKay } from "@/lib/kay/store";
import { performance } from "@/lib/kay/stats";
import { useHydrated } from "@/lib/kay/use-hydrated";

export const Route = createFileRoute("/")({ component: Home });

function pct(n: number | null) {
  return n === null ? "—" : `${(n * 100).toFixed(1)}%`;
}
function num(n: number | null, d = 2) {
  if (n === null) return "—";
  if (!Number.isFinite(n)) return "∞";
  return n.toFixed(d);
}

function Home() {
  const ready = useHydrated();
  const analyses = useKay((s) => s.analyses);
  const versions = useKay((s) => s.versions);
  const proposals = useKay((s) => s.proposals);
  const seen = useKay((s) => s.seenWelcome);
  const dismiss = useKay((s) => s.dismissWelcome);
  const riskPct = useKay((s) => s.riskPct);
  const perf = performance(ready ? analyses : []);
  const strategy = activeStrategy(versions);
  const pending = proposals.filter((p) => p.status === "pending").length;

  return (
    <Shell>
      {!seen && ready ? (
        <section className="mb-6 overflow-hidden rounded-lg border border-line bg-surface">
          <img src="/kay-brand.jpg" alt="Kay Protocol mark" className="h-52 w-full object-cover object-center" />
          <div className="space-y-3 p-5">
            <p className="font-display text-xs tracking-[0.28em] text-crimson">KAY PROTOCOL</p>
            <h1 className="font-display text-3xl">Screenshot desk. Explicit rules. No model.</h1>
            <p className="max-w-2xl text-muted">
              The first assessment does not need a journal. Upload the charts you have, confirm any price the
              reader could not lock, and the baseline strategy — taken from your reference trades — will return
              BUY, SELL, or NO TRADE. Initial strategy active. Performance data starts at zero.
            </p>
            <button type="button" className="rounded-md bg-crimson px-4 py-2 text-bone" onClick={dismiss}>
              Open the desk
            </button>
          </div>
        </section>
      ) : null}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.2em] text-crimson">DESK</p>
          <h1 className="font-display text-3xl">Market assessments</h1>
        </div>
        <Link to="/analyze" className="rounded-md bg-crimson px-4 py-2 text-sm text-bone">
          New analysis
        </Link>
      </div>

      <div className="mb-4 rounded-lg border border-line bg-surface-2 px-4 py-3 text-sm">
        Strategy {strategy.version} · {strategy.name}. Minimum reward {strategy.minRR}× risk.
        Account risk used for sizing display: {riskPct}% → a 1:3 winner is +{(riskPct * 3).toFixed(2)}%, a 1:4 winner is +{(riskPct * 4).toFixed(2)}%.
        {perf.sample < 30 ? " Win rate below is not a probability. Sample is the executed count only." : ""}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Analyses" value={String(perf.analyses)} />
        <Stat label="BUY / SELL / Flat" value={`${perf.buys} / ${perf.sells} / ${perf.noTrades}`} />
        <Stat label="Executed" value={String(perf.executed)} hint="Ignored and missed are not trades" />
        <Stat label="W / L / BE" value={`${perf.wins} / ${perf.losses} / ${perf.be}`} />
        <Stat label="Win rate" value={pct(perf.winRate)} hint={`n=${perf.sample}`} />
        <Stat label="Avg planned R" value={num(perf.avgRR)} />
        <Stat label="Expectancy (R)" value={num(perf.expectancyR)} />
        <Stat label="Profit factor" value={num(perf.profitFactor)} />
        <Stat label="Max drawdown (R)" value={num(perf.maxDrawdownR)} />
        <Stat label="Ignored" value={String(perf.ignored)} />
        <Stat label="Missed" value={String(perf.missed)} />
        <Stat label="Proposals" value={String(pending)} />
      </div>

      <div className="mt-6">
        <Panel title="Latest" aside={ready ? undefined : "Loading saved desk…"}>
          {(ready ? analyses : []).slice(0, 5).length === 0 ? (
            <p className="text-sm text-muted">No analyses yet. The first one does not require history.</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {analyses.slice(0, 5).map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span className="font-mono">{a.input.instrument}</span>
                  <span className={a.decision.side === "NO TRADE" ? "text-muted" : "text-crimson"}>{a.decision.side}</span>
                  <span className="text-muted">{a.decision.scoreLabel}</span>
                  <span className="text-muted">{new Date(a.createdAt).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </Shell>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="font-display text-2xl">{value}</p>
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
