/**
 * Protein explorer (/labs/ai-x/life-sciences/). Three real AlphaFold DB
 * predictions (alpha-carbon positions and per-residue pLDDT, downloaded
 * 2026-11-27, source `alphafold-db-entries`), drawn as a 3D backbone trace you
 * can turn. The hydropathy line is real math: a 9-residue moving average of
 * the Kyte–Doolittle scale (`kyte-doolittle-scale`).
 */
// cspell:ignore pLDDT plddt Kyte Expasy Aspartate EMBL segs
import { useMemo, useRef, useState, type PointerEvent } from "react";
import { fieldClass, textClass } from "@/components/puzzles/fields";
import { useWidth } from "../charts";
import snapshot from "./alphafold-snapshot.json";
import "../labs.css";

interface Protein {
  accession: string;
  entry: string;
  name: string;
  gene: string | null;
  organism: string;
  version: number;
  modelCreated: string;
  meanPlddt: number;
  fractions: { veryHigh: number; confident: number; low: number; veryLow: number };
  sequence: string;
  plddt: number[];
  ca: [number, number, number][];
}
const PROTEINS = snapshot as Protein[];

/** Kyte & Doolittle (1982) hydropathy, as listed by Expasy ProtScale. */
export const KD: Record<string, number> = {
  A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5, Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5,
  L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6, S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2,
};
const NAMES: Record<string, string> = {
  A: "Alanine", R: "Arginine", N: "Asparagine", D: "Aspartate", C: "Cysteine", Q: "Glutamine", E: "Glutamate", G: "Glycine", H: "Histidine", I: "Isoleucine",
  L: "Leucine", K: "Lysine", M: "Methionine", F: "Phenylalanine", P: "Proline", S: "Serine", T: "Threonine", W: "Tryptophan", Y: "Tyrosine", V: "Valine",
};

/** Moving average over a centered window, shrinking at the ends. */
export function hydropathy(seq: string, window = 9): number[] {
  const half = Math.floor(window / 2);
  return [...seq].map((_, i) => {
    let sum = 0;
    let n = 0;
    for (let j = Math.max(0, i - half); j <= Math.min(seq.length - 1, i + half); j++) {
      sum += KD[seq[j]!] ?? 0;
      n++;
    }
    return sum / n;
  });
}

/** pLDDT bands from the EMBL-EBI guide (`ebi-plddt-guide`). */
export function band(p: number) {
  if (p > 90) return { key: "vh", label: "Very high" } as const;
  if (p > 70) return { key: "c", label: "Confident" } as const;
  if (p > 50) return { key: "l", label: "Low" } as const;
  return { key: "vl", label: "Very low" } as const;
}
const BANDS = [band(95), band(80), band(60), band(40)];

export default function ProteinExplorer() {
  const [which, setWhich] = useState(2);
  const p = PROTEINS[which]!;
  const n = p.sequence.length;
  const [residue, setResidue] = useState(1);
  const [turn, setTurn] = useState(30);
  const [tilt, setTilt] = useState(-20);
  const [ref, width] = useWidth<HTMLDivElement>();
  const size = Math.min(width, 440);
  const r = Math.min(residue, n);
  const hyd = useMemo(() => hydropathy(p.sequence), [p]);

  // Center, rotate (turn about y, tilt about x), project orthographically.
  const projected = useMemo(() => {
    const c = [0, 1, 2].map((k) => p.ca.reduce((s, a) => s + a[k]!, 0) / p.ca.length);
    const rad = Math.max(...p.ca.map((a) => Math.hypot(a[0] - c[0]!, a[1] - c[1]!, a[2] - c[2]!)));
    const t = (turn * Math.PI) / 180;
    const u = (tilt * Math.PI) / 180;
    return p.ca.map(([x0, y0, z0]) => {
      const x = x0 - c[0]!, y = y0 - c[1]!, z = z0 - c[2]!;
      const x1 = x * Math.cos(t) + z * Math.sin(t);
      const z1 = -x * Math.sin(t) + z * Math.cos(t);
      const y2 = y * Math.cos(u) - z1 * Math.sin(u);
      const z2 = y * Math.sin(u) + z1 * Math.cos(u);
      return { x: x1 / rad, y: y2 / rad, z: z2 / rad };
    });
  }, [p, turn, tilt]);

  const half = size / 2;
  const sx = (v: number) => half + v * (half - 10);
  const segs = projected.slice(1).map((b, i) => ({ i, a: projected[i]!, b, z: (projected[i]!.z + b.z) / 2 })).toSorted((s, t) => s.z - t.z);
  const sel = projected[r - 1]!;

  const drag = useRef<{ x: number; y: number; turn: number; tilt: number } | null>(null);
  const onDown = (e: PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, turn, tilt }; (e.target as Element).setPointerCapture?.(e.pointerId); };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    setTurn(Math.round((((d.turn + (e.clientX - d.x) * 0.6) % 360) + 360) % 360));
    setTilt(Math.round(Math.max(-90, Math.min(90, d.tilt - (e.clientY - d.y) * 0.6))));
  };
  const onUp = () => { drag.current = null; };

  const aa = p.sequence[r - 1]!;
  const b = band(p.plddt[r - 1]!);
  const lowRuns = useMemo(() => {
    const runs: [number, number][] = [];
    let start = -1;
    p.plddt.forEach((v, i) => {
      if (v <= 50 && start < 0) start = i;
      if ((v > 50 || i === n - 1) && start >= 0) {
        const end = v > 50 ? i : i + 1;
        if (end - start >= 5) runs.push([start + 1, end]);
        start = -1;
      }
    });
    return runs;
  }, [p, n]);

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-muted p-4 sm:p-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Protein">
        {PROTEINS.map((q, i) => (
          <button key={q.accession} type="button" className={textClass.chip} aria-pressed={i === which}
            onClick={() => { setWhich(i); setResidue(1); }}>
            {q.name.replace("Cellular tumor antigen ", "")}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {p.name} · <i>{p.organism}</i> · {n} building blocks · AlphaFold DB {p.entry}, model v{p.version}
      </p>

      <div className="grid gap-4 md:grid-cols-[minmax(0,440px)_1fr]">
        <div ref={ref} className="flex min-w-0 flex-col gap-2">
          {/* Dragging is a shortcut; the Turn and Tilt sliders below do the same from a keyboard. */}
          <div className="aspect-square w-full touch-none cursor-grab rounded-lg bg-card active:cursor-grabbing" style={{ maxWidth: size }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <svg viewBox={`0 0 ${size} ${size}`} role="img" className="af-trace block size-full"
              aria-label={`3D backbone of ${p.name}, colored by AlphaFold confidence. Mean pLDDT ${p.meanPlddt}. Residue ${r} is highlighted.`}>
              {segs.map(({ i, a, b: bb, z }) => (
                <line key={i} x1={sx(a.x)} y1={sx(-a.y)} x2={sx(bb.x)} y2={sx(-bb.y)}
                  className={`af-${band(Math.min(p.plddt[i]!, p.plddt[i + 1]!)).key}`}
                  strokeWidth={2 + (z + 1) * 1.6} strokeLinecap="round" opacity={0.55 + (z + 1) * 0.22} />
              ))}
              <circle cx={sx(sel.x)} cy={sx(-sel.y)} r={8} fill="none" className="stroke-foreground" strokeWidth={2.5} />
            </svg>
          </div>
          <p className="text-xs text-muted-foreground">Drag to turn it, or use the sliders.</p>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="flex min-w-0 flex-col gap-1">
              <span className={fieldClass.label}>Turn <span className="tabular-nums font-normal text-muted-foreground">{turn}°</span></span>
              <input type="range" min={0} max={359} value={turn} onChange={(e) => setTurn(Number(e.target.value))} className="h-11 w-full min-w-0 accent-primary" />
            </label>
            <label className="flex min-w-0 flex-col gap-1">
              <span className={fieldClass.label}>Tilt <span className="tabular-nums font-normal text-muted-foreground">{tilt}°</span></span>
              <input type="range" min={-90} max={90} value={tilt} onChange={(e) => setTilt(Number(e.target.value))} className="h-11 w-full min-w-0 accent-primary" />
            </label>
          </div>
          <label className="flex min-w-0 flex-col gap-1">
            <span className={fieldClass.label}>Building block (residue) <span className="tabular-nums font-normal text-muted-foreground">{r} of {n}</span></span>
            <input type="range" min={1} max={n} value={r} onChange={(e) => setResidue(Number(e.target.value))} className="h-11 w-full min-w-0 accent-primary" />
          </label>
          <dl className="grid grid-cols-3 gap-2" aria-live="polite">
            <div className="flex min-w-0 flex-col gap-0.5 rounded-lg bg-card p-3"><dt className="text-xs text-muted-foreground">Residue {r}</dt><dd className="text-sm font-semibold text-foreground">{NAMES[aa]} ({aa})</dd></div>
            <div className="flex min-w-0 flex-col gap-0.5 rounded-lg bg-card p-3"><dt className="text-xs text-muted-foreground">pLDDT</dt><dd className="text-sm font-semibold tabular-nums text-foreground">{p.plddt[r - 1]!.toFixed(1)} · {b.label}</dd></div>
            <div className="flex min-w-0 flex-col gap-0.5 rounded-lg bg-card p-3"><dt className="text-xs text-muted-foreground">Hydropathy</dt><dd className="text-sm font-semibold tabular-nums text-foreground">{hyd[r - 1]! >= 0 ? "+" : "−"}{Math.abs(hyd[r - 1]!).toFixed(2)}</dd></div>
          </dl>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Confidence colors">
            {BANDS.map((x) => (
              <li key={x.key} className="inline-flex items-center gap-1.5"><span className={`af-swatch af-${x.key} inline-block size-3 rounded-sm`} aria-hidden="true" />{x.label}{x.key === "vh" ? " (over 90)" : x.key === "vl" ? " (50 or less)" : ""}</li>
            ))}
          </ul>
          <p className="text-sm text-foreground">
            Mean pLDDT {p.meanPlddt}. {Math.round(p.fractions.veryHigh * 1000) / 10}% of residues are very high and {Math.round(p.fractions.veryLow * 1000) / 10}% very low.
            {lowRuns.length > 0 ? ` The longest very-low stretches are residues ${lowRuns.toSorted((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, 2).map(([s, e]) => `${s}–${e}`).join(" and ")}.` : " No long stretch is very low."}
          </p>
        </div>
      </div>

      <Strip p={p} hyd={hyd} residue={r} onPick={setResidue} />
    </div>
  );
}

/** pLDDT per residue (colored bars) over the hydropathy line, left to right along the chain. */
function Strip({ p, hyd, residue, onPick }: { p: Protein; hyd: number[]; residue: number; onPick: (r: number) => void }) {
  const n = p.plddt.length;
  const [ref, width] = useWidth<HTMLDivElement>();
  const h1 = 28;
  const h2 = 48;
  const x = (i: number) => (i / n) * width;
  const y = (v: number) => h1 + 8 + h2 / 2 - (v / 4.5) * (h2 / 2);
  const pick = (e: PointerEvent) => {
    const rect = (e.currentTarget as Element).getBoundingClientRect();
    onPick(Math.max(1, Math.min(n, Math.ceil(((e.clientX - rect.left) / rect.width) * n))));
  };
  return (
    <figure className="flex flex-col gap-1">
      <figcaption className="text-xs text-muted-foreground">Along the chain: confidence (top) and hydropathy, water-avoiding above the line (bottom). Tap to pick a residue.</figcaption>
      <div ref={ref} className="touch-none" onPointerDown={pick}>
        <svg viewBox={`0 0 ${width} ${h1 + h2 + 12}`} preserveAspectRatio="none" height={h1 + h2 + 12} role="img" className="af-trace block w-full" aria-label={`Confidence and hydropathy for all ${n} residues of ${p.name}.`}>
          {p.plddt.map((v, i) => <rect key={i} x={x(i)} y={0} width={width / n} height={h1} className={`af-${band(v).key}`} />)}
          <line x1={0} x2={width} y1={y(0)} y2={y(0)} className="stroke-border" />
          <polyline fill="none" strokeWidth={1.5} className="stroke-foreground" points={hyd.map((v, i) => `${x(i + 0.5)},${y(v)}`).join(" ")} />
          <line x1={x(residue - 0.5)} x2={x(residue - 0.5)} y1={0} y2={h1 + h2 + 12} className="stroke-foreground" strokeWidth={2} />
        </svg>
      </div>
      <div className="flex justify-between text-xs tabular-nums text-muted-foreground"><span>1</span><span>{n}</span></div>
    </figure>
  );
}
