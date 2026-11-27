export const BASELINE = [18, 19, 20, 21, 22] as const;
export const READINGS = [
  { value: 19, fault: false },
  { value: 23, fault: false },
  { value: 24, fault: true },
  { value: 22, fault: true },
  { value: 17, fault: false },
  { value: 20, fault: false },
] as const;

export function inspectReadings(
  baseline: readonly number[],
  readings: readonly { value: number; fault: boolean }[],
  cutoff: number,
) {
  const mean = baseline.reduce((sum, value) => sum + value, 0) / baseline.length;
  const rows = readings.map(({ value, fault }) => {
    const score = Math.abs(value - mean);
    return { value, fault, score, flagged: score >= cutoff };
  });
  return {
    mean,
    rows,
    falseAlarms: rows.filter(({ flagged, fault }) => flagged && !fault).length,
    missedFaults: rows.filter(({ flagged, fault }) => !flagged && fault).length,
  };
}
