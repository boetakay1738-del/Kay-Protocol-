import { f as useRouterState, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/store-CcQ7sz9_.js
var import_jsx_runtime = require_jsx_runtime();
var LINKS = [
	{
		to: "/",
		label: "Desk"
	},
	{
		to: "/analyze",
		label: "Analyze"
	},
	{
		to: "/history",
		label: "Journal"
	},
	{
		to: "/strategy",
		label: "Strategy"
	},
	{
		to: "/settings",
		label: "Settings"
	}
];
function Shell({ children }) {
	const path = useRouterState({ select: (s) => s.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-bg text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/kay-brand.jpg",
						alt: "",
						className: "h-10 w-10 rounded-md object-cover"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "leading-tight",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-display text-sm tracking-[0.22em] text-fg",
							children: "KAY PROTOCOL"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted",
							children: "Rule desk · no live feed"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex gap-1 overflow-x-auto",
					children: LINKS.map((l) => {
						const on = path === l.to;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: l.to,
							className: `rounded-md px-3 py-2 text-sm ${on ? "bg-crimson text-bone" : "text-muted hover:bg-surface hover:text-fg"}`,
							children: l.label
						}, l.to);
					})
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "mx-auto max-w-6xl px-4 py-6",
			children
		})]
	});
}
function Panel({ title, children, aside }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-lg border border-line bg-surface p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mb-3 flex items-baseline justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-lg tracking-wide",
				children: title
			}), aside ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: aside
			}) : null]
		}), children]
	});
}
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
var BASELINE = {
	id: "baseline-v1",
	version: "1.0",
	name: "Kay Baseline",
	minRR: 3,
	blockAgainstH4: false,
	note: "Level interaction on a closed M15 candle. Minimum reward 3× risk. No indicators.",
	parentId: null,
	createdAt: "2026-01-01T00:00:00.000Z",
	status: "baseline"
};
var TF_WEIGHT = [
	"D1",
	"H4",
	"H1"
];
function htfDirection(biases) {
	const votes = TF_WEIGHT.map((tf) => biases[tf]).filter((b) => b === "bullish" || b === "bearish");
	if (votes.length === 0) return "unknown";
	const bulls = votes.filter((b) => b === "bullish").length;
	const bears = votes.filter((b) => b === "bearish").length;
	if (bulls > bears) return "bullish";
	if (bears > bulls) return "bearish";
	return "neutral";
}
function num(n) {
	return typeof n === "number" && Number.isFinite(n);
}
function evaluate(input, config) {
	const hits = [];
	const evidence = [];
	const invalidation = [];
	const missing = [];
	const guidance = [];
	const htf = htfDirection(input.biases);
	const minRR = Math.max(3, config.minRR);
	const c = input.m15;
	const hasOhlc = num(c.open) && num(c.high) && num(c.low) && num(c.close);
	if (!input.instrument.trim()) missing.push("Instrument is not set.");
	if (!c.closed) missing.push("M15 candle is not marked closed. Entries are not allowed on a forming candle.");
	if (!hasOhlc) missing.push("M15 open, high, low and close are required. They were not extracted and were not entered.");
	const bullishCandle = hasOhlc && c.close > c.open;
	const bearishCandle = hasOhlc && c.close < c.open;
	const buyKinds = /* @__PURE__ */ new Set(["dip-reclaim", "trendline-break-up"]);
	const sellKinds = /* @__PURE__ */ new Set([
		"failed-high",
		"breakdown",
		"rally-reject",
		"trendline-break-down"
	]);
	let sideIntent = null;
	if (buyKinds.has(input.setup)) sideIntent = "BUY";
	else if (sellKinds.has(input.setup)) sideIntent = "SELL";
	hits.push({
		id: "m15-closed",
		pass: c.closed && hasOhlc,
		detail: c.closed && hasOhlc ? "Closed M15 candle with OHLC is present. This is the only timeframe that can trigger an entry." : "No valid closed M15 candle. M5 and M1 cannot trigger an entry."
	});
	hits.push({
		id: "setup-named",
		pass: input.setup !== "none" && sideIntent !== null,
		detail: input.setup === "none" ? "No setup type selected. Reference trades were dip reclaims, failed highs, breakdowns or trendline breaks — not unspecified candles." : `Setup “${input.setup}” maps to ${sideIntent}.`
	});
	if (sideIntent === "BUY" && !bullishCandle && hasOhlc) hits.push({
		id: "candle-color",
		pass: false,
		detail: "Buy setups in the reference set closed back up. This M15 candle did not close above its open."
	});
	else if (sideIntent === "SELL" && !bearishCandle && hasOhlc) hits.push({
		id: "candle-color",
		pass: false,
		detail: "Sell setups in the reference set closed back down. This M15 candle did not close below its open."
	});
	else if (sideIntent) hits.push({
		id: "candle-color",
		pass: hasOhlc,
		detail: hasOhlc ? "M15 candle color agrees with the setup direction." : "Candle color cannot be checked."
	});
	let entry = hasOhlc ? c.close : null;
	let stop = null;
	let target = null;
	const buffer = Number.isFinite(input.slBuffer) && input.slBuffer > 0 ? input.slBuffer : 0;
	if (sideIntent === "BUY" && hasOhlc) {
		const floor = num(input.swingLow) ? input.swingLow : num(input.support) ? input.support : null;
		if (floor === null) missing.push("Buy needs a swing low or support to place the stop. Neither was readable or entered.");
		else {
			stop = floor - buffer;
			const touched = c.low <= (num(input.support) ? input.support : floor) * 1.0015 || input.setup === "trendline-break-up";
			hits.push({
				id: "level",
				pass: touched || input.setup === "trendline-break-up",
				detail: touched ? "M15 traded into the marked support / swing low, or a descending trendline break was declared." : "M15 low did not reach the marked support. Reference buys interacted with a level."
			});
		}
		if (!num(input.resistance)) missing.push("Nearest resistance above price is missing, so take-profit cannot be placed without inventing a price.");
		else if (entry !== null) {
			target = input.resistance;
			if (target <= entry) {
				hits.push({
					id: "target-side",
					pass: false,
					detail: "Marked resistance is not above the M15 close. Take-profit would be inside or behind entry."
				});
				target = null;
			}
		}
	}
	if (sideIntent === "SELL" && hasOhlc) {
		const cap = num(input.swingHigh) ? input.swingHigh : num(input.resistance) ? input.resistance : null;
		if (input.setup === "breakdown") {
			if (!num(input.support)) missing.push("Breakdown sell needs the broken support as structure. It was not provided.");
			else stop = (num(input.swingHigh) ? input.swingHigh : c.high) + buffer;
		} else if (cap === null) missing.push("Sell needs a swing high or resistance to place the stop.");
		else stop = cap + buffer;
		if (stop !== null && entry !== null && stop <= entry) {
			hits.push({
				id: "stop-side",
				pass: false,
				detail: "Stop is not above the M15 close. Sell geometry is invalid."
			});
			stop = null;
		}
		if (input.setup === "breakdown") {
			if (num(input.swingLow) && entry !== null && input.swingLow < entry) target = input.swingLow;
			else missing.push("Next support below the breakdown is required as take-profit. Enter it as the swing low. It will not be guessed.");
		} else if (!num(input.support)) missing.push("Nearest support below price is missing, so take-profit cannot be placed.");
		else if (entry !== null) {
			target = input.support;
			if (target >= entry) {
				hits.push({
					id: "target-side",
					pass: false,
					detail: "Marked support is not below the M15 close."
				});
				target = null;
			}
		}
		if (input.setup !== "breakdown") {
			const ref = num(input.resistance) ? input.resistance : num(input.swingHigh) ? input.swingHigh : null;
			const touched = ref !== null && c.high >= ref * .9985;
			hits.push({
				id: "level",
				pass: touched || input.setup === "trendline-break-down",
				detail: touched ? "M15 traded into the marked resistance / swing high." : input.setup === "trendline-break-down" ? "Ascending trendline break was declared." : "M15 high did not reach the marked resistance."
			});
		}
		if (input.setup === "breakdown" && hasOhlc && num(input.support)) hits.push({
			id: "level",
			pass: c.close < input.support,
			detail: c.close < input.support ? "M15 closed through the marked support (breakdown)." : "M15 did not close below the marked support."
		});
	}
	let rr = null;
	if (entry !== null && stop !== null && target !== null && entry !== stop) {
		const risk = Math.abs(entry - stop);
		const reward = Math.abs(target - entry);
		rr = risk > 0 ? reward / risk : null;
	}
	const rrPass = rr !== null && rr + 1e-9 >= minRR;
	hits.push({
		id: "rr",
		pass: rrPass,
		detail: rr === null ? `Risk-to-reward cannot be calculated. Minimum is 1:${minRR}. Missing geometry is not filled in.` : rrPass ? `Reward is ${rr.toFixed(2)}× risk, which clears 1:${minRR}.` : `Reward is only ${rr.toFixed(2)}× risk. Below 1:${minRR}, so the setup is rejected. The minimum is never lowered.`
	});
	if (config.blockAgainstH4 && sideIntent) {
		const against = sideIntent === "BUY" && input.biases.H4 === "bearish" || sideIntent === "SELL" && input.biases.H4 === "bullish";
		hits.push({
			id: "h4-filter",
			pass: !against,
			detail: against ? `Active strategy version blocks ${sideIntent} against the H4 bias (${input.biases.H4}).` : "H4 filter is on and this direction is not against H4."
		});
	} else if (sideIntent && htf !== "unknown" && htf !== "neutral") {
		const aligned = sideIntent === "BUY" && htf === "bullish" || sideIntent === "SELL" && htf === "bearish";
		hits.push({
			id: "htf-context",
			pass: aligned,
			detail: aligned ? `Higher-timeframe vote is ${htf}, aligned with ${sideIntent}. This raises the technical score but is not, by itself, an entry.` : `Higher-timeframe vote is ${htf}, against ${sideIntent}. Baseline still allows the level trade. Score is reduced. A stricter H4 block is only applied after you approve that version.`
		});
	} else {
		hits.push({
			id: "htf-context",
			pass: false,
			detail: "Daily / H4 / H1 bias was not provided, so higher-timeframe direction is unknown. This does not block an otherwise complete M15 level trade."
		});
		guidance.push("Higher-timeframe direction is unknown. Upload Daily, H4 or H1, or set the bias, when you have it.");
	}
	if (input.m5Agrees === false && sideIntent) hits.push({
		id: "m5",
		pass: false,
		detail: "M5 disagrees. It cannot cancel a valid M15 entry by itself, but it lowers the score."
	});
	else if (input.m5Agrees === true && sideIntent) hits.push({
		id: "m5",
		pass: true,
		detail: "M5 agrees. Confirmation only — it cannot create an entry."
	});
	if (input.m1Agrees === false && sideIntent) hits.push({
		id: "m1",
		pass: false,
		detail: "M1 disagrees. Confirmation only."
	});
	else if (input.m1Agrees === true && sideIntent) hits.push({
		id: "m1",
		pass: true,
		detail: "M1 agrees. Confirmation only — it cannot create an entry."
	});
	const hardFail = hits.some((h) => [
		"m15-closed",
		"setup-named",
		"candle-color",
		"level",
		"rr",
		"target-side",
		"stop-side",
		"h4-filter"
	].includes(h.id) && !h.pass);
	let side = "NO TRADE";
	if (sideIntent && !hardFail && missing.length === 0 && rrPass && entry !== null && stop !== null && target !== null) side = sideIntent;
	let score = 0;
	const add = (hitId, points) => {
		if (hits.find((h) => h.id === hitId)?.pass) score += points;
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
	if (!c.closed || !hasOhlc) guidance.push("Upload the M15 chart after the candle has closed, or enter that candle’s OHLC. Do not use M5 or M1 as the trigger.");
	else if (side === "NO TRADE" && rr !== null && !rrPass) guidance.push("Wait for price to offer a farther target or a tighter invalidation so reward is at least 3× risk. Do not tighten the rule.");
	else if (side === "NO TRADE") guidance.push("Wait for a closed M15 candle that reclaims support (buy) or rejects resistance / breaks support (sell), with both levels marked.");
	else guidance.push("Setup is valid on this closed M15. The next upload should be the following M15 if you want the outcome checked against a new candle.");
	guidance.push("This desk does not watch a live feed. Nothing updates until you upload another screenshot or edit the levels.");
	if (input.biases.D1 === "unknown" && input.biases.H4 === "unknown") guidance.push("Daily or H4 is still missing. Upload one so higher-timeframe direction is not unknown.");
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
		htfDirection: htf
	};
}
function isExecuted(o) {
	return o === "executed-win" || o === "executed-loss" || o === "executed-be";
}
function rrOf(a) {
	const r = a.decision.rr;
	return r !== null && Number.isFinite(r) ? r : null;
}
function performance(rows) {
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
	const avgRR = planned.length ? planned.reduce((s, r) => s + (r.decision.rr ?? 0), 0) / planned.length : null;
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
		profitFactor: lossR === 0 ? winR > 0 ? 1e400 : null : winR / lossR,
		maxDrawdownR: executed.length ? maxDd : null,
		sample: executed.length
	};
}
function sliceBy(rows, key) {
	const map = /* @__PURE__ */ new Map();
	for (const r of rows) {
		const k = key(r);
		map.set(k, [...map.get(k) ?? [], r]);
	}
	return [...map.entries()].map(([k, list]) => ({
		key: k,
		perf: performance(list)
	}));
}
/** Propose a stricter H4 block only when measured executed trades support it. Never auto-applies. */
function maybePropose(rows, versions, existing) {
	if (existing.some((p) => p.status === "pending")) return null;
	if (versions.some((v) => v.status === "active" && v.blockAgainstH4)) return null;
	const executed = rows.filter((r) => isExecuted(r.outcome));
	if (executed.length < 12) return null;
	const against = executed.filter((r) => {
		const side = r.decision.side;
		const h4 = r.input.biases.H4;
		return side === "BUY" && h4 === "bearish" || side === "SELL" && h4 === "bullish";
	});
	const withTrend = executed.filter((r) => !against.includes(r));
	if (against.length < 5 || withTrend.length < 5) return null;
	const a = performance(against);
	const w = performance(withTrend);
	if (a.winRate === null || w.winRate === null) return null;
	if (w.winRate - a.winRate < .15) return null;
	return {
		id: `prop-${Date.now()}`,
		createdAt: (/* @__PURE__ */ new Date()).toISOString(),
		title: "Block entries against H4 bias",
		reason: `Executed trades against H4 won ${(a.winRate * 100).toFixed(0)}% (n=${against.length}). Trades with H4 won ${(w.winRate * 100).toFixed(0)}% (n=${withTrend.length}). Difference is at least 15 points. This does not change the live rules until you approve it. Baseline 1.0 stays restorable.`,
		sampleSize: against.length + withTrend.length,
		patch: { blockAgainstH4: true },
		status: "pending"
	};
}
function accountProjection(riskPct, rr) {
	if (rr === null) return null;
	return {
		riskPct,
		winPct: riskPct * rr
	};
}
var initialVersions = [{
	...BASELINE,
	status: "active"
}];
var useKay = create()(persist((set, get) => ({
	seenWelcome: false,
	riskPct: .5,
	accountSize: 1e4,
	analyses: [],
	versions: initialVersions,
	proposals: [],
	dismissWelcome: () => set({ seenWelcome: true }),
	setRisk: (riskPct, accountSize) => set({
		riskPct,
		accountSize
	}),
	addAnalysis: (row) => set({ analyses: [row, ...get().analyses] }),
	setOutcome: (id, outcome, note) => set({ analyses: get().analyses.map((a) => a.id === id ? {
		...a,
		outcome,
		outcomeNote: note,
		outcomeHistory: [...a.outcomeHistory, {
			at: (/* @__PURE__ */ new Date()).toISOString(),
			outcome,
			note
		}]
	} : a) }),
	approveProposal: (id) => {
		const prop = get().proposals.find((p) => p.id === id);
		if (!prop || prop.status !== "pending") return;
		const active = get().versions.find((v) => v.status === "active") ?? BASELINE;
		const nextNum = get().versions.length;
		const next = {
			...active,
			...prop.patch,
			id: `v-${nextNum + 1}-${Date.now()}`,
			version: `1.${nextNum}`,
			name: prop.title,
			note: prop.reason,
			parentId: active.id,
			createdAt: (/* @__PURE__ */ new Date()).toISOString(),
			status: "active",
			minRR: Math.max(3, active.minRR)
		};
		set({
			proposals: get().proposals.map((p) => p.id === id ? {
				...p,
				status: "approved"
			} : p),
			versions: get().versions.map((v) => v.status === "active" ? {
				...v,
				status: "archived"
			} : v).concat(next)
		});
	},
	rejectProposal: (id) => set({ proposals: get().proposals.map((p) => p.id === id ? {
		...p,
		status: "rejected"
	} : p) }),
	activateVersion: (id) => set({ versions: get().versions.map((v) => {
		if (v.id === id) return {
			...v,
			status: "active"
		};
		if (v.status === "active") return {
			...v,
			status: v.id === "baseline-v1" ? "baseline" : "archived"
		};
		return v;
	}) }),
	scanProposals: () => {
		const prop = maybePropose(get().analyses, get().versions, get().proposals);
		if (prop) set({ proposals: [prop, ...get().proposals] });
	},
	exportJson: () => JSON.stringify({
		exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
		riskPct: get().riskPct,
		accountSize: get().accountSize,
		analyses: get().analyses,
		versions: get().versions,
		proposals: get().proposals,
		note: "Screenshot pixels stay in this browser’s IndexedDB and are not included."
	}, null, 2),
	resetAll: () => set({
		analyses: [],
		proposals: [],
		versions: [{
			...BASELINE,
			status: "active"
		}],
		seenWelcome: true
	})
}), { name: "kay-protocol-v1" }));
function activeStrategy(versions) {
	return versions.find((v) => v.status === "active") ?? {
		...BASELINE,
		status: "active"
	};
}
export { evaluate as a, useKay as c, activeStrategy as i, Shell as n, performance as o, accountProjection as r, sliceBy as s, Panel as t };
