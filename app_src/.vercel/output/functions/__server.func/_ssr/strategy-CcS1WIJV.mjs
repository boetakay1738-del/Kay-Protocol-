import { c as useKay, i as activeStrategy, n as Shell, s as sliceBy, t as Panel } from "./store-CcQ7sz9_.mjs";
import { t as useHydrated } from "./use-hydrated-D6SV3-PP.mjs";
import { x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/strategy-CcS1WIJV.js
var import_jsx_runtime = require_jsx_runtime();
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-[0.2em] text-crimson",
				children: "STRATEGY"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl",
				children: "Baseline and versions"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: `Live · ${active.version} ${active.name}`,
			aside: `min R ${active.minRR}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: active.note
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-3 list-disc pl-4 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Entries only from a closed M15 candle. M5 and M1 never trigger." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Buy: dip reclaim or descending trendline break, bullish close, stop beyond the swing low, target at marked resistance." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Sell: failed high, rally reject, breakdown, or ascending trendline break, bearish close, stop beyond the swing high, target at marked support." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Reward must be at least 3× risk. The floor is not reduced to force a signal." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						"H4 block is ",
						active.blockAgainstH4 ? "on" : "off",
						". Baseline leaves it off because the reference sheets did not state that filter."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "No indicator is required. None were visible on the reference trades." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Uncertain and therefore not rules: fixed pip buffer, session ban, candle-pattern names beyond color and level interaction." })
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 grid gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				title: "Versions",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2 text-sm",
					children: versions.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-2 border-b border-line py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							v.version,
							" · ",
							v.name,
							" · ",
							v.status
						] }), v.status !== "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-md border border-line px-2 py-1 text-xs",
							onClick: () => activate(v.id),
							children: "Restore"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-crimson",
							children: "Live"
						})]
					}, v.id))
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				title: "Proposals",
				aside: "Never auto-applied",
				children: proposals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "None. A proposal needs at least 12 executed trades and a measured H4 split. Until then the baseline stands. That is not a hidden win rate."
				}) : proposals.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "mb-3 border-b border-line pb-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display",
							children: p.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted",
							children: p.reason
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs",
							children: [
								"Status ",
								p.status,
								" · sample ",
								p.sampleSize
							]
						}),
						p.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rounded-md bg-crimson px-3 py-1 text-bone",
								onClick: () => approve(p.id),
								children: "Approve"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rounded-md border border-line px-3 py-1",
								onClick: () => reject(p.id),
								children: "Reject"
							})]
						}) : null
					]
				}, p.id))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 grid gap-4 lg:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slice, {
					title: "By instrument",
					rows: byInstrument
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slice, {
					title: "By setup",
					rows: bySetup
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slice, {
					title: "By session",
					rows: bySession
				})
			]
		})
	] });
}
function Slice({ title, rows }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
		title,
		children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "No rows."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2 text-sm",
			children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono",
				children: r.key
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-muted",
				children: [
					" · executed ",
					r.perf.executed,
					" · win ",
					r.perf.winRate === null ? "—" : `${(r.perf.winRate * 100).toFixed(0)}%`
				]
			})] }, r.key))
		})
	});
}
export { StrategyPage as component };
