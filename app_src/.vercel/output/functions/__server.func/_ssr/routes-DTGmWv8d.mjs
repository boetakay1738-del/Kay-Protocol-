import { x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as useKay, i as activeStrategy, n as Shell, o as performance, t as Panel } from "./store-CcQ7sz9_.mjs";
import { t as useHydrated } from "./use-hydrated-D6SV3-PP.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-DTGmWv8d.js
var import_jsx_runtime = require_jsx_runtime();
function pct(n) {
	return n === null ? "—" : `${(n * 100).toFixed(1)}%`;
}
function num(n, d = 2) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		!seen && ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mb-6 overflow-hidden rounded-lg border border-line bg-surface",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/kay-brand.jpg",
				alt: "Kay Protocol mark",
				className: "h-52 w-full object-cover object-center"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xs tracking-[0.28em] text-crimson",
						children: "KAY PROTOCOL"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl",
						children: "Screenshot desk. Explicit rules. No model."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-2xl text-muted",
						children: "The first assessment does not need a journal. Upload the charts you have, confirm any price the reader could not lock, and the baseline strategy — taken from your reference trades — will return BUY, SELL, or NO TRADE. Initial strategy active. Performance data starts at zero."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rounded-md bg-crimson px-4 py-2 text-bone",
						onClick: dismiss,
						children: "Open the desk"
					})
				]
			})]
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-[0.2em] text-crimson",
				children: "DESK"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl",
				children: "Market assessments"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/analyze",
				className: "rounded-md bg-crimson px-4 py-2 text-sm text-bone",
				children: "New analysis"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 rounded-lg border border-line bg-surface-2 px-4 py-3 text-sm",
			children: [
				"Strategy ",
				strategy.version,
				" · ",
				strategy.name,
				". Minimum reward ",
				strategy.minRR,
				"× risk. Account risk used for sizing display: ",
				riskPct,
				"% → a 1:3 winner is +",
				(riskPct * 3).toFixed(2),
				"%, a 1:4 winner is +",
				(riskPct * 4).toFixed(2),
				"%.",
				perf.sample < 30 ? " Win rate below is not a probability. Sample is the executed count only." : ""
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Analyses",
					value: String(perf.analyses)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "BUY / SELL / Flat",
					value: `${perf.buys} / ${perf.sells} / ${perf.noTrades}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Executed",
					value: String(perf.executed),
					hint: "Ignored and missed are not trades"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "W / L / BE",
					value: `${perf.wins} / ${perf.losses} / ${perf.be}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Win rate",
					value: pct(perf.winRate),
					hint: `n=${perf.sample}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Avg planned R",
					value: num(perf.avgRR)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Expectancy (R)",
					value: num(perf.expectancyR)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Profit factor",
					value: num(perf.profitFactor)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Max drawdown (R)",
					value: num(perf.maxDrawdownR)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Ignored",
					value: String(perf.ignored)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Missed",
					value: String(perf.missed)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "Proposals",
					value: String(pending)
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				title: "Latest",
				aside: ready ? void 0 : "Loading saved desk…",
				children: (ready ? analyses : []).slice(0, 5).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "No analyses yet. The first one does not require history."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-line text-sm",
					children: analyses.slice(0, 5).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono",
								children: a.input.instrument
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: a.decision.side === "NO TRADE" ? "text-muted" : "text-crimson",
								children: a.decision.side
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted",
								children: a.decision.scoreLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted",
								children: new Date(a.createdAt).toLocaleString()
							})
						]
					}, a.id))
				})
			})
		})
	] });
}
function Stat({ label, value, hint }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-line bg-surface p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-2xl",
				children: value
			}),
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: hint
			}) : null
		]
	});
}
export { Home as component };
