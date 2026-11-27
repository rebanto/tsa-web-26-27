/**
 * Behavior for a static native <dialog class="sheet">: close from any
 * [data-sheet-close] control and from a tap on the backdrop. The browser
 * already traps focus, closes on Esc and returns focus to the opener.
 */
export function wireSheet(dialog: HTMLDialogElement): void {
  if (dialog.dataset.sheetReady) return;
  dialog.dataset.sheetReady = "true";
  dialog.addEventListener("click", (event) => {
    const target = event.target as Element | null;
    // A click whose target is the <dialog> itself landed on its backdrop.
    if (target === dialog || target?.closest("[data-sheet-close]")) dialog.close();
  });
}
