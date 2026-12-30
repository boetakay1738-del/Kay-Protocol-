export const TIMEFRAMES = ["D1", "H4", "H1", "M30", "M15", "M5", "M1"] as const;
export type Timeframe = (typeof TIMEFRAMES)[number];

export const INSTRUMENTS = ["XAUUSD", "NAS100", "GBPUSD", "EURUSD", "US30", "CUSTOM"] as const;

export type Bias = "bullish" | "bearish" | "neutral" | "unknown";
export type DecisionSide = "BUY" | "SELL" | "NO TRADE";
export type Outcome =
  | "executed-win"
  | "executed-loss"
  | "executed-be"
  | "ignored"
  | "missed"
  | "not-executed"
  | "invalidated";

export type SetupKind =
  | "dip-reclaim"
  | "failed-high"
  | "breakdown"
  | "rally-reject"
  | "trendline-break-up"
  | "trendline-break-down"
  | "none";

export type FieldSource = "extracted" | "manual" | "unavailable";

export interface Candle {
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  closed: boolean;
}

export interface ShotMeta {
  id: string;
  timeframe: Timeframe;
  fileName: string;
  width: number;
  height: number;
  qualityNotes: string[];
  ocrText: string;
  ocrConfidence: number | null;
  ocrError: string | null;
}

export interface MarketInput {
  instrument: string;
  session: "Asia" | "London" | "New York" | "Other";
  biases: Record<Timeframe, Bias>;
  m15: Candle;
  /** Nearest support under price. Null = not provided. */
  support: number | null;
  /** Nearest resistance above price. */
  resistance: number | null;
  swingLow: number | null;
  swingHigh: number | null;
  setup: SetupKind;
  /** Optional buffer beyond the swing, in price units. Default 0. */
  slBuffer: number;
  m5Agrees: boolean | null;
  m1Agrees: boolean | null;
  notes: string;
}

export interface RuleHit {
  id: string;
  pass: boolean;
  detail: string;
}

export interface Decision {
  side: DecisionSide;
  entry: number | null;
  stop: number | null;
  target: number | null;
  rr: number | null;
  score: number;
  scoreLabel: string;
  hits: RuleHit[];
  evidence: string[];
  invalidation: string[];
  missing: string[];
  guidance: string[];
  htfDirection: Bias;
}

export interface AnalysisRecord {
  id: string;
  createdAt: string;
  strategyVersion: string;
  strategyId: string;
  input: MarketInput;
  decision: Decision;
  shots: ShotMeta[];
  presentTimeframes: Timeframe[];
  fieldSources: Record<string, FieldSource>;
  outcome: Outcome | null;
  outcomeNote: string;
  outcomeHistory: { at: string; outcome: Outcome | null; note: string }[];
}

export interface StrategyVersion {
  id: string;
  version: string;
  name: string;
  minRR: number;
  /** When true, block buys in bearish H4 and sells in bullish H4. */
  blockAgainstH4: boolean;
  note: string;
  parentId: string | null;
  createdAt: string;
  status: "baseline" | "active" | "archived" | "proposed";
}

export interface Proposal {
  id: string;
  createdAt: string;
  title: string;
  reason: string;
  sampleSize: number;
  patch: Partial<Pick<StrategyVersion, "blockAgainstH4">>;
  status: "pending" | "approved" | "rejected";
}
