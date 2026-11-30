/**
 * The TSA demo control: a small green chip in the bottom-left corner, apart
 * from the site, so judges can see both experiences of the adaptive engine in
 * one visit without another bar at the top. It opens a panel that says it is
 * not part of the site a student uses, and switches between:
 *
 * - New student: an empty account; the intake builds a path.
 * - Returning student: a week of answers the engine has already adapted to.
 * Switching asks first when this browser holds answers the visitor made.
 */
import { useEffect, useRef, useState } from "react";
import { getClientStore, useDemoAccount, useMineProgressEvents } from "../../core/client-store";
import { switchDemo } from "../../core/demo-switch";

type Mode = "new" | "returning";
const LABEL: Record<Mode, string> = { new: "New student", returning: "Returning student" };
const HREF: Record<Mode, string> = { new: "/start/", returning: "/path/" };

export function DemoBar() {
  // Re-render when progress changes, so the switch and its question stay current.
  useMineProgressEvents();
  const demo = useDemoAccount();
  const [confirm, setConfirm] = useState<Mode | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current: Mode = demo ? "returning" : "new";

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (mode: Mode) => {
    if (mode === current && confirm !== mode) {
      window.location.assign(HREF[mode]);
      return;
    }
    if (getClientStore().hasOwnWork() && confirm !== mode) {
      setConfirm(mode);
      return;
    }
    switchDemo(mode);
    window.location.assign(HREF[mode]);
  };

  return (
    <div className="demo-chip" ref={box} data-ui>
      {open && (
        <div id="demo-panel" className="demo-chip__panel" role="dialog" aria-label="TSA demo">
          <p className="demo-chip__tag">TSA demo</p>
          <p className="font-semibold">This is for TSA judges, not students.</p>
          <p>The site builds a path for each student and changes it as they answer. To see both halves in one visit, view it as:</p>
          <div className="demo-chip__switch" role="group" aria-label="Viewing as">
            {(["new", "returning"] as Mode[]).map((mode) => (
              <button key={mode} type="button" aria-pressed={current === mode} onClick={() => go(mode)}>
                {confirm === mode ? "Replace your answers? Tap again" : LABEL[mode]}
              </button>
            ))}
          </div>
          <ul>
            <li><strong>New student:</strong> an empty account. The intake asks about you, then builds your path.</li>
            <li><strong>Returning student:</strong> a week of answers is already in. See where the engine moved things, and why.</li>
          </ul>
          <p className="text-muted-foreground">A real student never sees this. Both accounts live only in this browser.</p>
        </div>
      )}
      <button ref={trigger} type="button" className="demo-chip__button" aria-expanded={open} aria-controls="demo-panel" onClick={() => setOpen((v) => !v)}>
        <span className="demo-chip__tag">TSA demo</span>
        <span className="sr-only">: viewing as {LABEL[current]}. Switch</span>
      </button>
    </div>
  );
}
