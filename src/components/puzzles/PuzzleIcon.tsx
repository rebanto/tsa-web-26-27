import type { PuzzleType } from "../../core/contracts/vocab";
import { cn } from "@/lib/utils";

/** One small line drawing per puzzle family. Decorative: the family name is always next to it. */
const PATHS: Partial<Record<PuzzleType, string>> = {
  "fact-check": "M4 4h12v16H4zM7 9h6M7 13h4M13 17l3 3 5-6",
  "citation-check": "M5 7h5v5c0 3-2 5-4 5M14 7h5v5c0 3-2 5-4 5",
  "prompt-surgery": "M4 5h16v10H10l-4 4v-4H4zM8 9h8M8 12h5",
  "injection-hunt": "M4 4h11v16H4zM7 8h5M7 11h5M16 13a3 3 0 1 0 .1 0M18.5 18.5 21 21",
  verify: "M12 3l7 3v6c0 5-3 7-7 9-4-2-7-4-7-9V6zM9 12l2 2 4-5",
  "context-budget": "M3 8h18v8H3zM9 8v8M15 8v8M9 4h12v16H9",
  "token-lab": "M3 8h5v8H3zM10 8h4v8h-4zM16 8h5v8h-5z",
  "data-audit": "M4 20V10h3v10M10 20V4h3v16M16 20v-7h3v7M3 20h18",
  "privacy-triage": "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3M12 15v2",
  "trace-steps": "M4 19h5v-5h5V9h6M16 5l4 4-4 4",
};

export function PuzzleIcon({ type, className }: { type: PuzzleType; className?: string }) {
  const path = PATHS[type];
  if (!path) return null;
  return (
    <svg className={cn("size-5 shrink-0", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
  );
}
