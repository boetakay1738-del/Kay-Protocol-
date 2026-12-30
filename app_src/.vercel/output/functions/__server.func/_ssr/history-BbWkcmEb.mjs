import { s as __toESM } from "../_runtime.mjs";
import { Kt as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as useKay, n as Shell, t as Panel } from "./store-CcQ7sz9_.mjs";
import { t as getShot } from "./idb-C6jAif4V.mjs";
import { t as useHydrated } from "./use-hydrated-D6SV3-PP.mjs";
// node_modules/.nitro/vite/services/ssr/assets/history-BbWkcmEb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var OUTCOMES = [
	{
		id: "executed-win",
		label: "Executed win"
	},
	{
		id: "executed-loss",
		label: "Executed loss"
	},
	{
		id: "executed-be",
		label: "Executed break-even"
	},
	{
		id: "ignored",
		label: "Ignored"
	},
	{
		id: "missed",
		label: "Missed opportunity"
	},
	{
		id: "not-executed",
		label: "Not executed"
	},
	{
		id: "invalidated",
		label: "Invalidated"
	}
];
function History() {
	const ready = useHydrated();
	const analyses = useKay((s) => s.analyses);
	const setOutcome = useKay((s) => s.setOutcome);
	const scan = useKay((s) => s.scanProposals);
	const [open, setOpen] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [preview, setPreview] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.2em] text-crimson",
					children: "JOURNAL"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-3xl",
					children: "Recorded assessments"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Executed results feed statistics. Ignored, missed and not-executed never count as trades. Edits keep an audit trail."
				})
			]
		}),
		!ready || analyses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
			title: "Empty",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Nothing stored yet."
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-3",
			children: analyses.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-lg border border-line bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "flex w-full flex-wrap items-center justify-between gap-2 text-left",
					onClick: () => setOpen(open === a.id ? null : a.id),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono",
							children: a.input.instrument
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-crimson",
							children: a.decision.side
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: a.strategyVersion
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: a.outcome ?? "no outcome"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: new Date(a.createdAt).toLocaleString()
						})
					]
				}), open === a.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 space-y-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Entry ",
							a.decision.entry ?? "—",
							" · Stop ",
							a.decision.stop ?? "—",
							" · Target ",
							a.decision.target ?? "—",
							" · R ",
							a.decision.rr?.toFixed(2) ?? "—"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted",
							children: a.decision.scoreLabel
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Frames: ",
							a.presentTimeframes.join(", ") || "none",
							" · Sources: ",
							Object.entries(a.fieldSources).map(([k, v]) => `${k}=${v}`).join(", ")
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: a.shots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rounded-md border border-line px-2 py-1 text-xs",
								onClick: () => {
									getShot(s.id).then((url) => setPreview(url));
								},
								children: ["View ", s.timeframe]
							}, s.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Outcome note", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: note,
							onChange: (e) => setNote(e.target.value)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: OUTCOMES.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rounded-md bg-surface-2 px-2 py-1 text-xs",
								onClick: () => {
									setOutcome(a.id, o.id, note);
									scan();
								},
								children: o.label
							}, o.id))
						}),
						a.outcomeHistory.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "text-xs text-muted",
							children: a.outcomeHistory.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								h.at,
								": ",
								h.outcome,
								" ",
								h.note
							] }, i))
						}) : null
					]
				}) : null]
			}, a.id))
		}),
		preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "fixed inset-0 z-30 bg-bg/80 p-6",
			onClick: () => setPreview(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: preview,
				alt: "Stored screenshot",
				className: "mx-auto max-h-full max-w-full object-contain"
			})
		}) : null
	] });
}
export { History as component };
