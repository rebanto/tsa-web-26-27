import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Section } from "../../core/contracts/vocab";
import { useMineProgressEvents } from "../../core/client-store";
import {
  nextLesson, createLearningPlan, PACES, readLearningPlan, saveLearningPlan, subscribeLearningPlan,
  type OnboardingChoices, type Pace,
} from "../../core/onboarding";

const STEPS = ["Time budget", "Starting point"];
const STEP_TITLES = ["How much time can you spend?", "Where do you want to start?"];
const START_OPTIONS = [
  { value: "beginning", label: "Start at the beginning", detail: "Learn how AI works in Fundamentals." },
  { value: "tools", label: "I know the basics", detail: "Start with the first Tools & Techniques lesson." },
] as const;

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

  function goToStep(next: number) {
    focusHeading.current = true;
    setStep(next);
  }

  return (
    <div className="setup">
      <aside className="setup__rail" aria-label="Setup progress">
        <p className="setup__rail-title">Your learning plan</p>
        <ol className="setup__steps">
          {STEPS.map((label, index) => (
            <li key={label} aria-current={index === step ? "step" : undefined} data-done={index < step || undefined}>
              <span className="setup__step-marker" aria-hidden="true">{index < step ? "✓" : index + 1}</span>
              {label}
              {index < step && <span className="visually-hidden">, completed</span>}
            </li>
          ))}
        </ol>
      </aside>
      <div className="setup__panel">
        <p className="setup__step-count">Step {step + 1} of {STEPS.length}</p>
        <div className="setup__content" key={step}>
          <h1 id="setup-question" className="setup__title" tabIndex={-1} ref={heading}>{STEP_TITLES[step]}</h1>
          {step === 0 && (
            <fieldset className="setup__options" aria-labelledby="setup-question">
              {(Object.entries(PACES) as [Pace, (typeof PACES)[Pace]][]).map(([value, option]) => (
                <label key={value} className="setup__option" htmlFor={`${value}-pace`} aria-label={option.label}>
                  <input id={`${value}-pace`} aria-describedby={`${value}-detail`} type="radio" name="pace" value={value} checked={pace === value}
                    onChange={() => setChoices({ pace: value, start })} />
                  <span>
                    <strong>{option.label}</strong>
                    <span id={`${value}-detail`}>{option.detail}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          {step === 1 && (
            <fieldset className="setup__options" aria-labelledby="setup-question">
              {START_OPTIONS.map(({ value, label, detail }) => (
                <label key={value} className="setup__option">
                  <input type="radio" name="start" value={value} checked={start === value}
                    aria-labelledby={`${value}-start-name`} aria-describedby={`${value}-start-detail`}
                    onChange={() => setChoices({ pace, start: value })} />
                  <span><strong id={`${value}-start-name`}>{label}</strong><span id={`${value}-start-detail`}>{detail}</span></span>
                </label>
              ))}
            </fieldset>
          )}
        </div>
        <div className="setup__actions">
          {step === 0
            ? <a className="button button--quiet" href="/">Back to home</a>
            : <button className="button button--quiet" type="button" onClick={() => goToStep(step - 1)}>Back</button>}
          {step < STEPS.length - 1 ? (
            <button className="button button--primary setup__next" type="button" onClick={() => goToStep(step + 1)}>
              Continue <span aria-hidden="true">→</span>
            </button>
          ) : (
            <a className="button button--primary setup__next" href={next?.url ?? "/progress/"}
              onClick={() => saveLearningPlan(createLearningPlan({ pace, start }, new Date(), previous))}>
              {next ? "Start learning" : "See progress"} <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
