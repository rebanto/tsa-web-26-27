/**
 * The secondary-panel primitive (mobile.md, "Touch and input"): a bottom sheet
 * on phones and a side panel from 900px. Used for the phone progress meter,
 * and meant for evidence cards, glossary previews and source details.
 *
 * Built on the native modal <dialog>, so focus is trapped and returned by the
 * browser, `Esc` closes it, and the rest of the page is inert while it's open.
 * It also closes from its Close button and from a tap outside the panel.
 * Styles: `.sheet` in src/styles/components.css.
 */
import { useEffect, useId, useRef, type ReactNode } from "react";

export interface SheetProps {
  open: boolean;
  /** Called however it closes: button, `Esc`, or a tap outside. */
  onClose: () => void;
  title: string;
  children: ReactNode;
  closeIcon?: boolean;
}

export function Sheet({ open, onClose, title, children, closeIcon = false }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => onCloseRef.current();
    // A click whose target is the <dialog> itself landed on its backdrop:
    // the panel's own content always sits inside .sheet__panel.
    const handleClick = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close();
    };
    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("click", handleClick);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <dialog ref={ref} className="sheet" aria-labelledby={titleId}>
      <div className="sheet__panel">
        <div className="sheet__head">
          <h2 id={titleId} className="sheet__title">
            {title}
          </h2>
          <button type="button" className="button" aria-label={closeIcon ? "Close" : undefined} onClick={() => ref.current?.close()}>
            {closeIcon ? <span aria-hidden="true">×</span> : "Close"}
          </button>
        </div>
        <div className="sheet__body">{children}</div>
      </div>
    </dialog>
  );
}
