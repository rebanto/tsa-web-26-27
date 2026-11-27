// cspell:ignore dataviz
/**
 * Small SVG charts for the Labs pages. Hand-written so a page ships no chart
 * library. Marks follow the dataviz rules: thin lines, 2px surface rings on
 * dots, recessive grid, one axis per chart, selective direct labels.
 *
 * Points are real buttons laid over the plot with a roving tab stop: Tab
 * reaches the chart once, arrow keys move between points, Enter or a tap
 * selects one. Every chart also has a table view on the page.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./labs.css";

/** Width of an element, tracked as it resizes (360px phones up to desktop). */
export function useWidth<T extends HTMLElement>(fallback = 320) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth || fallback);
    const ro = new ResizeObserver(([entry]) => entry && setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [fallback]);
  return [ref, width] as const;
}

export interface Scale {
  (v: number): number;
  ticks: number[];
  format: (v: number) => string;
}

export function linear(domain: [number, number], range: [number, number], ticks: number[], format: (v: number) => string): Scale {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const s = ((v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0)) as Scale;
  s.ticks = ticks;
  s.format = format;
  return s;
}

export function log(domain: [number, number], range: [number, number], ticks: number[], format: (v: number) => string): Scale {
  const [d0, d1] = domain.map(Math.log10) as [number, number];
  const [r0, r1] = range;
  const s = ((v: number) => r0 + ((Math.log10(v) - d0) / (d1 - d0)) * (r1 - r0)) as Scale;
  s.ticks = ticks;
  s.format = format;
  return s;
}

export interface Point {
  id: string;
  x: number;
  y: number;
  /** "a" or "b": the two marker styles (circle and diamond). */
  kind: "a" | "b";
  label: string;
  /** Read aloud and shown on hover. */
  describe: string;
  /** Show a direct label next to the point. */
  labelled?: boolean;
}

interface PlotProps {
  title: string;
  /** One-sentence summary of what the chart shows, for screen readers. */
  summary: string;
  points: Point[];
  x: (w: number) => Scale;
  y: (h: number) => Scale;
  xLabel: string;
  yLabel: string;
  selected: string | null;
  onSelect: (id: string) => void;
  /** Extra SVG drawn under the points (lines, steps). Gets the live scales. */
  under?: (sx: Scale, sy: Scale) => ReactNode;
  height?: number;
}

const M = { top: 16, right: 20, bottom: 44, left: 44 };

/** A scatter plot with keyboard-reachable points. */
export function Plot({ title, summary, points, x, y, xLabel, yLabel, selected, onSelect, under, height: fixed }: PlotProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const height = fixed ?? Math.max(300, Math.min(420, Math.round(width * 0.6)));
  const [hover, setHover] = useState<string | null>(null);
  const sx = x(width);
  const sy = y(height);
  const order = points.toSorted((a, b) => a.x - b.x || b.y - a.y);
  const focusId = selected && order.some((p) => p.id === selected) ? selected : order[0]?.id;
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const active = order.find((p) => p.id === (hover ?? selected));
  const tip = order.find((p) => p.id === hover);

  function onKey(e: KeyboardEvent, i: number) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let next: number | undefined = step === undefined ? undefined : (i + step + order.length) % order.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = order.length - 1;
    if (next === undefined) return;
    e.preventDefault();
    const p = order[next]!;
    onSelect(p.id);
    buttons.current.get(p.id)?.focus();
  }

  return (
    <figure className="labs-viz flex flex-col gap-2">
      <figcaption className="text-sm font-semibold text-foreground">{title}</figcaption>
      <div ref={ref} className="relative w-full select-none" style={{ height }}>
        <svg width={width} height={height} role="img" aria-label={`${title}. ${summary}`} className="block overflow-visible">
          {sy.ticks.map((t) => (
            <g key={`y${t}`}>
              <line x1={M.left} x2={width - M.right} y1={sy(t)} y2={sy(t)} className="stroke-border" strokeWidth={1} />
              <text x={M.left - 8} y={sy(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[0.75rem] tabular-nums">{sy.format(t)}</text>
            </g>
          ))}
          {sx.ticks.map((t) => (
            <text key={`x${t}`} x={sx(t)} y={height - M.bottom + 18} textAnchor="middle" className="fill-muted-foreground text-[0.75rem] tabular-nums">{sx.format(t)}</text>
          ))}
          <text x={(M.left + width - M.right) / 2} y={height - 6} textAnchor="middle" className="fill-muted-foreground text-[0.75rem]">{xLabel}</text>
          <text transform={`translate(12 ${(M.top + height - M.bottom) / 2}) rotate(-90)`} textAnchor="middle" className="fill-muted-foreground text-[0.75rem]">{yLabel}</text>
          {under?.(sx, sy)}
          {order.map((p) => {
            const cx = sx(p.x);
            const cy = sy(p.y);
            const on = p.id === active?.id;
            const r = on ? 7 : 5;
            return (
              <g key={p.id} className={p.kind === "a" ? "labs-viz__a" : "labs-viz__b"}>
                {p.kind === "a"
                  ? <circle cx={cx} cy={cy} r={r} className="labs-viz__mark" />
                  : <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} transform={`rotate(45 ${cx} ${cy})`} className="labs-viz__mark" />}
                {on && <circle cx={cx} cy={cy} r={r + 4} fill="none" className="stroke-foreground" strokeWidth={1.5} />}
                {(p.labelled || on) && (
                  <text x={cx + (cx > width * 0.7 ? -10 : 10)} y={cy - 10} textAnchor={cx > width * 0.7 ? "end" : "start"}
                    className={on ? "fill-foreground text-[0.8125rem] font-semibold" : "fill-muted-foreground text-[0.75rem]"}>{p.label}</text>
                )}
              </g>
            );
          })}
        </svg>
        <div role="group" aria-label={`${title}: points. Use the arrow keys to move between models.`}>
          {order.map((p, i) => (
            <button
              key={p.id}
              ref={(el) => { if (el) buttons.current.set(p.id, el); else buttons.current.delete(p.id); }}
              type="button"
              tabIndex={p.id === focusId ? 0 : -1}
              aria-label={p.describe}
              aria-pressed={p.id === selected}
              onClick={() => onSelect(p.id)}
              onKeyDown={(e) => onKey(e, i)}
              onPointerEnter={() => setHover(p.id)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(p.id)}
              onBlur={() => setHover(null)}
              className="absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              style={{ left: sx(p.x), top: sy(p.y) }}
            />
          ))}
        </div>
        {tip && (
          <div aria-hidden="true" className="pointer-events-none absolute z-10 w-max max-w-[14rem] rounded-md bg-card px-3 py-2 text-xs text-foreground shadow-float"
            style={{ left: Math.min(Math.max(sx(tip.x) - 112, 0), width - 224), top: Math.max(sy(tip.y) - 76, 0) }}>
            {tip.describe}
          </div>
        )}
      </div>
    </figure>
  );
}

export const dot = (kind: "a" | "b", label: string) => (
  <span className="inline-flex items-center gap-2">
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={`labs-viz ${kind === "a" ? "labs-viz__a" : "labs-viz__b"}`}>
      {kind === "a" ? <circle cx="6" cy="6" r="5" className="labs-viz__mark" /> : <rect x="2" y="2" width="8" height="8" transform="rotate(45 6 6)" className="labs-viz__mark" />}
    </svg>
    {label}
  </span>
);

export const PLOT_MARGIN = M;
