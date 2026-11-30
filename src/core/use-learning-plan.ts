/** The saved learning plan (pace) as a React hook. Small on purpose: Home and Profile load it up front. */
import { useSyncExternalStore } from "react";
import { readLearningPlan, subscribeLearningPlan } from "./onboarding";
import type { Section } from "./contracts/vocab";

export type ResumeEntry = { id: string; section: Section; title: string; url: string };

export function useLearningPlan() {
  return useSyncExternalStore(subscribeLearningPlan, readLearningPlan, () => null);
}
