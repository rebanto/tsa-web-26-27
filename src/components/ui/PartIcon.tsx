import type { ReactNode } from "react";
import type { Section } from "../../core/contracts/vocab";

const art: Record<Section, ReactNode> = {
  fundamentals: (
    <>
      <path d="M5 5v26h26" />
      <path d="M9 17 30 8" strokeDasharray="2 3" opacity=".7" />
      <g fill="var(--section)" stroke="none">
        <circle cx="10" cy="10" r="2" />
        <circle cx="17" cy="8" r="2" />
        <circle cx="23" cy="4" r="2" />
      </g>
      <rect x="11" y="22" width="4" height="4" rx=".75" />
      <rect x="20" y="17" width="4" height="4" rx=".75" />
      <rect x="27" y="20" width="4" height="4" rx=".75" />
    </>
  ),
  tools: (
    <>
      <rect x="4" y="6" width="27" height="22" rx="3" />
      <path d="M4 12h27M9 17l3 3-3 3m7-1h4" />
      <circle cx="25.5" cy="24.5" r="6.5" fill="var(--section-wash)" />
      <path d="m22.75 24.5 1.75 1.75 3.75-3.75" />
    </>
  ),
  ethics: (
    <>
      <path d="M17 15h10a5 5 0 0 1 5 5v10l-5-4h-9a5 5 0 0 1-5-5v-1a5 5 0 0 1 4-5Z" fill="var(--section)" fillOpacity=".24" />
      <path d="M10 6h12a6 6 0 0 1 6 6v2a6 6 0 0 1-6 6H10l-6 5V12a6 6 0 0 1 6-6Z" fill="var(--section-wash)" />
      <path d="M10 11h10m-10 4h6" />
    </>
  ),
};

export function PartIcon({ section, className, strokeWidth = 2.25 }: { section: Section; className: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {art[section]}
    </svg>
  );
}
