/**
 * Get started (/start/): the intake. One question per screen (grade, pathway,
 * goals, AI use, math, pace), a five-question quick check, then the path the
 * engine built. The answers are recorded as one `profile.set` event; the
 * engine decides the order of lessons from it.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight } from "lucide-react";
import type { AiUse, Depth, Goal, Grade, MathComfort, Pathway } from "../../core/contracts/vocab";
import { AI_USE, DEPTHS, GOALS, MATH_COMFORT, PATHWAYS } from "../../core/contracts/vocab";
import type { PlacementItem } from "../../core/contracts/placement";
import { getClientStore, useMineProgressEvents } from "../../core/client-store";
import { PATHWAY_INFO } from "../../core/engine/catalog";
import { pageCatalog } from "../../core/engine/client";
import { latestProfile } from "../../core/engine/knowledge";
import {
  createLearningPlan, PACES, readLearningPlan, saveLearningPlan, subscribeLearningPlan, type Pace,
} from "../../core/onboarding";
import { Button } from "../ui/button";
import { switchDemo } from "../../core/demo-switch";
import { Choice } from "./choice";
import { Placement, pickItem } from "./Placement";
import { Reveal } from "./Reveal";

const STEP_COUNT = 8;
const TITLES = [
  "What grade are you in?",
  "What are you most interested in?",
  "What do you want from this course?",
  "How often do you use AI chatbots?",
  "How do you feel about math?",
  "How much do you want to know?",
  "How much time do you have?",
  "Quick check",
];

const GRADES: Grade[] = [9, 10, 11, 12];
const PATHWAY_DETAIL: Record<Pathway, string> = {
  code: "Software, security, data",
  science: "Medicine, biology, research",
  create: "Design, music, video, writing",
  business: "Money, marketing, running things",
  law: "Rules, rights, policy",
  build: "Engineering, farming, climate",
  teach: "Schools and how people learn",
  undecided: "We'll start with the basics.",
};
const PATHWAY_LABEL: Record<Pathway, string> = { ...Object.fromEntries(PATHWAYS.map((id) => [id, PATHWAY_INFO[id].label])) as Record<Pathway, string>, undecided: "Not sure yet" };
const GOAL_LABEL: Record<Goal, string> = {
  "how-it-works": "Understand how AI works",
  school: "Use AI well for school",
  judge: "Judge what AI changes for people",
  careers: "See how AI fits careers I'm interested in",
};
const AI_USE_LABEL: Record<AiUse, string> = { never: "Never", sometimes: "Sometimes", daily: "Most days" };
const MATH_LABEL: Record<MathComfort, string> = { low: "Math isn't my favorite", ok: "It's fine", high: "I like it" };
const DEPTH_INFO: Record<Depth, { label: string; detail: string }> = {
  quick: { label: "Just the main idea", detail: "Shorter lessons: the key idea and one try, no worked examples. Practice only when you need it." },
  standard: { label: "The full lesson", detail: "Every step: the idea, a worked example, then a try." },
  deep: { label: "Everything, including the extras", detail: "The full lesson with every extra open, How this works shown, more practice, and math-heavy lessons on your path." },
};

interface Draft {
  grade: Grade;
  pathway: Pathway;
  goals: Goal[];
  aiUse: AiUse;
  coded: boolean;
  math: MathComfort;
  depth: Depth;
  pace: Pace;
}

function recordProfile(profile: Omit<Draft, "pace">) {
  getClientStore().record({ type: "profile.set", at: Date.now(), ...profile });
}

export function Onboarding() {
  const events = useMineProgressEvents();
  const previousPlan = useSyncExternalStore(subscribeLearningPlan, readLearningPlan, () => null);
  const before = latestProfile(events);
  const [edits, setEdits] = useState<Partial<Draft>>({});
  const [step, setStep] = useState(0);
  const [first, setFirst] = useState<PlacementItem | null>(null);
  const recorded = useRef<string | null>(null);
  const focusHeading = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const answers: Partial<Draft> = {
    grade: before?.grade, pathway: before?.pathway, goals: before?.goals, aiUse: before?.aiUse, coded: before?.coded, math: before?.math,
    depth: before?.depth ?? "standard",
    pace: previousPlan?.pace ?? "ten-minute", ...edits,
  };
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setEdits((e) => ({ ...e, [key]: value }));

  useEffect(() => {
    if (focusHeading.current) {
      focusHeading.current = false;
      heading.current?.focus();
    }
  }, [step]);

  function goTo(n: number) {
    focusHeading.current = true;
    setStep(n);
  }

  const complete = [
    answers.grade !== undefined,
    answers.pathway !== undefined,
    (answers.goals?.length ?? 0) > 0,
    answers.aiUse !== undefined,
    answers.math !== undefined,
    true,
    true,
  ];

  /** Save the profile and the pace, then open the quick check (or the path if there is none). */
  function finishQuestions() {
    const { grade, pathway, goals, aiUse, math, depth, pace } = answers as Draft;
    const coded = answers.coded ?? false;
    const key = JSON.stringify([grade, pathway, goals, aiUse, coded, math, depth]);
    if (recorded.current !== key) {
      recorded.current = key;
      recordProfile({ grade, pathway, goals, aiUse, coded, math, depth });
    }
    saveLearningPlan(createLearningPlan({ pace, start: "beginning" }, new Date(), previousPlan));
    const catalog = pageCatalog();
    const item = catalog && catalog.placement.length > 0 ? pickItem(catalog, []) : null;
    setFirst(item);
    goTo(item ? 7 : 8);
  }

  /** TSA demo: leave the intake for the returning student's account and path. */
  function backToReturning() {
    if (getClientStore().hasOwnWork() && !window.confirm("Switch to the returning student? Your answers here will be replaced.")) return;
    // This page has no seeded week, so /path/ (which does) opens the returning
    // account from the demo link. Clearing first keeps it from asking twice.
    switchDemo("new");
    window.location.assign("/path/?demo=returning");
  }

  function toggleGoal(goal: Goal) {
    const current = answers.goals ?? [];
    set("goals", GOALS.filter((g) => (g === goal ? !current.includes(g) : current.includes(g))));
  }

  const catalog = pageCatalog();

  if (step === 8) {
    return (
      <div className="setup mx-auto flex w-full max-w-[32rem] flex-col gap-8" data-ui>
        <Reveal events={events} />
      </div>
    );
  }

  return (
    <div className="setup mx-auto flex w-full max-w-[32rem] flex-col gap-8" data-ui>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Step {step + 1} of {STEP_COUNT}</p>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={STEP_COUNT} aria-valuenow={step + 1}>
          <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${((step + 1) / STEP_COUNT) * 100}%` }} />
        </div>
      </div>

      <h1 className="text-3xl font-bold tracking-[-0.025em] text-balance outline-none sm:text-4xl" tabIndex={-1} ref={heading}>{TITLES[step]}</h1>

      {step === 7 && catalog && first ? (
        <Placement catalog={catalog} first={first} onDone={() => goTo(8)} onSkip={() => goTo(8)} onBack={() => goTo(6)} />
      ) : (
        <>
          <div className="flex animate-fade-up flex-col gap-5" key={step}>
            {step === 0 && (
              <>
                <p className="text-muted-foreground">Your answers stay in this browser and only shape the order of lessons.</p>
                <fieldset className="grid grid-cols-2 gap-3">
                  <legend className="sr-only">Grade</legend>
                  {GRADES.map((g) => (
                    <Choice key={g} type="radio" name="grade" checked={answers.grade === g} onChange={() => set("grade", g)} label={`Grade ${g}`} />
                  ))}
                </fieldset>
              </>
            )}
            {step === 1 && (
              <fieldset className="flex flex-col gap-3">
                <legend className="sr-only">Pathway</legend>
                {PATHWAYS.map((id) => (
                  <Choice key={id} type="radio" name="pathway" checked={answers.pathway === id} onChange={() => set("pathway", id)}
                    label={PATHWAY_LABEL[id]} detail={PATHWAY_DETAIL[id]} />
                ))}
              </fieldset>
            )}
            {step === 2 && (
              <fieldset className="flex flex-col gap-3">
                <legend className="mb-1 text-muted-foreground">Pick one or more.</legend>
                {GOALS.map((g) => (
                  <Choice key={g} type="checkbox" name="goals" checked={answers.goals?.includes(g) ?? false} onChange={() => toggleGoal(g)} label={GOAL_LABEL[g]} />
                ))}
              </fieldset>
            )}
            {step === 3 && (
              <>
                <fieldset className="flex flex-col gap-3">
                  <legend className="sr-only">How often you use AI chatbots</legend>
                  {AI_USE.map((u) => (
                    <Choice key={u} type="radio" name="ai-use" checked={answers.aiUse === u} onChange={() => set("aiUse", u)} label={AI_USE_LABEL[u]} />
                  ))}
                </fieldset>
                <Choice type="checkbox" name="coded" checked={answers.coded ?? false} onChange={() => set("coded", !(answers.coded ?? false))} label="I've written code before" />
              </>
            )}
            {step === 4 && (
              <fieldset className="flex flex-col gap-3">
                <legend className="sr-only">Math comfort</legend>
                {MATH_COMFORT.map((m) => (
                  <Choice key={m} type="radio" name="math" checked={answers.math === m} onChange={() => set("math", m)} label={MATH_LABEL[m]} />
                ))}
              </fieldset>
            )}
            {step === 5 && (
              <fieldset className="flex flex-col gap-3">
                <legend className="sr-only">Lesson length</legend>
                {DEPTHS.map((d) => (
                  <Choice key={d} type="radio" name="depth" checked={answers.depth === d} onChange={() => set("depth", d)} label={DEPTH_INFO[d].label} detail={DEPTH_INFO[d].detail} />
                ))}
              </fieldset>
            )}
            {step === 6 && (
              <fieldset className="flex flex-col gap-3">
                <legend className="sr-only">Study pace</legend>
                {(Object.entries(PACES) as [Pace, (typeof PACES)[Pace]][]).map(([value, item]) => (
                  <Choice key={value} type="radio" name="pace" checked={answers.pace === value} onChange={() => set("pace", value)} label={item.label} detail={item.detail} />
                ))}
              </fieldset>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              {step === 0
                ? <Button variant="ghost" onClick={backToReturning}>Back to returning student</Button>
                : <Button variant="ghost" onClick={() => goTo(step - 1)}>Back</Button>}
              {step < 6 ? (
                <Button disabled={!complete[step]} onClick={() => goTo(step + 1)}>Continue <ArrowRight aria-hidden="true" /></Button>
              ) : (
                <Button onClick={finishQuestions}>{pageCatalog()?.placement.length ? "Continue" : "See my path"} <ArrowRight aria-hidden="true" /></Button>
              )}
            </div>
            {step < 6 && !complete[step] && (
              <p className="text-right text-sm text-muted-foreground">Pick {step === 2 ? "at least one" : "one"} to continue.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
