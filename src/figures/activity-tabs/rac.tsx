import { Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import type { ActivityTabsProps } from "./types";

/** React Aria Components: APG tabs (arrow keys, Home/End, roving tabindex). */
export function ActivityTabs({ label, items, selected, onSelect, panels }: ActivityTabsProps) {
  return (
    <Tabs selectedKey={selected} onSelectionChange={(key) => onSelect(String(key))}>
      <TabList aria-label={label} className="comp-row">
        {items.map(({ id, label: text }) => (
          <Tab key={id} id={id} className="button">
            {text}
          </Tab>
        ))}
      </TabList>
      {items.map(({ id }) => (
        <TabPanel key={id} id={id} shouldForceMount className="activity-panel">
          {panels[id]}
        </TabPanel>
      ))}
    </Tabs>
  );
}
