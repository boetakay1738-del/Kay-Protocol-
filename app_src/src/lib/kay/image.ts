import type { ShotMeta, Timeframe } from "./types";

export interface ImageInspect {
  width: number;
  height: number;
  notes: string[];
  chartLikely: boolean;
}

export function inspectImageData(img: HTMLImageElement): ImageInspect {
  const notes: string[] = [];
  const width = img.naturalWidth;
  const height = img.naturalHeight;
  if (width < 480 || height < 480) notes.push("Image is small. Price labels and candles will be hard to separate.");
  const canvas = document.createElement("canvas");
  const max = 240;
  const scale = Math.min(1, max / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { width, height, notes: ["Could not read pixels."], chartLikely: false };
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
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum > 210) light++;
    if (lum < 40) dark++;
    if (r > g + 25 && r > b + 25 && r > 80) red++;
    if (g > r + 15 && g > b && g > 70) green++;
  }
  const lightRatio = light / n;
  const darkRatio = dark / n;
  if (lightRatio < 0.15 && darkRatio < 0.15) notes.push("Contrast is flat. The chart area is hard to isolate.");
  if (red / n < 0.002 && green / n < 0.002) notes.push("Almost no red or green candle pixels detected.");
  const chartLikely = (lightRatio > 0.25 || darkRatio > 0.2) && (red / n > 0.002 || green / n > 0.002);
  if (!chartLikely) notes.push("This does not look like a readable candlestick chart. A trade will not be inferred from it.");
  else notes.push("Chart-like region detected (light or dark field with candle-colored pixels). Individual OHLC values were not measured.");
  return { width, height, notes, chartLikely };
}

export async function runOcr(dataUrl: string): Promise<{ text: string; confidence: number | null; error: string | null }> {
  try {
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("eng", 1, {
      workerPath: undefined,
    });
    const result = await worker.recognize(dataUrl);
    const text = (result.data.text ?? "").replace(/\s+/g, " ").trim();
    const confidence = typeof result.data.confidence === "number" ? result.data.confidence : null;
    await worker.terminate();
    if (!text) {
      return { text: "", confidence, error: "OCR returned no text. Labels were not readable." };
    }
    if (confidence !== null && confidence < 45) {
      return {
        text,
        confidence,
        error: `OCR confidence ${confidence.toFixed(0)} is too low to trust. Text is shown for review only and is not used as a price.`,
      };
    }
    return { text, confidence, error: null };
  } catch (err) {
    return {
      text: "",
      confidence: null,
      error: err instanceof Error ? `OCR failed: ${err.message}` : "OCR failed.",
    };
  }
}

export function shotFromFile(tf: Timeframe, fileName: string, inspect: ImageInspect): Omit<ShotMeta, "ocrText" | "ocrConfidence" | "ocrError"> {
  return {
    id: crypto.randomUUID(),
    timeframe: tf,
    fileName,
    width: inspect.width,
    height: inspect.height,
    qualityNotes: inspect.notes,
  };
}
