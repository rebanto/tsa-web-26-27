/**
 * Get started (/start/): two quick choices, pace and starting point, saved as
 * the learning plan. Then the one filled button opens the first lesson.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Check } from "lucide-react";
import type { Section } from "../../core/contracts/vocab";
import { useMineProgressEvents } from "../../core/client-store";
import {
  nextLesson, createLearningPlan, PACES, readLearningPlan, saveLearningPlan, subscribeLearningPlan,
  type OnboardingChoices, type Pace,
} from "../../core/onboarding";
import { Button, buttonVariants } from "../ui/button";
import { cn } from "@/lib/utils";

const STEPS = ["Pace", "Starting point"];
const STEP_TITLES = ["How long do you want to study?", "Where do you want to start?"];
const START_OPTIONS = [
  { value: "beginning", label: "Start with Fundamentals", detail: "Learn how AI works in Fundamentals." },
  { value: "tools", label: "Start with Tools", detail: "Start here if you know the basics and want to try AI tools." },
] as const;

const option = "flex min-h-14 cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-4 transition-colors duration-[120ms] hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary-wash has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring active:scale-[0.98]";
const radio = "mt-1 size-4 shrink-0 accent-[var(--primary)]";

interface Props {
  path: { id: string; section: Section; url: string }[];
}

export function Onboarding({ path }: Props) {
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState<OnboardingChoices | null>(null);
  const previous = useSyncExternalStore(subscribeLearningPlan, readLearningPlan, () => null);
  const { pace, start } = choices ?? previous ?? { pace: "ten-minute", start: "beginning" };
  const events = useMineProgressEvents();
  const next = nextLesson(path, events, { start });
  const focusHeading = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusHeading.current) {
      focusHeading.current = false;
      heading.current?.focus();
    }
  }, [step]);

  function goToStep(n: number) {
    focusHeading.current = true;
    setStep(n);
  }

  return (
    <div className="setup mx-auto flex w-full max-w-[32rem] flex-col gap-8" data-ui>
      <div className="flex flex-col gap-3">
        <ol className="flex gap-2" aria-label="Setup steps">
          {STEPS.map((label, index) => (
            <li key={label} className="flex flex-1 flex-col gap-2" aria-current={index === step ? "step" : undefined}>
              <span className={cn("h-1.5 rounded-full bg-muted transition-colors duration-200", index <= step && "bg-primary")} aria-hidden="true" />
              <span className={cn("flex items-center gap-1 text-sm", index === step ? "font-semibold text-foreground" : "text-muted-foreground")}>
                {index < step && <Check className="size-3.5" aria-hidden="true" />}{label}
                {index < step && <span className="sr-only">, done</span>}
              </span>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-foreground">Step {step + 1} of {STEPS.length}</p>
      </div>

      <div className="flex animate-fade-up flex-col gap-5" key={step}>
        <h1 id="setup-question" className="text-3xl font-bold tracking-[-0.025em] text-balance outline-none sm:text-4xl" tabIndex={-1} ref={heading}>{STEP_TITLES[step]}</h1>
        {step === 0 && (
          <fieldset className="flex flex-col gap-3" aria-labelledby="setup-question">
            {(Object.entries(PACES) as [Pace, (typeof PACES)[Pace]][]).map(([value, item]) => (
              <label key={value} className={option} htmlFor={`${value}-pace`} aria-label={item.label}>
                <input className={radio} id={`${value}-pace`} aria-describedby={`${value}-detail`} type="radio" name="pace" value={value} checked={pace === value}
                  onChange={() => setChoices({ pace: value, start })} />
                <span className="flex flex-col gap-0.5">
                  <span className="font-semibold">{item.label}</span>
                  <span id={`${value}-detail`} className="text-sm text-muted-foreground">{item.detail}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        {step === 1 && (
          <fieldset className="flex flex-col gap-3" aria-labelledby="setup-question">
            {START_OPTIONS.map(({ value, label, detail }) => (
              <label key={value} className={option}>
                <input className={radio} type="radio" name="start" value={value} checked={start === value}
                  aria-labelledby={`${value}-start-name`} aria-describedby={`${value}-start-detail`}
                  onChange={() => setChoices({ pace, start: value })} />
                <span className="flex flex-col gap-0.5">
                  <span id={`${value}-start-name`} className="font-semibold">{label}</span>
                  <span id={`${value}-start-detail`} className="text-sm text-muted-foreground">{detail}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        {step === 0
          ? <a className={buttonVariants({ variant: "ghost" })} href="/">Back to home</a>
          : <Button variant="ghost" onClick={() => goToStep(step - 1)}>Back</Button>}
        {step < STEPS.length - 1 ? (
          <Button onClick={() => goToStep(step + 1)}>Continue <ArrowRight aria-hidden="true" /></Button>
        ) : (
          <a className={buttonVariants()} href={next?.url ?? "/profile/"}
            onClick={() => saveLearningPlan(createLearningPlan({ pace, start }, new Date(), previous))}>
            {next ? "Start learning" : "See progress"} <ArrowRight aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}
