import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Panel, Shell } from "@/components/kay/shell";
import { getShot } from "@/lib/kay/idb";
import { useKay } from "@/lib/kay/store";
import type { Outcome } from "@/lib/kay/types";
import { useHydrated } from "@/lib/kay/use-hydrated";

export const Route = createFileRoute("/history")({ component: History });

const OUTCOMES: { id: Outcome; label: string }[] = [
  { id: "executed-win", label: "Executed win" },
  { id: "executed-loss", label: "Executed loss" },
  { id: "executed-be", label: "Executed break-even" },
  { id: "ignored", label: "Ignored" },
  { id: "missed", label: "Missed opportunity" },
  { id: "not-executed", label: "Not executed" },
  { id: "invalidated", label: "Invalidated" },
];

function History() {
  const ready = useHydrated();
  const analyses = useKay((s) => s.analyses);
  const setOutcome = useKay((s) => s.setOutcome);
  const scan = useKay((s) => s.scanProposals);
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <Shell>
      <div className="mb-6">
        <p className="text-xs tracking-[0.2em] text-crimson">JOURNAL</p>
        <h1 className="font-display text-3xl">Recorded assessments</h1>
        <p className="text-sm text-muted">Executed results feed statistics. Ignored, missed and not-executed never count as trades. Edits keep an audit trail.</p>
      </div>
      {!ready || analyses.length === 0 ? (
        <Panel title="Empty">
          <p className="text-sm text-muted">Nothing stored yet.</p>
        </Panel>
      ) : (
        <div className="space-y-3">
          {analyses.map((a) => (
            <article key={a.id} className="rounded-lg border border-line bg-surface p-4">
              <button type="button" className="flex w-full flex-wrap items-center justify-between gap-2 text-left" onClick={() => setOpen(open === a.id ? null : a.id)}>
                <span className="font-mono">{a.input.instrument}</span>
                <span className="text-crimson">{a.decision.side}</span>
                <span className="text-xs text-muted">{a.strategyVersion}</span>
                <span className="text-xs text-muted">{a.outcome ?? "no outcome"}</span>
                <span className="text-xs text-muted">{new Date(a.createdAt).toLocaleString()}</span>
              </button>
              {open === a.id ? (
                <div className="mt-3 space-y-3 text-sm">
                  <p>Entry {a.decision.entry ?? "—"} · Stop {a.decision.stop ?? "—"} · Target {a.decision.target ?? "—"} · R {a.decision.rr?.toFixed(2) ?? "—"}</p>
                  <p className="text-muted">{a.decision.scoreLabel}</p>
                  <p>Frames: {a.presentTimeframes.join(", ") || "none"} · Sources: {Object.entries(a.fieldSources).map(([k, v]) => `${k}=${v}`).join(", ")}</p>
                  <div className="flex flex-wrap gap-2">
                    {a.shots.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className="rounded-md border border-line px-2 py-1 text-xs"
                        onClick={() => {
                          void getShot(s.id).then((url) => setPreview(url));
                        }}
                      >
                        View {s.timeframe}
                      </button>
                    ))}
                  </div>
                  <label>
                    Outcome note
                    <input value={note} onChange={(e) => setNote(e.target.value)} />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {OUTCOMES.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        className="rounded-md bg-surface-2 px-2 py-1 text-xs"
                        onClick={() => {
                          setOutcome(a.id, o.id, note);
                          scan();
                        }}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                  {a.outcomeHistory.length > 0 ? (
                    <ul className="text-xs text-muted">
                      {a.outcomeHistory.map((h, i) => (
                        <li key={i}>{h.at}: {h.outcome} {h.note}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
      {preview ? (
        <button type="button" className="fixed inset-0 z-30 bg-bg/80 p-6" onClick={() => setPreview(null)}>
          <img src={preview} alt="Stored screenshot" className="mx-auto max-h-full max-w-full object-contain" />
        </button>
      ) : null}
    </Shell>
  );
}
