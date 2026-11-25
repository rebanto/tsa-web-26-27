/**
 * Live "How this works" content from inside a React figure (F2's current weights, F3's
 * merge trace), moved into the lesson's Details sheet so it stays one tap away instead
 * of in the learning flow. The figure keeps a quiet "How this works" link where the
 * disclosure used to be.
 *
 * On pages without a Details sheet (and on the server) it renders the original inline
 * disclosure, so the figure works anywhere and before hydration.
 */
import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface Props {
  /** Which slot in the sheet: `data-details-slot` in LessonDetails.astro. */
  slot?: "how";
  /** The inline fallback's summary, and the link's text. */
  label?: string;
  /** Class for the inline fallback <details>, so the figure's own styles still apply. */
  className?: string;
  id?: string;
  children: ReactNode;
}

const noop = () => () => {};

export function DetailsPortal({ slot = "how", label = "How this works", className = "disclosure", id, children }: Props) {
  // The sheet is static server HTML, so there is nothing to subscribe to. The server
  // snapshot (null) keeps hydration identical to the server render; the client one then
  // finds the slot and the content moves.
  const target = useSyncExternalStore(
    noop,
    () => document.querySelector<HTMLElement>(`#lesson-details [data-details-slot="${slot}"]`),
    () => null,
  );

  if (!target) {
    return (
      <details id={id} className={className}>
        <summary>{label}</summary>
        {children}
      </details>
    );
  }
  return (
    <>
      <a className="details-link" href={`#details-${slot}`} data-details-open={`details-${slot}`} aria-haspopup="dialog">
        {label}
        <span className="details-link__mark" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="14" height="14" focusable="false">
            <rect x="2.5" y="2.5" width="11" height="11" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
            <path d="M9.5 2.5v11" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        </span>
      </a>
      {createPortal(<div className="details-live">{children}</div>, target)}
    </>
  );
}
