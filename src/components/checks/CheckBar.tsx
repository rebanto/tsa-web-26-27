/**
 * The check bar holds the answer button and any related controls.
 *
 * It sits in normal flow under its options until the check has a selection
 * (`docked`). Only then, on a phone, does it dock to the bottom of the screen
 * in thumb reach, just above the tab bar (mobile.md, "Touch and input"), so it
 * never covers a question nobody has touched. When it docks, the chosen
 * answer is scrolled clear of it if the bar would sit on top of it. From
 * 900px up it always sits inline.
 *
 * The outer element is the sticky container; the inner one carries the
 * layout and, while the bar is actually stuck, its surface and shadow (CSS
 * scroll-state queries, with a plain hairline as the fallback). checks.css.
 */
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface CheckBarProps {
  children: ReactNode;
  /** True while a check is active (not yet answered), so only one bar docks at a time. */
  active: boolean;
  /**
   * True once the check has a selection (an option picked, an item sorted).
   * The bar only docks on phones when it is both active and docked. Leave it
   * out and the bar stays in normal flow.
   */
  docked?: boolean;
}

/** What counts as "the chosen answer" inside a check (outside the bar itself). */
const SELECTED =
  '[aria-pressed="true"], [aria-checked="true"], [aria-selected="true"], input:checked';

export function CheckBar({ children, active, docked = false }: CheckBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isDocked = active && docked;

  useLayoutEffect(() => {
    const bar = ref.current;
    if (!isDocked || !bar || typeof window === "undefined") return;
    if (!window.matchMedia("(max-width: 899px)").matches) return;
    const scope = bar.parentElement;
    if (!scope) return;
    const picked = [...scope.querySelectorAll<HTMLElement>(SELECTED)].filter((el) => !bar.contains(el));
    const target = picked.at(-1);
    if (!target) return;
    const barTop = bar.getBoundingClientRect().top;
    const overlap = target.getBoundingClientRect().bottom + 12 - barTop;
    if (overlap > 0) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollBy({ top: overlap, behavior: reduce ? "auto" : "smooth" });
    }
  }, [isDocked]);

  return (
    <div ref={ref} className="check-bar" data-active={active || undefined} data-docked={isDocked || undefined}>
      <div className="check-bar__inner">
        {children}
      </div>
    </div>
  );
}

/** A blocked answer can explain what is missing when the learner tries to submit. */
export function CheckAnswerButton({ children = "Check answer", hint, onClick }: {
  children?: ReactNode;
  hint?: string;
  onClick: () => void;
}) {
  const id = useId();
  const [attemptedHint, setAttemptedHint] = useState<string>();
  const explain = hint !== undefined && attemptedHint === hint;

  return (
    <>
      <button
        type="button"
        className="button check-answer"
        data-variant={hint ? undefined : "primary"}
        aria-disabled={hint ? true : undefined}
        aria-describedby={explain ? id : undefined}
        onClick={() => {
          if (hint) setAttemptedHint(hint);
          else {
            setAttemptedHint(undefined);
            onClick();
          }
        }}
      >
        {children}
      </button>
      <span id={id} className="check-hint" role="status" hidden={!explain}>{explain && hint}</span>
    </>
  );
}
