import type { Bias, Decision, MarketInput, RuleHit, StrategyVersion, Timeframe } from "./types";

/**
 * Baseline derived only from the supplied reference screenshots:
 * - XAUUSD buys from a completed selloff into support, target the next horizontal.
 * - NAS100 M15 buy after a selloff low and a break of a descending trendline.
 * - GBPUSD M15 sell through a range floor into a lower horizontal.
 * - Index sell after a failed peak, targeting a horizontal.
 * No indicators were visible. Entries sit on the working lower-timeframe candle
 * (M15 where the chart was labeled M15). Lot size is not a rule.
 * Uncertainties: exact stop buffer, session filter, and whether every winner
 * waited for candle close — close is required here because the spec forbids
 * entries before the M15 candle closes, and the screenshots do not show
 * intra-candle triggers.
 */

export const BASELINE: StrategyVersion = {
  id: "baseline-v1",
  version: "1.0",
  name: "Kay Baseline",
  minRR: 3,
  blockAgainstH4: false,
  note: "Level interaction on a closed M15 candle. Minimum reward 3× risk. No indicators.",
  parentId: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  status: "baseline",
};

const TF_WEIGHT: Timeframe[] = ["D1", "H4", "H1"];

export function htfDirection(biases: MarketInput["biases"]): Bias {
  const votes = TF_WEIGHT.map((tf) => biases[tf]).filter((b) => b === "bullish" || b === "bearish");
  if (votes.length === 0) return "unknown";
  const bulls = votes.filter((b) => b === "bullish").length;
  const bears = votes.filter((b) => b === "bearish").length;
  if (bulls > bears) return "bullish";
  if (bears > bulls) return "bearish";
  return "neutral";
}

function num(n: number | null | undefined): n is number {
  return typeof n === "number" && Number.isFinite(n);
}

export function evaluate(input: MarketInput, config: StrategyVersion): Decision {
  const hits: RuleHit[] = [];
  const evidence: string[] = [];
  const invalidation: string[] = [];
  const missing: string[] = [];
  const guidance: string[] = [];
  const htf = htfDirection(input.biases);
  const minRR = Math.max(3, config.minRR);

  const c = input.m15;
  const hasOhlc = num(c.open) && num(c.high) && num(c.low) && num(c.close);

  if (!input.instrument.trim()) missing.push("Instrument is not set.");
  if (!c.closed) missing.push("M15 candle is not marked closed. Entries are not allowed on a forming candle.");
  if (!hasOhlc) missing.push("M15 open, high, low and close are required. They were not extracted and were not entered.");

  const bullishCandle = hasOhlc && (c.close as number) > (c.open as number);
  const bearishCandle = hasOhlc && (c.close as number) < (c.open as number);

  const buyKinds = new Set(["dip-reclaim", "trendline-break-up"]);
  const sellKinds = new Set(["failed-high", "breakdown", "rally-reject", "trendline-break-down"]);

  let sideIntent: "BUY" | "SELL" | null = null;
  if (buyKinds.has(input.setup)) sideIntent = "BUY";
  else if (sellKinds.has(input.setup)) sideIntent = "SELL";

  hits.push({
    id: "m15-closed",
    pass: c.closed && hasOhlc,
    detail: c.closed && hasOhlc
      ? "Closed M15 candle with OHLC is present. This is the only timeframe that can trigger an entry."
      : "No valid closed M15 candle. M5 and M1 cannot trigger an entry.",
  });

  hits.push({
    id: "setup-named",
    pass: input.setup !== "none" && sideIntent !== null,
    detail:
      input.setup === "none"
        ? "No setup type selected. Reference trades were dip reclaims, failed highs, breakdowns or trendline breaks — not unspecified candles."
        : `Setup “${input.setup}” maps to ${sideIntent}.`,
  });

  if (sideIntent === "BUY" && !bullishCandle && hasOhlc) {
    hits.push({
      id: "candle-color",
      pass: false,
      detail: "Buy setups in the reference set closed back up. This M15 candle did not close above its open.",
    });
  } else if (sideIntent === "SELL" && !bearishCandle && hasOhlc) {
    hits.push({
      id: "candle-color",
      pass: false,
      detail: "Sell setups in the reference set closed back down. This M15 candle did not close below its open.",
    });
  } else if (sideIntent) {
    hits.push({
      id: "candle-color",
      pass: hasOhlc,
      detail: hasOhlc ? "M15 candle color agrees with the setup direction." : "Candle color cannot be checked.",
    });
  }

  let entry: number | null = hasOhlc ? (c.close as number) : null;
  let stop: number | null = null;
  let target: number | null = null;
  const buffer = Number.isFinite(input.slBuffer) && input.slBuffer > 0 ? input.slBuffer : 0;

  if (sideIntent === "BUY" && hasOhlc) {
    const floor = num(input.swingLow) ? input.swingLow : num(input.support) ? input.support : null;
    if (floor === null) {
      missing.push("Buy needs a swing low or support to place the stop. Neither was readable or entered.");
    } else {
      stop = floor - buffer;
      const touched = (c.low as number) <= (num(input.support) ? input.support : floor) * 1.0015
        || (input.setup === "trendline-break-up");
      hits.push({
        id: "level",
        pass: touched || input.setup === "trendline-break-up",
        detail: touched
          ? "M15 traded into the marked support / swing low, or a descending trendline break was declared."
          : "M15 low did not reach the marked support. Reference buys interacted with a level.",
      });
    }
    if (!num(input.resistance)) {
      missing.push("Nearest resistance above price is missing, so take-profit cannot be placed without inventing a price.");
    } else if (entry !== null) {
      target = input.resistance;
      if (target <= entry) {
        hits.push({
          id: "target-side",
          pass: false,
          detail: "Marked resistance is not above the M15 close. Take-profit would be inside or behind entry.",
        });
        target = null;
      }
    }
  }

  if (sideIntent === "SELL" && hasOhlc) {
    const cap = num(input.swingHigh) ? input.swingHigh : num(input.resistance) ? input.resistance : null;
    if (input.setup === "breakdown") {
      if (!num(input.support)) missing.push("Breakdown sell needs the broken support as structure. It was not provided.");
      else stop = (num(input.swingHigh) ? input.swingHigh : (c.high as number)) + buffer;
    } else if (cap === null) {
      missing.push("Sell needs a swing high or resistance to place the stop.");
    } else {
      stop = cap + buffer;
    }
    if (stop !== null && entry !== null && stop <= entry) {
      hits.push({
        id: "stop-side",
        pass: false,
        detail: "Stop is not above the M15 close. Sell geometry is invalid.",
      });
      stop = null;
    }
    if (input.setup === "breakdown") {
      if (num(input.swingLow) && entry !== null && input.swingLow < entry) target = input.swingLow;
      else missing.push("Next support below the breakdown is required as take-profit. Enter it as the swing low. It will not be guessed.");
    } else if (!num(input.support)) {
      missing.push("Nearest support below price is missing, so take-profit cannot be placed.");
    } else if (entry !== null) {
      target = input.support;
      if (target >= entry) {
        hits.push({
          id: "target-side",
          pass: false,
          detail: "Marked support is not below the M15 close.",
        });
        target = null;
      }
    }
    if (input.setup !== "breakdown") {
      const ref = num(input.resistance) ? input.resistance : num(input.swingHigh) ? input.swingHigh : null;
      const touched = ref !== null && (c.high as number) >= ref * 0.9985;
      hits.push({
        id: "level",
        pass: touched || input.setup === "trendline-break-down",
        detail: touched
          ? "M15 traded into the marked resistance / swing high."
          : input.setup === "trendline-break-down"
            ? "Ascending trendline break was declared."
            : "M15 high did not reach the marked resistance.",
      });
    }
    if (input.setup === "breakdown" && hasOhlc && num(input.support)) {
      hits.push({
        id: "level",
        pass: (c.close as number) < input.support,
        detail:
          (c.close as number) < input.support
            ? "M15 closed through the marked support (breakdown)."
            : "M15 did not close below the marked support.",
      });
    }
  }

  let rr: number | null = null;
  if (entry !== null && stop !== null && target !== null && entry !== stop) {
    const risk = Math.abs(entry - stop);
    const reward = Math.abs(target - entry);
    rr = risk > 0 ? reward / risk : null;
  }

  const rrPass = rr !== null && rr + 1e-9 >= minRR;
  hits.push({
    id: "rr",
    pass: rrPass,
    detail:
      rr === null
        ? `Risk-to-reward cannot be calculated. Minimum is 1:${minRR}. Missing geometry is not filled in.`
        : rrPass
          ? `Reward is ${rr.toFixed(2)}× risk, which clears 1:${minRR}.`
          : `Reward is only ${rr.toFixed(2)}× risk. Below 1:${minRR}, so the setup is rejected. The minimum is never lowered.`,
  });

  if (config.blockAgainstH4 && sideIntent) {
    const against =
      (sideIntent === "BUY" && input.biases.H4 === "bearish") ||
      (sideIntent === "SELL" && input.biases.H4 === "bullish");
    hits.push({
      id: "h4-filter",
      pass: !against,
      detail: against
        ? `Active strategy version blocks ${sideIntent} against the H4 bias (${input.biases.H4}).`
        : "H4 filter is on and this direction is not against H4.",
    });
  } else if (sideIntent && htf !== "unknown" && htf !== "neutral") {
    const aligned = (sideIntent === "BUY" && htf === "bullish") || (sideIntent === "SELL" && htf === "bearish");
    hits.push({
      id: "htf-context",
      pass: aligned,
      detail: aligned
        ? `Higher-timeframe vote is ${htf}, aligned with ${sideIntent}. This raises the technical score but is not, by itself, an entry.`
        : `Higher-timeframe vote is ${htf}, against ${sideIntent}. Baseline still allows the level trade. Score is reduced. A stricter H4 block is only applied after you approve that version.`,
    });
  } else {
    hits.push({
      id: "htf-context",
      pass: false,
      detail: "Daily / H4 / H1 bias was not provided, so higher-timeframe direction is unknown. This does not block an otherwise complete M15 level trade.",
    });
    guidance.push("Higher-timeframe direction is unknown. Upload Daily, H4 or H1, or set the bias, when you have it.");
  }

  if (input.m5Agrees === false && sideIntent) {
    hits.push({
      id: "m5",
      pass: false,
      detail: "M5 disagrees. It cannot cancel a valid M15 entry by itself, but it lowers the score.",
    });
  } else if (input.m5Agrees === true && sideIntent) {
    hits.push({
      id: "m5",
      pass: true,
      detail: "M5 agrees. Confirmation only — it cannot create an entry.",
    });
  }

  if (input.m1Agrees === false && sideIntent) {
    hits.push({
      id: "m1",
      pass: false,
      detail: "M1 disagrees. Confirmation only.",
    });
  } else if (input.m1Agrees === true && sideIntent) {
    hits.push({
      id: "m1",
      pass: true,
      detail: "M1 agrees. Confirmation only — it cannot create an entry.",
    });
  }

  const hardFail = hits.some((h) =>
    ["m15-closed", "setup-named", "candle-color", "level", "rr", "target-side", "stop-side", "h4-filter"].includes(h.id) && !h.pass,
  );

  let side: Decision["side"] = "NO TRADE";
  if (sideIntent && !hardFail && missing.length === 0 && rrPass && entry !== null && stop !== null && target !== null) {
    side = sideIntent;
  }

  let score = 0;
  const add = (hitId: string, points: number) => {
    const hit = hits.find((h) => h.id === hitId);
    if (hit?.pass) score += points;
  };
  add("m15-closed", 25);
  add("setup-named", 15);
  add("candle-color", 15);
  add("level", 15);
  add("rr", 15);
  add("htf-context", 10);
  if (input.m5Agrees === true) score += 3;
  if (input.m1Agrees === true) score += 2;
  score = Math.max(0, Math.min(100, score));

  if (side === "BUY") {
    evidence.push(`Closed M15 ${input.setup} at ${entry}. Stop ${stop}. Target ${target}.`);
    evidence.push("Structure matches reference buys: interaction with a low or a broken descending line, target at the next marked high.");
    invalidation.push(`A later M15 close beyond the stop (${stop}) invalidates the long.`);
  } else if (side === "SELL") {
    evidence.push(`Closed M15 ${input.setup} at ${entry}. Stop ${stop}. Target ${target}.`);
    evidence.push("Structure matches reference sells: failed high, rally rejection, or a close through support, target at the next marked low.");
    invalidation.push(`A later M15 close beyond the stop (${stop}) invalidates the short.`);
  } else {
    evidence.push("No trade. At least one required rule failed or a price was missing.");
    invalidation.push("There is no working order to invalidate.");
  }

  if (!c.closed || !hasOhlc) {
    guidance.push("Upload the M15 chart after the candle has closed, or enter that candle’s OHLC. Do not use M5 or M1 as the trigger.");
  } else if (side === "NO TRADE" && rr !== null && !rrPass) {
    guidance.push("Wait for price to offer a farther target or a tighter invalidation so reward is at least 3× risk. Do not tighten the rule.");
  } else if (side === "NO TRADE") {
    guidance.push("Wait for a closed M15 candle that reclaims support (buy) or rejects resistance / breaks support (sell), with both levels marked.");
  } else {
    guidance.push("Setup is valid on this closed M15. The next upload should be the following M15 if you want the outcome checked against a new candle.");
  }
  guidance.push("This desk does not watch a live feed. Nothing updates until you upload another screenshot or edit the levels.");
  if (input.biases.D1 === "unknown" && input.biases.H4 === "unknown") {
    guidance.push("Daily or H4 is still missing. Upload one so higher-timeframe direction is not unknown.");
  }

  return {
    side,
    entry,
    stop,
    target,
    rr,
    score,
    scoreLabel: `${score}/100 – Technical setup alignment. Not a win probability.`,
    hits,
    evidence,
    invalidation,
    missing,
    guidance,
    htfDirection: htf,
  };
}
