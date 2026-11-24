import * as RadixTabs from "@radix-ui/react-tabs";
import type { ActivityTabsProps } from "./types";

/** Radix Primitives: APG tabs. */
export function ActivityTabs({ label, items, selected, onSelect, panels }: ActivityTabsProps) {
  return (
    <RadixTabs.Root value={selected} onValueChange={onSelect} activationMode="manual">
      <RadixTabs.List aria-label={label} className="comp-row">
        {items.map(({ id, label: text }) => (
          <RadixTabs.Trigger key={id} value={id} className="button">
            {text}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map(({ id }) => (
        <RadixTabs.Content key={id} value={id} forceMount className="activity-panel" hidden={selected !== id}>
          {panels[id]}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}
