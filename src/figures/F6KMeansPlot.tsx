import type { MouseEvent } from "react";
import { PENGUIN_POINTS, type Point } from "./f6-k-means";
import { PENGUIN_ROWS, PENGUIN_SPECIES } from "./f6-penguins";

export const PLOT_LIMIT = 3.2;
const size = 252;
const left = 51;
const top = 12;
const width = 315;
const height = 309;
const ticks = [-3, -2, -1, 0, 1, 2, 3];
const toX = (value: number) => left + (value + PLOT_LIMIT) * size / (2 * PLOT_LIMIT);
const toY = (value: number) => top + (PLOT_LIMIT - value) * size / (2 * PLOT_LIMIT);
const clamp = (value: number) => Math.round(Math.min(PLOT_LIMIT, Math.max(-PLOT_LIMIT, value)) * 10) / 10;
export const groupName = (i: number) => String.fromCharCode(65 + i);

function Dot({ shape }: { shape: number }) {
  if (shape === 1) return <rect x="-2.8" y="-2.8" width="5.6" height="5.6" />;
  if (shape === 2) return <path d="M0 -3.8 3.7 2.8H-3.7Z" />;
  return <circle r="3" />;
}

export function PenguinPlot({
  centers, selected, groups, changed, previous, revealed, canPlace, onPlace, onKeyboard,
}: {
  centers: readonly Point[];
  selected: number;
  groups: readonly number[] | null;
  changed: ReadonlySet<number>;
  previous: readonly Point[] | null;
  revealed: boolean;
  canPlace: boolean;
  onPlace: (point: Point) => void;
  onKeyboard: () => void;
}) {
  function place(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail === 0) {
      onKeyboard();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * width - left;
    const y = (event.clientY - rect.top) / rect.height * height - top;
    if (x < 0 || x > size || y < 0 || y > size) return;
    onPlace({ x: clamp(x / size * 2 * PLOT_LIMIT - PLOT_LIMIT), y: clamp(PLOT_LIMIT - y / size * 2 * PLOT_LIMIT) });
  }

  return (
    <div className="k-means__plot">
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        {ticks.map((tick) => (
          <g key={tick} className="k-means__grid">
            <line x1={toX(tick)} x2={toX(tick)} y1={top} y2={top + size} />
            <line x1={left} x2={left + size} y1={toY(tick)} y2={toY(tick)} />
            <text x={toX(tick)} y={top + size + 15} textAnchor="middle">{tick}</text>
            <text x={left - 7} y={toY(tick)} textAnchor="end" dominantBaseline="central">{tick}</text>
          </g>
        ))}
        <rect className="k-means__border" x={left} y={top} width={size} height={size} />
        <text x={left + size / 2} y={height - 7} textAnchor="middle">Bill length (scaled)</text>
        <text transform={`translate(14 ${top + size / 2}) rotate(-90)`} textAnchor="middle">Flipper length (scaled)</text>
        {PENGUIN_POINTS.map((point, i) => (
          <g key={i} transform={`translate(${toX(point.x)} ${toY(point.y)})`} className="k-means__dot" data-group={groups?.[i]}>
            <Dot shape={revealed ? PENGUIN_ROWS[i]![3] : groups?.[i] ?? 0} />
          </g>
        ))}
        {[...changed].map((i) => (
          <circle key={i} cx={toX(PENGUIN_POINTS[i]!.x)} cy={toY(PENGUIN_POINTS[i]!.y)} r="5.5" className="k-means__changed" />
        ))}
        {centers.map((center, i) => {
          const from = previous?.[i];
          return (
            <g key={i} data-group={i} className="k-means__center" data-selected={canPlace && selected === i || undefined}>
              {from && (from.x !== center.x || from.y !== center.y) && (
                <>
                  <line x1={toX(from.x)} y1={toY(from.y)} x2={toX(center.x)} y2={toY(center.y)} />
                  <circle cx={toX(from.x)} cy={toY(from.y)} r="3" className="k-means__old-center" />
                </>
              )}
              <circle cx={toX(center.x)} cy={toY(center.y)} r="10" />
              <text x={toX(center.x)} y={toY(center.y)} textAnchor="middle" dominantBaseline="central">{groupName(i)}</text>
            </g>
          );
        })}
      </svg>
      {canPlace && (
        <button type="button" className="k-means__plot-target" aria-label={`Place center ${groupName(selected)} on the plot. Use the sliders with a keyboard.`} onClick={place} />
      )}
    </div>
  );
}

export function SpeciesLegend() {
  return (
    <ul className="k-means__legend" aria-label="Species symbols">
      {PENGUIN_SPECIES.map((species, index) => (
        <li key={species}>
          <svg viewBox="-5 -5 10 10" aria-hidden="true"><Dot shape={index} /></svg>
          {species}
        </li>
      ))}
    </ul>
  );
}
