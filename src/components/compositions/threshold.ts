/**
 * The math behind the drag-a-threshold composition, kept out of the component
 * so it can be tested. The threshold runs 0–100.
 */
export const THRESHOLD_MIN = 0;
export const THRESHOLD_MAX = 100;

export const clampThreshold = (value: number) => Math.min(THRESHOLD_MAX, Math.max(THRESHOLD_MIN, Math.round(value)));

/** Where a pointer (drag or tap) sits on the strip, as a threshold value. */
export function thresholdAt(clientX: number, stripLeft: number, stripWidth: number): number {
  if (stripWidth <= 0) return THRESHOLD_MIN;
  return clampThreshold(((clientX - stripLeft) / stripWidth) * THRESHOLD_MAX);
}

/** Slider keys (WAI-ARIA slider pattern). Returns null for keys it doesn't handle. */
export function thresholdKey(key: string, value: number): number | null {
  switch (key) {
    case "ArrowLeft":
    case "ArrowDown":
      return clampThreshold(value - 1);
    case "ArrowRight":
    case "ArrowUp":
      return clampThreshold(value + 1);
    case "PageDown":
      return clampThreshold(value - 10);
    case "PageUp":
      return clampThreshold(value + 10);
    case "Home":
      return THRESHOLD_MIN;
    case "End":
      return THRESHOLD_MAX;
    default:
      return null;
  }
}

/** Points at or above the threshold pass. */
export const passing = (points: readonly number[], threshold: number) => points.filter((p) => p >= threshold).length;
