import type { ReactNode } from "react";

/** Experiment (design audit 2026-11-24): the same activity switch built four ways. */
export interface ActivityTabsProps {
  label: string;
  items: readonly { id: string; label: string }[];
  selected: string;
  onSelect: (id: string) => void;
  /** Every panel stays mounted so a figure keeps its state when you switch. */
  panels: Record<string, ReactNode>;
}
