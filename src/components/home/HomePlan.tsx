import { useEffect, useState, useSyncExternalStore } from "react";
import { useMineProgressEvents } from "../../core/client-store";
import { SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { PACES, planPath, readLearningPlan, subscribeLearningPlan, timeLeft, weekendDailyTarget, weekendStatus } from "../../core/onboarding";
import { completion } from "../../core/selectors";

type Lesson = { id: string; section: Section };

function TokenTile({ mood }: { mood: ReturnType<typeof weekendStatus>["mood"] }) {
  // Placeholder for the teammate's hand-drawn token tile.
  const mouth = mood === "calm" ? "M16 25q4 4 8 0" : mood === "angry" ? "M16 27q4-4 8 0" : "M17 26h6";
  return (
    <svg className="home-plan__token" viewBox="0 0 44 44" aria-hidden="true">
      <rect x="8" y="8" width="28" height="30" rx="6" fill="var(--rule-strong)" />
      <rect x="5" y="5" width="28" height="30" rx="6" fill="var(--accent-wash)" stroke="currentColor" strokeWidth="1.5" />
      <path d="M13 18v2m12-2v2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {mood === "angry" && <path d="m11 14 5 2m11-2-5 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
      {mood === "impatient" && <path d="M23 14h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
      <path d={mouth} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" transform="translate(-1 0)" />
    </svg>
  );
}

export function HomePlan({ path }: { path: Lesson[] }) {
  const events = useMineProgressEvents();
  const plan = useSyncExternalStore(subscribeLearningPlan, readLearningPlan, () => null);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!plan) return;
    const refreshNow = () => setNow(Date.now());
    const interval = window.setInterval(refreshNow, plan.deadline !== null ? 15_000 : 60_000);
    window.addEventListener("pageshow", refreshNow);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("pageshow", refreshNow);
    };
  }, [plan]);

  if (!plan) return null;

  const midnight = new Date(now).setHours(0, 0, 0, 0);
  const counts = completion(events, path);
  const earlier = completion(events.filter(({ at }) => at < midnight), path);
  const next = planPath(path, plan.start).find(({ section }) => earlier[section].done < earlier[section].total);
  const done = Object.values(counts).reduce((sum, count) => sum + count.done, 0);
  const doneToday = done - Object.values(earlier).reduce((sum, count) => sum + count.done, 0);
  const complete = done === path.length;
  const weekend = plan.deadline !== null ? weekendStatus(plan.deadline, now, done, path.length) : null;
  const sectionDone = next && counts[next.section].done === counts[next.section].total;
  let goal = "Today: one lesson or a few puzzles";

  if (complete) goal = "Course complete";
  else if (plan.pace === "ten-minute" && doneToday > 0) goal = "You reached today's lesson goal";
  else if (plan.deadline !== null) {
    const target = weekendDailyTarget(plan.deadline, now, path.length - done + doneToday);
    goal = doneToday >= target
      ? "You reached today's lesson goal"
      : `Today's goal: finish ${target} ${target === 1 ? "lesson" : "lessons"}`;
  } else if (plan.pace === "hour" && next) {
    goal = sectionDone ? "You reached today's section goal" : `Today's goal: finish ${SECTION_INFO[next.section].name}`;
  }

  const deadline = plan.deadline !== null
    ? new Intl.DateTimeFormat(undefined, { weekday: "long", month: "short", day: "numeric" }).format(plan.deadline)
    : null;

  return (
    <div className="home-plan">
      {weekend && <TokenTile mood={weekend.mood} />}
      <div>
        <p className="home-plan__label"><strong>Your plan</strong><span>{PACES[plan.pace].label}</span></p>
        <p className="home-plan__goal">{goal}</p>
        {weekend && !complete && (
          <p className="home-plan__deadline" title={deadline ? `${deadline} at 23:59 (local time)` : undefined}>
            {timeLeft(weekend.remaining)} <span aria-hidden="true">·</span> {done} / {path.length} lessons
          </p>
        )}
      </div>
      <a href="/start/" className="home-plan__edit" aria-label="Edit your learning plan">Edit</a>
    </div>
  );
}
