// cspell:ignore gridlines
/**
 * Small pieces shared by the F17–F23 figures: a labeled chart frame, a radio
 * row, probability bars and number formatting. Styles: src/styles/short-lesson.css.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

export const fmt = (n: number, places = 2) => {
  const v = Number(n.toFixed(places));
  return (Object.is(v, -0) ? 0 : v).toFixed(places).replace("-", "−");
};
/** A chance as a percent. Never shows 100% or 0% for a chance that isn't exactly 1 or 0. */
export const pct = (p: number, places = 1) => {
  const step = 10 ** -places;
  if (p < 1 && p * 100 > 100 - step / 2) return `>${(100 - step).toFixed(places)}%`;
  if (p > 0 && p * 100 < step / 2) return `<${step.toFixed(places)}%`;
  return `${(p * 100).toFixed(places)}%`;
};

export interface Frame {
  x: readonly [number, number];
  y: readonly [number, number];
  /** Drawing size inside the margins. */
  w?: number;
  h?: number;
}

const M = { left: 34, right: 8, top: 8, bottom: 30 };

/** Maps data to SVG coordinates for one chart. */
export function scales({ x, y, w = 240, h = 200 }: Frame) {
  return {
    w, h,
    sx: (v: number) => M.left + ((v - x[0]) / (x[1] - x[0])) * w,
    sy: (v: number) => M.top + (1 - (v - y[0]) / (y[1] - y[0])) * h,
    width: M.left + w + M.right,
    height: M.top + h + M.bottom,
  };
}

/** A chart with gridlines, tick labels and axis titles; children draw the data. */
export function Chart({ frame, xLabel, yLabel, xTicks, yTicks, title, children }: {
  frame: Frame;
  xLabel: string;
  yLabel: string;
  xTicks: readonly number[];
  yTicks: readonly number[];
  /** Read by screen readers: what the chart shows right now. */
  title: string;
  children: ReactNode;
}) {
  const s = scales(frame);
  return (
    <svg className="slc" viewBox={`0 0 ${s.width} ${s.height}`} role="img" aria-label={title}>
      {xTicks.map((t) => <line key={`x${t}`} className="slc__grid" x1={s.sx(t)} x2={s.sx(t)} y1={s.sy(frame.y[0])} y2={s.sy(frame.y[1])} />)}
      {yTicks.map((t) => <line key={`y${t}`} className="slc__grid" x1={s.sx(frame.x[0])} x2={s.sx(frame.x[1])} y1={s.sy(t)} y2={s.sy(t)} />)}
      <rect className="slc__frame" x={s.sx(frame.x[0])} y={s.sy(frame.y[1])} width={s.w} height={s.h} />
      {xTicks.map((t) => <text key={`xl${t}`} x={s.sx(t)} y={s.sy(frame.y[0]) + 13} textAnchor="middle">{fmt(t, Number.isInteger(t) ? 0 : 1)}</text>)}
      {yTicks.map((t) => <text key={`yl${t}`} x={s.sx(frame.x[0]) - 4} y={s.sy(t) + 4} textAnchor="end">{fmt(t, Number.isInteger(t) ? 0 : 1)}</text>)}
      <text x={s.sx((frame.x[0] + frame.x[1]) / 2)} y={s.height - 2} textAnchor="middle">{xLabel}</text>
      <text x={10} y={s.sy((frame.y[0] + frame.y[1]) / 2)} textAnchor="middle" transform={`rotate(-90 10 ${s.sy((frame.y[0] + frame.y[1]) / 2)})`}>{yLabel}</text>
      <svg x={s.sx(frame.x[0])} y={s.sy(frame.y[1])} width={s.w} height={s.h} viewBox={`${s.sx(frame.x[0])} ${s.sy(frame.y[1])} ${s.w} ${s.h}`} overflow="hidden">
        {children}
      </svg>
    </svg>
  );
}

/** A connected radio row (the shared `.segmented` control). */
export function Segmented<T extends string>({ legend, name, value, options, onChange }: {
  legend: string;
  name: string;
  value: T;
  options: readonly { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="segmented">
      <legend>{legend}</legend>
      {options.map((o) => (
        <label key={o.id}>
          <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Ranked chances as bars from zero. The largest is accented. */
export function Bars({ rows, label }: { rows: readonly { label: string; p: number }[]; label: string }) {
  const top = Math.max(...rows.map((r) => r.p));
  return (
    <ul className="slb" aria-label={label}>
      {rows.map((r) => (
        <li key={r.label} data-top={r.p === top || undefined}>
          <span className="mono">{r.label}</span>
          <span className="slb__track" aria-hidden="true"><span className="slb__fill" style={{ width: `${Math.max(0, Math.min(1, r.p)) * 100}%` }} /></span>
          <span className="slb__num mono">{pct(r.p)}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * A wide table that scrolls sideways on phones. Focusable so keyboard users can
 * scroll it. When the table is wider than its box, the cut edge fades and a
 * line under it says so, so a clipped column reads as "more this way" rather
 * than as a broken layout.
 */
export function ScrollRegion({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      setWide(el.scrollWidth > el.clientWidth + 1);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <div className="slf__scroll-wrap" data-wide={wide || undefined} data-at-end={atEnd || undefined}>
      {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- Keyboard users need to scroll wide tables. */}
      <div ref={ref} className="slf__scroll" role="region" aria-label={label} tabIndex={0}>{children}</div>
      {wide && <p className="slf__scroll-hint" aria-hidden="true">Scroll sideways for more →</p>}
    </div>
  );
}
