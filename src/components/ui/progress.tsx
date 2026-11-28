/**
 * Progress bar (shadcn/ui look, without Radix: it adds JS and nothing we need).
 * Reward is for earned progress and primary is for position in a flow.
 * Section uses the part's color. In .astro use `progressClass` and set the fill width inline.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export const progressClass = {
  track: "relative block h-2 w-full overflow-hidden rounded-full bg-muted",
  fill: "block h-full rounded-full transition-[width] duration-200 ease-out motion-reduce:transition-none",
};

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  label: string;
  tone?: "reward" | "primary" | "section";
}

const fillColor = { reward: "bg-reward", primary: "bg-primary", section: "bg-section" };

export function Progress({ value, max = 100, label, tone = "reward", className, ...props }: ProgressProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      data-slot="progress"
      className={cn(progressClass.track, className)}
      {...props}
    >
      <span className={cn(progressClass.fill, fillColor[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}
