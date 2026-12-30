import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Panel, Shell } from "@/components/kay/shell";
import { inspectImageData, runOcr, shotFromFile } from "@/lib/kay/image";
import { putShot } from "@/lib/kay/idb";
import { evaluate } from "@/lib/kay/rules";
import { accountProjection } from "@/lib/kay/stats";
import { activeStrategy, useKay } from "@/lib/kay/store";
import type { Bias, Candle, FieldSource, MarketInput, SetupKind, ShotMeta, Timeframe } from "@/lib/kay/types";
import { TIMEFRAMES } from "@/lib/kay/types";

export const Route = createFileRoute("/analyze")({ component: Analyze });

const EMPTY_CANDLE: Candle = { open: null, high: null, low: null, close: null, closed: false };

function blankBiases(): Record<Timeframe, Bias> {
  return { D1: "unknown", H4: "unknown", H1: "unknown", M30: "unknown", M15: "unknown", M5: "unknown", M1: "unknown" };
}

function Analyze() {
  const versions = useKay((s) => s.versions);
  const riskPct = useKay((s) => s.riskPct);
  const accountSize = useKay((s) => s.accountSize);
  const add = useKay((s) => s.addAnalysis);
  const strategy = activeStrategy(versions);

  const [instrument, setInstrument] = useState("NAS100");
  const [custom, setCustom] = useState("");
  const [session, setSession] = useState<MarketInput["session"]>("London");
  const [biases, setBiases] = useState(blankBiases);
  const [m15, setM15] = useState<Candle>(EMPTY_CANDLE);
  const [support, setSupport] = useState("");
  const [resistance, setResistance] = useState("");
  const [swingLow, setSwingLow] = useState("");
  const [swingHigh, setSwingHigh] = useState("");
  const [slBuffer, setSlBuffer] = useState("0");
  const [setup, setSetup] = useState<SetupKind>("none");
  const [m5, setM5] = useState<"unknown" | "yes" | "no">("unknown");
  const [m1, setM1] = useState<"unknown" | "yes" | "no">("unknown");
  const [notes, setNotes] = useState("");
  const [shots, setShots] = useState<ShotMeta[]>([]);
  const [busy, setBusy] = useState<Timeframe | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [sources, setSources] = useState<Record<string, FieldSource>>({
    m15: "unavailable",
    support: "unavailable",
    resistance: "unavailable",
  });

  const input: MarketInput = useMemo(() => {
    const name = instrument === "CUSTOM" ? custom.trim() || "CUSTOM" : instrument;
    return {
      instrument: name,
      session,
      biases,
      m15,
      support: parseNum(support),
      resistance: parseNum(resistance),
      swingLow: parseNum(swingLow),
      swingHigh: parseNum(swingHigh),
      setup,
      slBuffer: parseNum(slBuffer) ?? 0,
      m5Agrees: m5 === "unknown" ? null : m5 === "yes",
      m1Agrees: m1 === "unknown" ? null : m1 === "yes",
      notes,
    };
  }, [instrument, custom, session, biases, m15, support, resistance, swingLow, swingHigh, setup, slBuffer, m5, m1, notes]);

  const decision = useMemo(() => evaluate(input, strategy), [input, strategy]);
  const proj = accountProjection(riskPct, decision.rr);
  const dollarRisk = proj ? (accountSize * riskPct) / 100 : null;

  async function onFile(tf: Timeframe, file: File) {
    setBusy(tf);
    setSavedId(null);
    try {
      const dataUrl = await readFile(file);
      const img = await loadImg(dataUrl);
      const inspect = inspectImageData(img);
      const base = shotFromFile(tf, file.name, inspect);
      const ocr = await runOcr(dataUrl);
      const meta: ShotMeta = { ...base, ocrText: ocr.text, ocrConfidence: ocr.confidence, ocrError: ocr.error };
      await putShot(meta.id, dataUrl);
      setShots((prev) => [...prev.filter((s) => s.timeframe !== tf), meta]);
      const guessed = guessInstrument(ocr.text);
      if (guessed && instrument === "NAS100") {
        setInstrument(guessed === "CUSTOM" ? "CUSTOM" : guessed);
      }
    } finally {
      setBusy(null);
    }
  }

  function markManual(key: string) {
    setSources((s) => ({ ...s, [key]: "manual" }));
    setSavedId(null);
  }

  function save() {
    const id = crypto.randomUUID();
    add({
      id,
      createdAt: new Date().toISOString(),
      strategyVersion: strategy.version,
      strategyId: strategy.id,
      input,
      decision,
      shots,
      presentTimeframes: shots.map((s) => s.timeframe),
      fieldSources: {
        ...sources,
        support: support.trim() ? sources.support ?? "manual" : "unavailable",
        resistance: resistance.trim() ? sources.resistance ?? "manual" : "unavailable",
        m15: m15.close !== null ? "manual" : "unavailable",
      },
      outcome: null,
      outcomeNote: "",
      outcomeHistory: [],
    });
    setSavedId(id);
  }

  const missingTf = TIMEFRAMES.filter((tf) => !shots.some((s) => s.timeframe === tf));

  return (
    <Shell>
      <div className="mb-6">
        <p className="text-xs tracking-[0.2em] text-crimson">ANALYZE</p>
        <h1 className="font-display text-3xl">Screenshot assessment</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Prices are never invented. OCR may read labels; if confidence is low the text is shown and ignored by the rules.
          Candle values you type are marked manual. Strategy {strategy.version} enforces 1:{strategy.minRR} and M15-only entries.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <Panel title="Instrument">
            <div className="grid gap-3 sm:grid-cols-3">
              <label>
                Symbol
                <select value={instrument} onChange={(e) => setInstrument(e.target.value)}>
                  {["XAUUSD", "NAS100", "GBPUSD", "EURUSD", "US30", "CUSTOM"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {instrument === "CUSTOM" ? (
                <label>
                  Custom name
                  <input value={custom} onChange={(e) => setCustom(e.target.value)} />
                </label>
              ) : null}
              <label>
                Session tag
                <select value={session} onChange={(e) => setSession(e.target.value as MarketInput["session"])}>
                  {["Asia", "London", "New York", "Other"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
          </Panel>

          <Panel title="Screenshots" aside={busy ? `Reading ${busy}…` : "One image per timeframe"}>
            <div className="grid gap-2 sm:grid-cols-2">
              {TIMEFRAMES.map((tf) => {
                const shot = shots.find((s) => s.timeframe === tf);
                return (
                  <label key={tf} className="rounded-md border border-line bg-bg p-3">
                    <span className="font-mono text-fg">{tf}{tf === "M15" ? " · entry" : ""}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="mt-2 border-0 p-0"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void onFile(tf, file);
                      }}
                    />
                    {shot ? (
                      <span className="mt-1 block text-xs text-muted">
                        {shot.width}×{shot.height}. {shot.qualityNotes[0]}
                        {shot.ocrError ? ` ${shot.ocrError}` : shot.ocrText ? ` OCR: ${shot.ocrText.slice(0, 140)}` : ""}
                      </span>
                    ) : (
                      <span className="mt-1 block text-xs text-muted">Not uploaded.</span>
                    )}
                  </label>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-muted">
              Missing: {missingTf.length ? missingTf.join(", ") : "none"}. Partial sets are still assessed. Missing frames are listed, not assumed.
            </p>
          </Panel>

          <Panel title="Levels you confirm" aside="Manual entry">
            <div className="grid gap-3 sm:grid-cols-2">
              {(["open", "high", "low", "close"] as const).map((k) => (
                <label key={k}>
                  M15 {k} · manual
                  <input
                    inputMode="decimal"
                    value={m15[k] ?? ""}
                    onChange={(e) => {
                      markManual("m15");
                      setM15({ ...m15, [k]: parseNum(e.target.value) });
                    }}
                  />
                </label>
              ))}
              <label className="flex-row items-center gap-2 text-fg">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={m15.closed}
                  onChange={(e) => setM15({ ...m15, closed: e.target.checked })}
                />
                M15 candle has closed
              </label>
              <label>
                Setup
                <select value={setup} onChange={(e) => setSetup(e.target.value as SetupKind)}>
                  <option value="none">None yet</option>
                  <option value="dip-reclaim">Dip reclaim (buy)</option>
                  <option value="trendline-break-up">Descending trendline break (buy)</option>
                  <option value="failed-high">Failed high (sell)</option>
                  <option value="rally-reject">Rally reject (sell)</option>
                  <option value="breakdown">Breakdown (sell)</option>
                  <option value="trendline-break-down">Ascending trendline break (sell)</option>
                </select>
              </label>
              <label>
                Support · manual
                <input value={support} onChange={(e) => { markManual("support"); setSupport(e.target.value); }} />
              </label>
              <label>
                Resistance · manual
                <input value={resistance} onChange={(e) => { markManual("resistance"); setResistance(e.target.value); }} />
              </label>
              <label>
                Swing low
                <input value={swingLow} onChange={(e) => setSwingLow(e.target.value)} />
              </label>
              <label>
                Swing high
                <input value={swingHigh} onChange={(e) => setSwingHigh(e.target.value)} />
              </label>
              <label>
                Stop buffer (price units)
                <input value={slBuffer} onChange={(e) => setSlBuffer(e.target.value)} />
              </label>
              <label>
                M5 agrees with M15?
                <select value={m5} onChange={(e) => setM5(e.target.value as typeof m5)}>
                  <option value="unknown">Not provided</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </label>
              <label>
                M1 agrees with M15?
                <select value={m1} onChange={(e) => setM1(e.target.value as typeof m1)}>
                  <option value="unknown">Not provided</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </label>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {(["D1", "H4", "H1", "M30"] as Timeframe[]).map((tf) => (
                <label key={tf}>
                  {tf} bias · manual if not read
                  <select
                    value={biases[tf]}
                    onChange={(e) => setBiases({ ...biases, [tf]: e.target.value as Bias })}
                  >
                    <option value="unknown">Unknown</option>
                    <option value="bullish">Bullish</option>
                    <option value="bearish">Bearish</option>
                    <option value="neutral">Neutral</option>
                  </select>
                </label>
              ))}
            </div>
            <label className="mt-3">
              Notes
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title={decision.side} aside={decision.scoreLabel}>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <Item k="Instrument" v={input.instrument} />
              <Item k="HTF direction" v={decision.htfDirection} />
              <Item k="Entry" v={fmt(decision.entry)} />
              <Item k="Stop" v={fmt(decision.stop)} />
              <Item k="Target" v={fmt(decision.target)} />
              <Item k="R multiple" v={decision.rr === null ? "—" : decision.rr.toFixed(2)} />
              <Item k="Risk $" v={dollarRisk === null ? "—" : dollarRisk.toFixed(2)} />
              <Item
                k="If target hits"
                v={proj && dollarRisk !== null ? `+${(dollarRisk * (decision.rr ?? 0)).toFixed(2)} (${proj.winPct.toFixed(2)}%)` : "—"}
              />
            </dl>
            <p className="mt-3 text-xs text-muted">
              Sizing uses your settings risk of {riskPct}% of {accountSize}. It does not change the 1:3 gate.
              At 0.5% risk, 1:3 pays 1.5% and 1:4 pays 2%.
            </p>
            <button type="button" className="mt-4 w-full rounded-md bg-crimson py-2 text-bone" onClick={save}>
              Record this analysis
            </button>
            {savedId ? <p className="mt-2 text-xs text-up">Saved {savedId.slice(0, 8)}. Journal keeps it.</p> : null}
          </Panel>

          <Panel title="Why">
            <ul className="space-y-2 text-sm">
              {decision.hits.map((h) => (
                <li key={h.id} className="border-b border-line pb-2">
                  <span className={h.pass ? "text-up" : "text-down"}>{h.pass ? "Pass" : "Fail"}</span>
                  <span className="ml-2 font-mono text-xs text-muted">{h.id}</span>
                  <p>{h.detail}</p>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Gaps and next shot">
            {decision.missing.length === 0 ? <p className="text-sm">No missing required field.</p> : (
              <ul className="list-disc pl-4 text-sm">{decision.missing.map((m) => <li key={m}>{m}</li>)}</ul>
            )}
            <ul className="mt-3 list-disc pl-4 text-sm text-muted">
              {decision.guidance.map((g) => <li key={g}>{g}</li>)}
            </ul>
            <p className="mt-3 text-sm">{decision.evidence.join(" ")}</p>
            <p className="mt-2 text-sm text-muted">{decision.invalidation.join(" ")}</p>
          </Panel>
        </div>
      </div>
    </Shell>
  );
}

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-md bg-bg px-2 py-1">
      <dt className="text-xs text-muted">{k}</dt>
      <dd className="font-mono">{v}</dd>
    </div>
  );
}

function fmt(n: number | null) {
  return n === null ? "—" : String(n);
}

function parseNum(raw: string | number | null): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (!raw || !raw.trim()) return null;
  const n = Number(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image failed to load"));
    img.src = src;
  });
}

function guessInstrument(text: string): "XAUUSD" | "NAS100" | "GBPUSD" | "CUSTOM" | null {
  const t = text.toUpperCase();
  if (t.includes("XAU") || t.includes("GOLD")) return "XAUUSD";
  if (t.includes("NAS100") || t.includes("NASDAQ") || t.includes("US TECH")) return "NAS100";
  if (t.includes("GBPUSD") || t.includes("GREAT BRITAIN")) return "GBPUSD";
  return null;
}
