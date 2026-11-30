/**
 * The TSA demo line: a slim green strip above the site, apart from it, so
 * judges can see both experiences of the adaptive engine in one visit. It is
 * not part of the site a student would use, and it says so ("What is this?").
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
const SHORT: Record<Mode, string> = { new: "New", returning: "Returning" };
const HREF: Record<Mode, string> = { new: "/start/", returning: "/path/" };

export function DemoBar() {
  // Re-render when progress changes, so the switch and its question stay current.
  useMineProgressEvents();
  const demo = useDemoAccount();
  const [confirm, setConfirm] = useState<Mode | null>(null);
  const [explain, setExplain] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current: Mode = demo ? "returning" : "new";

  useEffect(() => {
    if (!explain) return;
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setExplain(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExplain(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [explain]);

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
    <div className="demo-bar" role="region" aria-label="TSA demo" data-ui>
      <div className="page flex min-h-10 items-center gap-x-3 py-1 text-sm">
        <div className="relative flex shrink-0 items-center gap-2" ref={box}>
          <span className="demo-bar__tag">TSA demo</span>
          <button type="button" className="demo-bar__info" aria-expanded={explain} aria-controls="demo-bar-explain" onClick={() => setExplain((v) => !v)}>
            <span className="max-[480px]:hidden">What is this?</span><span className="min-[481px]:hidden">Info</span>
          </button>
          {explain && (
            <div id="demo-bar-explain" className="demo-bar__pop" role="note">
              <p className="font-semibold">This line is for TSA judges, not students.</p>
              <p>The site builds a path for each student and changes it as they answer. To see both halves in one visit, switch between:</p>
              <ul>
                <li><strong>New student:</strong> an empty account. The intake asks about you, then builds your path.</li>
                <li><strong>Returning student:</strong> a week of answers is already in. See where the engine moved things, and why.</li>
              </ul>
              <p>A real student never sees this line. Both accounts live only in this browser.</p>
            </div>
          )}
        </div>
        <div className="demo-bar__switch ml-auto" role="group" aria-label="Viewing as">
          {(["new", "returning"] as Mode[]).map((mode) => (
            <button key={mode} type="button" aria-pressed={current === mode} onClick={() => go(mode)}>
              {confirm === mode ? "Replace? Tap again" : <><span className="max-[480px]:hidden">{LABEL[mode]}</span><span className="min-[481px]:hidden">{SHORT[mode]}</span></>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
