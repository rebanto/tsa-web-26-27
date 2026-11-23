/**
 * The check bar holds the confidence dial and the answer button. On phones it
 * sticks to the bottom of the screen in thumb reach, just above the tab bar
 * (mobile.md, "Touch and input"); from 900px up it sits inline.
 *
 * The outer element is the sticky container; the inner one carries the
 * layout and, while the bar is actually stuck, its surface and shadow
 * (CSS scroll-state queries, with a plain hairline as the fallback).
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
      <div className="check-bar__inner">{children}</div>
    </div>
  );
}
