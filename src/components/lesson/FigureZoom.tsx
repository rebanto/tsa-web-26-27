import { useRef, useState, type ReactNode } from "react";

/** Enlarge the same figure so its controls and their state stay mounted. */
export function FigureZoom({ label, number, children }: { label: string; number: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const frame = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  const setModal = (next: boolean) => {
    const dialog = frame.current;
    if (!dialog) return;
    dialog.close();
    if (next) dialog.showModal();
    else dialog.show();
    setExpanded(next);
    toggle.current?.focus();
  };

  return (
    <dialog
      ref={frame}
      open
      className="figure-zoom"
      role={expanded ? undefined : "presentation"}
      aria-labelledby={expanded ? "lesson-figure-caption" : undefined}
      onCancel={(event) => {
        event.preventDefault();
        setModal(false);
      }}
    >
      <figure className="figure lesson__figure" aria-labelledby="lesson-figure-caption">
        {children}
        <figcaption className="figure-zoom__toolbar">
          <span className="caption" id="lesson-figure-caption"><span className="caption__num">{number}</span> · {label}</span>
          <button ref={toggle} type="button" className="button" aria-expanded={expanded} onClick={() => setModal(!expanded)}>
            {expanded ? "Close enlarged figure" : "Enlarge figure"}
          </button>
        </figcaption>
      </figure>
    </dialog>
  );
}
