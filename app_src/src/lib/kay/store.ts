import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BASELINE } from "./rules";
import { maybePropose } from "./stats";
import type { AnalysisRecord, Outcome, Proposal, StrategyVersion } from "./types";

interface KayState {
  seenWelcome: boolean;
  riskPct: number;
  accountSize: number;
  analyses: AnalysisRecord[];
  versions: StrategyVersion[];
  proposals: Proposal[];
  dismissWelcome: () => void;
  setRisk: (riskPct: number, accountSize: number) => void;
  addAnalysis: (row: AnalysisRecord) => void;
  setOutcome: (id: string, outcome: Outcome, note: string) => void;
  approveProposal: (id: string) => void;
  rejectProposal: (id: string) => void;
  activateVersion: (id: string) => void;
  scanProposals: () => void;
  exportJson: () => string;
  resetAll: () => void;
}

const initialVersions: StrategyVersion[] = [{ ...BASELINE, status: "active" }];

export const useKay = create<KayState>()(
  persist(
    (set, get) => ({
      seenWelcome: false,
      riskPct: 0.5,
      accountSize: 10000,
      analyses: [],
      versions: initialVersions,
      proposals: [],
      dismissWelcome: () => set({ seenWelcome: true }),
      setRisk: (riskPct, accountSize) => set({ riskPct, accountSize }),
      addAnalysis: (row) => set({ analyses: [row, ...get().analyses] }),
      setOutcome: (id, outcome, note) =>
        set({
          analyses: get().analyses.map((a) =>
            a.id === id
              ? {
                  ...a,
                  outcome,
                  outcomeNote: note,
                  outcomeHistory: [...a.outcomeHistory, { at: new Date().toISOString(), outcome, note }],
                }
              : a,
          ),
        }),
      approveProposal: (id) => {
        const prop = get().proposals.find((p) => p.id === id);
        if (!prop || prop.status !== "pending") return;
        const active = get().versions.find((v) => v.status === "active") ?? BASELINE;
        const nextNum = get().versions.length;
        const next: StrategyVersion = {
          ...active,
          ...prop.patch,
          id: `v-${nextNum + 1}-${Date.now()}`,
          version: `1.${nextNum}`,
          name: prop.title,
          note: prop.reason,
          parentId: active.id,
          createdAt: new Date().toISOString(),
          status: "active",
          minRR: Math.max(3, active.minRR),
        };
        set({
          proposals: get().proposals.map((p) => (p.id === id ? { ...p, status: "approved" } : p)),
          versions: get().versions.map((v) => (v.status === "active" ? { ...v, status: "archived" as const } : v)).concat(next),
        });
      },
      rejectProposal: (id) =>
        set({
          proposals: get().proposals.map((p) => (p.id === id ? { ...p, status: "rejected" } : p)),
        }),
      activateVersion: (id) =>
        set({
          versions: get().versions.map((v) => {
            if (v.id === id) return { ...v, status: "active" };
            if (v.status === "active") {
              return { ...v, status: v.id === "baseline-v1" ? "baseline" : "archived" };
            }
            return v;
          }),
        }),
      scanProposals: () => {
        const prop = maybePropose(get().analyses, get().versions, get().proposals);
        if (prop) set({ proposals: [prop, ...get().proposals] });
      },
      exportJson: () =>
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            riskPct: get().riskPct,
            accountSize: get().accountSize,
            analyses: get().analyses,
            versions: get().versions,
            proposals: get().proposals,
            note: "Screenshot pixels stay in this browser’s IndexedDB and are not included.",
          },
          null,
          2,
        ),
      resetAll: () =>
        set({
          analyses: [],
          proposals: [],
          versions: [{ ...BASELINE, status: "active" }],
          seenWelcome: true,
        }),
    }),
    { name: "kay-protocol-v1" },
  ),
);

export function activeStrategy(versions: StrategyVersion[]): StrategyVersion {
  return versions.find((v) => v.status === "active") ?? { ...BASELINE, status: "active" };
}
