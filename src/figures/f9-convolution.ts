// cspell:ignore conv grayscale Goodfellow
/**
 * F9 figure 4.9: pixels and convolution. The real arithmetic the page runs.
 *
 * An image is a 16 × 16 grid of brightness numbers, 0 (black) to 1 (white).
 * A filter is a 3 × 3 grid of weights. Sliding it across the image ("valid"
 * convolution, stride 1, no padding) multiplies the 9 pixels under it by the 9
 * weights and adds the products, giving one number per position: a 14 × 14
 * output map. Like most machine learning libraries we don't flip the kernel
 * (strictly, cross-correlation; Goodfellow et al., ch. 9).
 *
 * The drawings are presets we made in code, not photos. Nothing here is
 * trained: the four filters are written by hand.
 */

/** Pixels per side of the drawing. */
export const SIZE = 16;
/** Weights per side of the filter. */
export const K = 3;
/** Positions per side of the output map: (W − F + 2P) / S + 1 with P = 0, S = 1. */
export const OUT = SIZE - K + 1;

/** The three brightness values the pens paint. */
export const PENS = [
  { id: "white", label: "White", value: 1 },
  { id: "gray", label: "Gray", value: 0.5 },
  { id: "black", label: "Black (erase)", value: 0 },
] as const;

/** Row-major brightness values, SIZE × SIZE, each from 0 to 1. */
export type Picture = readonly number[];
/** Row-major weights, K × K. */
export type Kernel = readonly number[];

export interface FilterPreset {
  id: "vertical" | "horizontal" | "blur" | "sharpen";
  name: string;
  kernel: Kernel;
  /** What it responds to, in a few words. */
  note: string;
}

/** Hand-written filters. Positive where the right side (or bottom) is brighter. */
export const FILTERS: readonly FilterPreset[] = [
  { id: "vertical", name: "Vertical edge", kernel: [-1, 0, 1, -1, 0, 1, -1, 0, 1], note: "right column minus left column" },
  { id: "horizontal", name: "Horizontal edge", kernel: [-1, -1, -1, 0, 0, 0, 1, 1, 1], note: "bottom row minus top row" },
  { id: "blur", name: "Blur", kernel: [1, 1, 1, 1, 1, 1, 1, 1, 1], note: "adds up all nine pixels" },
  { id: "sharpen", name: "Sharpen", kernel: [0, -1, 0, -1, 5, -1, 0, -1, 0], note: "the center counts five times, minus its four neighbors" },
];

export const filterById = (id: FilterPreset["id"]): FilterPreset => FILTERS.find((f) => f.id === id)!;

/** A filter that copies the pixel under its center: the start of "Your filter". */
export const COPY_KERNEL: Kernel = [0, 0, 0, 0, 1, 0, 0, 0, 0];

/** Smallest and largest weight the kernel editor accepts. */
export const WEIGHT_MIN = -9;
export const WEIGHT_MAX = 9;

export const blank = (): number[] => new Array<number>(SIZE * SIZE).fill(0);
export const at = (row: number, col: number) => row * SIZE + col;

function paint(cells: (r: number, c: number) => boolean): number[] {
  const img = blank();
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (cells(r, c)) img[at(r, c)] = 1;
  return img;
}

export interface DrawingPreset {
  id: string;
  name: string;
  picture: Picture;
}

/** Drawings made in code (white on black). The checks use a different drawing. */
export const DRAWINGS: readonly DrawingPreset[] = [
  { id: "letter-t", name: "Letter T", picture: paint((r, c) => (r >= 2 && r <= 3 && c >= 3 && c <= 12) || (r >= 4 && r <= 13 && c >= 7 && c <= 8)) },
  { id: "box", name: "Box", picture: paint((r, c) => r >= 4 && r <= 11 && c >= 4 && c <= 11) },
  { id: "vertical-line", name: "Vertical line", picture: paint((_r, c) => c === 7) },
  { id: "diagonal", name: "Diagonal", picture: paint((r, c) => c === r || c === r + 1) },
];

export const drawingById = (id: string): DrawingPreset => DRAWINGS.find((d) => d.id === id)!;

/**
 * The drawing for the first check, which is not one of the presets above:
 * a horizontal bar, 8 pixels long and 2 tall.
 */
export const CHECK_BAR: Picture = paint((r, c) => r >= 7 && r <= 8 && c >= 4 && c <= 11);

/** One window: the 9 pixels under the filter, its 9 weights, their products and the sum. */
export interface Window {
  row: number;
  col: number;
  pixels: number[];
  weights: number[];
  products: number[];
  sum: number;
}

/** The window whose top-left pixel is (row, col). Its center is (row + 1, col + 1). */
export function windowAt(picture: Picture, kernel: Kernel, row: number, col: number): Window {
  const pixels: number[] = [];
  const products: number[] = [];
  for (let i = 0; i < K; i++) {
    for (let j = 0; j < K; j++) {
      const p = picture[at(row + i, col + j)]!;
      pixels.push(p);
      products.push(p * kernel[i * K + j]!);
    }
  }
  return { row, col, pixels, weights: [...kernel], products, sum: products.reduce((a, b) => a + b, 0) };
}

/** Slide the filter across every position: an OUT × OUT map, row-major. */
export function convolve(picture: Picture, kernel: Kernel): number[] {
  const out: number[] = [];
  for (let r = 0; r < OUT; r++) for (let c = 0; c < OUT; c++) out.push(windowAt(picture, kernel, r, c).sum);
  return out;
}

/**
 * The largest output a filter can give in either direction for pixels from 0 to 1,
 * so a map is drawn on a fixed scale: full color means "as strong as this filter gets",
 * and a weak response looks weak. (All weights positive: all pixels white.)
 */
export function kernelScale(kernel: Kernel): number {
  const pos = kernel.reduce((a, w) => a + Math.max(0, w), 0);
  const neg = kernel.reduce((a, w) => a + Math.max(0, -w), 0);
  return Math.max(pos, neg) || 1;
}

/** Step n (0-based) of the slide, row by row, left to right. */
export const stepPosition = (n: number) => ({ row: Math.floor(n / OUT), col: n % OUT });
export const STEPS = OUT * OUT;

/** A number as the page prints it: at most two decimals, a real minus sign. */
export function showNumber(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  const text = Object.is(rounded, -0) ? "0" : String(Math.abs(rounded));
  return rounded < 0 ? `−${text}` : text;
}

/** Signed, for sums: "+3", "−3", "0". */
export const showSigned = (n: number) => (Math.round(n * 100) / 100 > 0 ? `+${showNumber(n)}` : showNumber(n));

/** Parse one weight typed in the editor. Empty or a lone minus is "not yet a number". */
export function parseWeight(raw: string): number | null {
  const text = raw.trim().replace("−", "-");
  if (!/^-?\d+$/.test(text)) return null;
  const n = Number(text);
  return Math.min(WEIGHT_MAX, Math.max(WEIGHT_MIN, n));
}

export interface MapSummary {
  positive: number;
  negative: number;
  max: number;
  min: number;
}

/** Counts for a map's text alternative. A position "lights up" when it isn't 0. */
export function summarize(map: readonly number[]): MapSummary {
  const eps = 1e-9;
  return {
    positive: map.filter((v) => v > eps).length,
    negative: map.filter((v) => v < -eps).length,
    max: Math.max(...map),
    min: Math.min(...map),
  };
}

export function describeMap(name: string, map: readonly number[]): string {
  const s = summarize(map);
  if (s.positive + s.negative === 0) return `${name} map: all ${map.length} numbers are 0. Nothing lights up.`;
  const parts = [
    s.positive > 0 && `${s.positive} positive (largest ${showSigned(s.max)})`,
    s.negative > 0 && `${s.negative} negative (smallest ${showSigned(s.min)})`,
  ].filter(Boolean);
  return `${name} map: ${parts.join(" and ")} of ${map.length} numbers. The rest are 0.`;
}

/** Columns (0-based, output map) where any value isn't 0. Used by tests and the step notes. */
export function litColumns(map: readonly number[]): number[] {
  const cols = new Set<number>();
  map.forEach((v, i) => {
    if (Math.abs(v) > 1e-9) cols.add(i % OUT);
  });
  return [...cols].sort((a, b) => a - b);
}
