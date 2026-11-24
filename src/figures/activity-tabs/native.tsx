import type { ActivityTabsProps } from "./types";

/** Current site pattern: toggle buttons (aria-pressed) and hidden panels. */
export function ActivityTabs({ label, items, selected, onSelect, panels }: ActivityTabsProps) {
  return (
    <>
      <div className="comp-row" role="group" aria-label={label}>
        {items.map(({ id, label: text }) => (
          <button key={id} type="button" className="button" aria-pressed={selected === id} onClick={() => onSelect(id)}>
            {text}
          </button>
        ))}
      </div>
      {items.map(({ id }) => (
        <div key={id} hidden={selected !== id}>
          {panels[id]}
        </div>
      ))}
    </>
  );
}
