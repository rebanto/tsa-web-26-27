import { useRef, useState, type ReactNode } from "react";

/** Enlarge the same figure so its controls and their state stay mounted. */
export function FigureZoom({ label, children }: { label: string; /** Kept for callers; captions no longer print "Fig. N". */ number?: string; children: ReactNode }) {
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
      aria-labelledby="lesson-figure-caption"
      onCancel={(event) => {
        event.preventDefault();
        setModal(false);
      }}
    >
      <figure className="figure lesson__figure" aria-labelledby="lesson-figure-caption">
        {children}
        <figcaption className="figure-zoom__toolbar">
          <span className="caption" id="lesson-figure-caption">{label}</span>
          <button ref={toggle} type="button" className="button" aria-expanded={expanded} onClick={() => setModal(!expanded)}>
            {expanded ? "Close enlarged figure" : "Enlarge figure"}
          </button>
        </figcaption>
      </figure>
    </dialog>
  );
}
