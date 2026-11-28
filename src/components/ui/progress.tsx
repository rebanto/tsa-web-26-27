/**
 * Progress bar (shadcn/ui look, without Radix: it adds JS and nothing we need).
 * `tone="reward"` is for earned progress (lessons done, XP); `primary` for
 * position in a flow. In .astro use `progressClass` and set the fill width inline.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export const progressClass = {
  track: "relative block h-2 w-full overflow-hidden rounded-full bg-border",
  fill: "block h-full rounded-full transition-[width] duration-200 ease-out motion-reduce:transition-none",
};

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  label: string;
  tone?: "reward" | "primary";
}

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
      <span className={cn(progressClass.fill, tone === "reward" ? "bg-reward" : "bg-primary")} style={{ width: `${pct}%` }} />
    </div>
  );
}
