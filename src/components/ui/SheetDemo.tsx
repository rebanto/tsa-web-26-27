/** Dev component page only: opens the Sheet primitive with sample content. */
import { useState } from "react";
import { Sheet } from "./Sheet";

export function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Open sample sheet
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Sample panel">
        <p>Sample content. A bottom sheet on phones, a side panel from 900px.</p>
        <p>Close it with the button, Esc, or a tap outside.</p>
      </Sheet>
    </>
  );
}
