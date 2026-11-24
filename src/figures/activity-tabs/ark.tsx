import { Tabs } from "@ark-ui/react/tabs";
import type { ActivityTabsProps } from "./types";

/** Ark UI (Zag state machines): APG tabs. */
export function ActivityTabs({ label, items, selected, onSelect, panels }: ActivityTabsProps) {
  return (
    <Tabs.Root value={selected} onValueChange={(details) => onSelect(details.value)}>
      <Tabs.List aria-label={label} className="comp-row">
        {items.map(({ id, label: text }) => (
          <Tabs.Trigger key={id} value={id} className="button">
            {text}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {items.map(({ id }) => (
        <Tabs.Content key={id} value={id} className="activity-panel">
          {panels[id]}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
