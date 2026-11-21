/**
 * The check bar holds the confidence dial and the answer button. On phones it
 * sticks to the bottom of the screen in thumb reach, above the safe-area
 * inset (mobile.md, "Touch and input"); from 900px up it sits inline.
 */
import type { ReactNode } from "react";

export interface CheckBarProps {
  children: ReactNode;
  /** True while a check is active, so only one bar sticks at a time. */
  active: boolean;
}

export function CheckBar({ children, active }: CheckBarProps) {
  return (
    <div className="check-bar" data-active={active || undefined}>
      {children}
    </div>
  );
}
