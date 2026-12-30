import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Panel, Shell } from "@/components/kay/shell";
import { useKay } from "@/lib/kay/store";

export const Route = createFileRoute("/settings")({ component: Settings });

function Settings() {
  const riskPct = useKay((s) => s.riskPct);
  const accountSize = useKay((s) => s.accountSize);
  const setRisk = useKay((s) => s.setRisk);
  const exportJson = useKay((s) => s.exportJson);
  const resetAll = useKay((s) => s.resetAll);
  const [risk, setR] = useState(String(riskPct));
  const [acct, setA] = useState(String(accountSize));
  const [msg, setMsg] = useState("");

  return (
    <Shell>
      <div className="mb-6">
        <p className="text-xs tracking-[0.2em] text-crimson">SETTINGS</p>
        <h1 className="font-display text-3xl">Risk display and backup</h1>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Account math">
          <p className="mb-3 text-sm text-muted">
            Used only to show cash at risk. Default risk is 0.5%. A valid 1:3 trade then targets 1.5%. A 1:4 trade targets 2%. The strategy never drops below 1:3 to manufacture that 2%.
          </p>
          <div className="grid gap-3">
            <label>
              Risk percent
              <input value={risk} onChange={(e) => setR(e.target.value)} />
            </label>
            <label>
              Account size
              <input value={acct} onChange={(e) => setA(e.target.value)} />
            </label>
            <button
              type="button"
              className="rounded-md bg-crimson py-2 text-bone"
              onClick={() => {
                const r = Number(risk);
                const a = Number(acct);
                if (!Number.isFinite(r) || r <= 0 || r > 5 || !Number.isFinite(a) || a <= 0) {
                  setMsg("Risk must be between 0 and 5 percent, and account size must be positive.");
                  return;
                }
                setRisk(r, a);
                setMsg("Saved on this device.");
              }}
            >
              Save
            </button>
            {msg ? <p className="text-sm text-muted">{msg}</p> : null}
          </div>
        </Panel>
        <Panel title="Data">
          <p className="mb-3 text-sm text-muted">
            Records live in this browser. Screenshots sit in local IndexedDB. Export omits image pixels. There is no news feed and no live price connection.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-md border border-line px-3 py-2"
              onClick={() => {
                const blob = new Blob([exportJson()], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "kay-protocol-backup.json";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Export JSON
            </button>
            <button
              type="button"
              className="rounded-md border border-down px-3 py-2 text-down"
              onClick={() => {
                if (window.confirm("Clear analyses, proposals and restore baseline? Screenshot files may remain in IndexedDB.")) {
                  resetAll();
                  setMsg("Desk reset. Baseline is live again.");
                }
              }}
            >
              Reset desk
            </button>
          </div>
        </Panel>
      </div>
    </Shell>
  );
}
