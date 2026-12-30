import { s as __toESM } from "../_runtime.mjs";
import { Kt as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as evaluate, c as useKay, i as activeStrategy, n as Shell, r as accountProjection, t as Panel } from "./store-CcQ7sz9_.mjs";
import { n as putShot } from "./idb-C6jAif4V.mjs";
// node_modules/.nitro/vite/services/ssr/assets/analyze-CrrVRQUf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function inspectImageData(img) {
	const notes = [];
	const width = img.naturalWidth;
	const height = img.naturalHeight;
	if (width < 480 || height < 480) notes.push("Image is small. Price labels and candles will be hard to separate.");
	const canvas = document.createElement("canvas");
	const scale = Math.min(1, 240 / Math.max(width, height));
	canvas.width = Math.max(1, Math.round(width * scale));
	canvas.height = Math.max(1, Math.round(height * scale));
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) return {
		width,
		height,
		notes: ["Could not read pixels."],
		chartLikely: false
	};
	ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
	const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
	let light = 0;
	let dark = 0;
	let red = 0;
	let green = 0;
	const n = canvas.width * canvas.height;
	for (let i = 0; i < data.length; i += 4) {
		const r = data[i] ?? 0;
		const g = data[i + 1] ?? 0;
		const b = data[i + 2] ?? 0;
		const lum = .2126 * r + .7152 * g + .0722 * b;
		if (lum > 210) light++;
		if (lum < 40) dark++;
		if (r > g + 25 && r > b + 25 && r > 80) red++;
		if (g > r + 15 && g > b && g > 70) green++;
	}
	const lightRatio = light / n;
	const darkRatio = dark / n;
	if (lightRatio < .15 && darkRatio < .15) notes.push("Contrast is flat. The chart area is hard to isolate.");
	if (red / n < .002 && green / n < .002) notes.push("Almost no red or green candle pixels detected.");
	const chartLikely = (lightRatio > .25 || darkRatio > .2) && (red / n > .002 || green / n > .002);
	if (!chartLikely) notes.push("This does not look like a readable candlestick chart. A trade will not be inferred from it.");
	else notes.push("Chart-like region detected (light or dark field with candle-colored pixels). Individual OHLC values were not measured.");
	return {
		width,
		height,
		notes,
		chartLikely
	};
}
async function runOcr(dataUrl) {
	try {
		const { createWorker } = await import("../_libs/tesseract.js.mjs").then((m) => /* @__PURE__ */ __toESM(m.default));
		const worker = await createWorker("eng", 1, { workerPath: void 0 });
		const result = await worker.recognize(dataUrl);
		const text = (result.data.text ?? "").replace(/\s+/g, " ").trim();
		const confidence = typeof result.data.confidence === "number" ? result.data.confidence : null;
		await worker.terminate();
		if (!text) return {
			text: "",
			confidence,
			error: "OCR returned no text. Labels were not readable."
		};
		if (confidence !== null && confidence < 45) return {
			text,
			confidence,
			error: `OCR confidence ${confidence.toFixed(0)} is too low to trust. Text is shown for review only and is not used as a price.`
		};
		return {
			text,
			confidence,
			error: null
		};
	} catch (err) {
		return {
			text: "",
			confidence: null,
			error: err instanceof Error ? `OCR failed: ${err.message}` : "OCR failed."
		};
	}
}
function shotFromFile(tf, fileName, inspect) {
	return {
		id: crypto.randomUUID(),
		timeframe: tf,
		fileName,
		width: inspect.width,
		height: inspect.height,
		qualityNotes: inspect.notes
	};
}
var TIMEFRAMES = [
	"D1",
	"H4",
	"H1",
	"M30",
	"M15",
	"M5",
	"M1"
];
var EMPTY_CANDLE = {
	open: null,
	high: null,
	low: null,
	close: null,
	closed: false
};
function blankBiases() {
	return {
		D1: "unknown",
		H4: "unknown",
		H1: "unknown",
		M30: "unknown",
		M15: "unknown",
		M5: "unknown",
		M1: "unknown"
	};
}
function Analyze() {
	const versions = useKay((s) => s.versions);
	const riskPct = useKay((s) => s.riskPct);
	const accountSize = useKay((s) => s.accountSize);
	const add = useKay((s) => s.addAnalysis);
	const strategy = activeStrategy(versions);
	const [instrument, setInstrument] = (0, import_react.useState)("NAS100");
	const [custom, setCustom] = (0, import_react.useState)("");
	const [session, setSession] = (0, import_react.useState)("London");
	const [biases, setBiases] = (0, import_react.useState)(blankBiases);
	const [m15, setM15] = (0, import_react.useState)(EMPTY_CANDLE);
	const [support, setSupport] = (0, import_react.useState)("");
	const [resistance, setResistance] = (0, import_react.useState)("");
	const [swingLow, setSwingLow] = (0, import_react.useState)("");
	const [swingHigh, setSwingHigh] = (0, import_react.useState)("");
	const [slBuffer, setSlBuffer] = (0, import_react.useState)("0");
	const [setup, setSetup] = (0, import_react.useState)("none");
	const [m5, setM5] = (0, import_react.useState)("unknown");
	const [m1, setM1] = (0, import_react.useState)("unknown");
	const [notes, setNotes] = (0, import_react.useState)("");
	const [shots, setShots] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [savedId, setSavedId] = (0, import_react.useState)(null);
	const [sources, setSources] = (0, import_react.useState)({
		m15: "unavailable",
		support: "unavailable",
		resistance: "unavailable"
	});
	const input = (0, import_react.useMemo)(() => {
		return {
			instrument: instrument === "CUSTOM" ? custom.trim() || "CUSTOM" : instrument,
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
			notes
		};
	}, [
		instrument,
		custom,
		session,
		biases,
		m15,
		support,
		resistance,
		swingLow,
		swingHigh,
		setup,
		slBuffer,
		m5,
		m1,
		notes
	]);
	const decision = (0, import_react.useMemo)(() => evaluate(input, strategy), [input, strategy]);
	const proj = accountProjection(riskPct, decision.rr);
	const dollarRisk = proj ? accountSize * riskPct / 100 : null;
	async function onFile(tf, file) {
		setBusy(tf);
		setSavedId(null);
		try {
			const dataUrl = await readFile(file);
			const inspect = inspectImageData(await loadImg(dataUrl));
			const base = shotFromFile(tf, file.name, inspect);
			const ocr = await runOcr(dataUrl);
			const meta = {
				...base,
				ocrText: ocr.text,
				ocrConfidence: ocr.confidence,
				ocrError: ocr.error
			};
			await putShot(meta.id, dataUrl);
			setShots((prev) => [...prev.filter((s) => s.timeframe !== tf), meta]);
			const guessed = guessInstrument(ocr.text);
			if (guessed && instrument === "NAS100") setInstrument(guessed === "CUSTOM" ? "CUSTOM" : guessed);
		} finally {
			setBusy(null);
		}
	}
	function markManual(key) {
		setSources((s) => ({
			...s,
			[key]: "manual"
		}));
		setSavedId(null);
	}
	function save() {
		const id = crypto.randomUUID();
		add({
			id,
			createdAt: (/* @__PURE__ */ new Date()).toISOString(),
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
				m15: m15.close !== null ? "manual" : "unavailable"
			},
			outcome: null,
			outcomeNote: "",
			outcomeHistory: []
		});
		setSavedId(id);
	}
	const missingTf = TIMEFRAMES.filter((tf) => !shots.some((s) => s.timeframe === tf));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-[0.2em] text-crimson",
				children: "ANALYZE"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl",
				children: "Screenshot assessment"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 max-w-3xl text-sm text-muted",
				children: [
					"Prices are never invented. OCR may read labels; if confidence is low the text is shown and ignored by the rules. Candle values you type are marked manual. Strategy ",
					strategy.version,
					" enforces 1:",
					strategy.minRR,
					" and M15-only entries."
				]
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 lg:grid-cols-[1.1fr_0.9fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
					title: "Instrument",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Symbol", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: instrument,
								onChange: (e) => setInstrument(e.target.value),
								children: [
									"XAUUSD",
									"NAS100",
									"GBPUSD",
									"EURUSD",
									"US30",
									"CUSTOM"
								].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
							})] }),
							instrument === "CUSTOM" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Custom name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: custom,
								onChange: (e) => setCustom(e.target.value)
							})] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Session tag", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: session,
								onChange: (e) => setSession(e.target.value),
								children: [
									"Asia",
									"London",
									"New York",
									"Other"
								].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
							})] })
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: "Screenshots",
					aside: busy ? `Reading ${busy}…` : "One image per timeframe",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: TIMEFRAMES.map((tf) => {
							const shot = shots.find((s) => s.timeframe === tf);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "rounded-md border border-line bg-bg p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono text-fg",
										children: [tf, tf === "M15" ? " · entry" : ""]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/*",
										className: "mt-2 border-0 p-0",
										onChange: (e) => {
											const file = e.target.files?.[0];
											if (file) onFile(tf, file);
										}
									}),
									shot ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-1 block text-xs text-muted",
										children: [
											shot.width,
											"×",
											shot.height,
											". ",
											shot.qualityNotes[0],
											shot.ocrError ? ` ${shot.ocrError}` : shot.ocrText ? ` OCR: ${shot.ocrText.slice(0, 140)}` : ""
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block text-xs text-muted",
										children: "Not uploaded."
									})
								]
							}, tf);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-xs text-muted",
						children: [
							"Missing: ",
							missingTf.length ? missingTf.join(", ") : "none",
							". Partial sets are still assessed. Missing frames are listed, not assumed."
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: "Levels you confirm",
					aside: "Manual entry",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [
								[
									"open",
									"high",
									"low",
									"close"
								].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
									"M15 ",
									k,
									" · manual",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										inputMode: "decimal",
										value: m15[k] ?? "",
										onChange: (e) => {
											markManual("m15");
											setM15({
												...m15,
												[k]: parseNum(e.target.value)
											});
										}
									})
								] }, k)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex-row items-center gap-2 text-fg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "h-4 w-4",
										checked: m15.closed,
										onChange: (e) => setM15({
											...m15,
											closed: e.target.checked
										})
									}), "M15 candle has closed"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Setup", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: setup,
									onChange: (e) => setSetup(e.target.value),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "none",
											children: "None yet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "dip-reclaim",
											children: "Dip reclaim (buy)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "trendline-break-up",
											children: "Descending trendline break (buy)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "failed-high",
											children: "Failed high (sell)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "rally-reject",
											children: "Rally reject (sell)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "breakdown",
											children: "Breakdown (sell)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "trendline-break-down",
											children: "Ascending trendline break (sell)"
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Support · manual", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: support,
									onChange: (e) => {
										markManual("support");
										setSupport(e.target.value);
									}
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Resistance · manual", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: resistance,
									onChange: (e) => {
										markManual("resistance");
										setResistance(e.target.value);
									}
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Swing low", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: swingLow,
									onChange: (e) => setSwingLow(e.target.value)
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Swing high", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: swingHigh,
									onChange: (e) => setSwingHigh(e.target.value)
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Stop buffer (price units)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: slBuffer,
									onChange: (e) => setSlBuffer(e.target.value)
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["M5 agrees with M15?", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: m5,
									onChange: (e) => setM5(e.target.value),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "unknown",
											children: "Not provided"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "yes",
											children: "Yes"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "no",
											children: "No"
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["M1 agrees with M15?", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: m1,
									onChange: (e) => setM1(e.target.value),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "unknown",
											children: "Not provided"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "yes",
											children: "Yes"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "no",
											children: "No"
										})
									]
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 grid gap-3 sm:grid-cols-3",
							children: [
								"D1",
								"H4",
								"H1",
								"M30"
							].map((tf) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
								tf,
								" bias · manual if not read",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: biases[tf],
									onChange: (e) => setBiases({
										...biases,
										[tf]: e.target.value
									}),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "unknown",
											children: "Unknown"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "bullish",
											children: "Bullish"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "bearish",
											children: "Bearish"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "neutral",
											children: "Neutral"
										})
									]
								})
							] }, tf))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-3",
							children: ["Notes", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 2,
								value: notes,
								onChange: (e) => setNotes(e.target.value)
							})]
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: decision.side,
					aside: decision.scoreLabel,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "grid grid-cols-2 gap-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									k: "Instrument",
									v: input.instrument
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									k: "HTF direction",
									v: decision.htfDirection
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									k: "Entry",
									v: fmt(decision.entry)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									k: "Stop",
									v: fmt(decision.stop)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									k: "Target",
									v: fmt(decision.target)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									k: "R multiple",
									v: decision.rr === null ? "—" : decision.rr.toFixed(2)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									k: "Risk $",
									v: dollarRisk === null ? "—" : dollarRisk.toFixed(2)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									k: "If target hits",
									v: proj && dollarRisk !== null ? `+${(dollarRisk * (decision.rr ?? 0)).toFixed(2)} (${proj.winPct.toFixed(2)}%)` : "—"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xs text-muted",
							children: [
								"Sizing uses your settings risk of ",
								riskPct,
								"% of ",
								accountSize,
								". It does not change the 1:3 gate. At 0.5% risk, 1:3 pays 1.5% and 1:4 pays 2%."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-4 w-full rounded-md bg-crimson py-2 text-bone",
							onClick: save,
							children: "Record this analysis"
						}),
						savedId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-xs text-up",
							children: [
								"Saved ",
								savedId.slice(0, 8),
								". Journal keeps it."
							]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
					title: "Why",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2 text-sm",
						children: decision.hits.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "border-b border-line pb-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: h.pass ? "text-up" : "text-down",
									children: h.pass ? "Pass" : "Fail"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 font-mono text-xs text-muted",
									children: h.id
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.detail })
							]
						}, h.id))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: "Gaps and next shot",
					children: [
						decision.missing.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: "No missing required field."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "list-disc pl-4 text-sm",
							children: decision.missing.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: m }, m))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 list-disc pl-4 text-sm text-muted",
							children: decision.guidance.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: g }, g))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm",
							children: decision.evidence.join(" ")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: decision.invalidation.join(" ")
						})
					]
				})
			]
		})]
	})] });
}
function Item({ k, v }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-md bg-bg px-2 py-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted",
			children: k
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "font-mono",
			children: v
		})]
	});
}
function fmt(n) {
	return n === null ? "—" : String(n);
}
function parseNum(raw) {
	if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
	if (!raw || !raw.trim()) return null;
	const n = Number(raw.replace(/,/g, ""));
	return Number.isFinite(n) ? n : null;
}
function readFile(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(file);
	});
}
function loadImg(src) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(/* @__PURE__ */ new Error("Image failed to load"));
		img.src = src;
	});
}
function guessInstrument(text) {
	const t = text.toUpperCase();
	if (t.includes("XAU") || t.includes("GOLD")) return "XAUUSD";
	if (t.includes("NAS100") || t.includes("NASDAQ") || t.includes("US TECH")) return "NAS100";
	if (t.includes("GBPUSD") || t.includes("GREAT BRITAIN")) return "GBPUSD";
	return null;
}
export { Analyze as component };
