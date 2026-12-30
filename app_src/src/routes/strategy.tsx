import { createFileRoute } from "@tanstack/react-router";
import { Panel, Shell } from "@/components/kay/shell";
import { activeStrategy, useKay } from "@/lib/kay/store";
import { performance, sliceBy } from "@/lib/kay/stats";
import { useHydrated } from "@/lib/kay/use-hydrated";

export const Route = createFileRoute("/strategy")({ component: StrategyPage });

function StrategyPage() {
  const ready = useHydrated();
  const versions = useKay((s) => s.versions);
  const proposals = useKay((s) => s.proposals);
  const analyses = useKay((s) => s.analyses);
  const approve = useKay((s) => s.approveProposal);
  const reject = useKay((s) => s.rejectProposal);
  const activate = useKay((s) => s.activateVersion);
  const active = activeStrategy(versions);
  const rows = ready ? analyses : [];
  const byInstrument = sliceBy(rows, (r) => r.input.instrument);
  const bySetup = sliceBy(rows, (r) => r.input.setup);
  const bySession = sliceBy(rows, (r) => r.input.session);

  return (
    <Shell>
      <div className="mb-6">
        <p className="text-xs tracking-[0.2em] text-crimson">STRATEGY</p>
        <h1 className="font-display text-3xl">Baseline and versions</h1>
      </div>
      <Panel title={`Live · ${active.version} ${active.name}`} aside={`min R ${active.minRR}`}>
        <p className="text-sm">{active.note}</p>
        <ul className="mt-3 list-disc pl-4 text-sm text-muted">
          <li>Entries only from a closed M15 candle. M5 and M1 never trigger.</li>
          <li>Buy: dip reclaim or descending trendline break, bullish close, stop beyond the swing low, target at marked resistance.</li>
          <li>Sell: failed high, rally reject, breakdown, or ascending trendline break, bearish close, stop beyond the swing high, target at marked support.</li>
          <li>Reward must be at least 3× risk. The floor is not reduced to force a signal.</li>
          <li>H4 block is {active.blockAgainstH4 ? "on" : "off"}. Baseline leaves it off because the reference sheets did not state that filter.</li>
          <li>No indicator is required. None were visible on the reference trades.</li>
          <li>Uncertain and therefore not rules: fixed pip buffer, session ban, candle-pattern names beyond color and level interaction.</li>
        </ul>
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Versions">
          <ul className="space-y-2 text-sm">
            {versions.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-2 border-b border-line py-2">
                <span>{v.version} · {v.name} · {v.status}</span>
                {v.status !== "active" ? (
                  <button type="button" className="rounded-md border border-line px-2 py-1 text-xs" onClick={() => activate(v.id)}>
                    Restore
                  </button>
                ) : (
                  <span className="text-xs text-crimson">Live</span>
                )}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Proposals" aside="Never auto-applied">
          {proposals.length === 0 ? (
            <p className="text-sm text-muted">None. A proposal needs at least 12 executed trades and a measured H4 split. Until then the baseline stands. That is not a hidden win rate.</p>
          ) : (
            proposals.map((p) => (
              <article key={p.id} className="mb-3 border-b border-line pb-3 text-sm">
                <p className="font-display">{p.title}</p>
                <p className="text-muted">{p.reason}</p>
                <p className="text-xs">Status {p.status} · sample {p.sampleSize}</p>
                {p.status === "pending" ? (
                  <div className="mt-2 flex gap-2">
                    <button type="button" className="rounded-md bg-crimson px-3 py-1 text-bone" onClick={() => approve(p.id)}>Approve</button>
                    <button type="button" className="rounded-md border border-line px-3 py-1" onClick={() => reject(p.id)}>Reject</button>
                  </div>
                ) : null}
              </article>
            ))
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Slice title="By instrument" rows={byInstrument} />
        <Slice title="By setup" rows={bySetup} />
        <Slice title="By session" rows={bySession} />
      </div>
    </Shell>
  );
}

function Slice({ title, rows }: { title: string; rows: { key: string; perf: ReturnType<typeof performance> }[] }) {
  return (
    <Panel title={title}>
      {rows.length === 0 ? <p className="text-sm text-muted">No rows.</p> : (
        <ul className="space-y-2 text-sm">
          {rows.map((r) => (
            <li key={r.key}>
              <span className="font-mono">{r.key}</span>
              <span className="text-muted"> · executed {r.perf.executed} · win {r.perf.winRate === null ? "—" : `${(r.perf.winRate * 100).toFixed(0)}%`}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
