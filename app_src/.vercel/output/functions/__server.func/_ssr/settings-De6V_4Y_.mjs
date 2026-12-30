import { s as __toESM } from "../_runtime.mjs";
import { Kt as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as useKay, n as Shell, t as Panel } from "./store-CcQ7sz9_.mjs";
// node_modules/.nitro/vite/services/ssr/assets/settings-De6V_4Y_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Settings() {
	const riskPct = useKay((s) => s.riskPct);
	const accountSize = useKay((s) => s.accountSize);
	const setRisk = useKay((s) => s.setRisk);
	const exportJson = useKay((s) => s.exportJson);
	const resetAll = useKay((s) => s.resetAll);
	const [risk, setR] = (0, import_react.useState)(String(riskPct));
	const [acct, setA] = (0, import_react.useState)(String(accountSize));
	const [msg, setMsg] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs tracking-[0.2em] text-crimson",
			children: "SETTINGS"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl",
			children: "Risk display and backup"
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Account math",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: "Used only to show cash at risk. Default risk is 0.5%. A valid 1:3 trade then targets 1.5%. A 1:4 trade targets 2%. The strategy never drops below 1:3 to manufacture that 2%."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Risk percent", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: risk,
						onChange: (e) => setR(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Account size", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: acct,
						onChange: (e) => setA(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rounded-md bg-crimson py-2 text-bone",
						onClick: () => {
							const r = Number(risk);
							const a = Number(acct);
							if (!Number.isFinite(r) || r <= 0 || r > 5 || !Number.isFinite(a) || a <= 0) {
								setMsg("Risk must be between 0 and 5 percent, and account size must be positive.");
								return;
							}
							setRisk(r, a);
							setMsg("Saved on this device.");
						},
						children: "Save"
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: msg
					}) : null
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			title: "Data",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: "Records live in this browser. Screenshots sit in local IndexedDB. Export omits image pixels. There is no news feed and no live price connection."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rounded-md border border-line px-3 py-2",
					onClick: () => {
						const blob = new Blob([exportJson()], { type: "application/json" });
						const url = URL.createObjectURL(blob);
						const a = document.createElement("a");
						a.href = url;
						a.download = "kay-protocol-backup.json";
						a.click();
						URL.revokeObjectURL(url);
					},
					children: "Export JSON"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rounded-md border border-down px-3 py-2 text-down",
					onClick: () => {
						if (window.confirm("Clear analyses, proposals and restore baseline? Screenshot files may remain in IndexedDB.")) {
							resetAll();
							setMsg("Desk reset. Baseline is live again.");
						}
					},
					children: "Reset desk"
				})]
			})]
		})]
	})] });
}
export { Settings as component };
