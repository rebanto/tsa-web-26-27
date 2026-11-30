import { useSyncExternalStore } from "react";
import { useMineProgressEvents } from "../../core/client-store";
import { useEngineReady } from "../../core/engine/client";
import { needsLearningSetup, nextLesson, readLearningPlan, subscribeLearningPlan } from "../../core/onboarding";
import type { Section } from "../../core/contracts/vocab";

export type ResumeEntry = { id: string; section: Section; title: string; url: string };
export function useLearningPlan() {
  return useSyncExternalStore(subscribeLearningPlan, readLearningPlan, () => null);
}
export function CourseResume({ path, home = false }: { path: ResumeEntry[]; home?: boolean }) {
  const plan = useLearningPlan();
  const events = useMineProgressEvents();
  const next = nextLesson(path, events, plan, useEngineReady());
  const setup = home && needsLearningSetup(events, plan);
  return <a className={home ? "button button--primary home-hero__start" : "pz-link"} href={setup ? "/start/" : next?.url ?? "/profile/"}>
    {setup ? "Get started" : next ? `${home ? "Continue" : "Next lesson"}: ${next.title}` : "See your progress"} <span aria-hidden="true">→</span>
  </a>;
}
