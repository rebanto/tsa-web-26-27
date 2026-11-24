import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  createLearningPlan, DEDICATION_LEVELS, PACES, readLearningPlan, saveLearningPlan, subscribeLearningPlan,
  suggestedPace, type Dedication, type OnboardingChoices, type Pace,
} from "../../core/onboarding";

const STEPS = ["Commitment", "Pace", "Starting point"];
const STEP_TITLES = ["How dedicated are you?", "Pick your pace", "Where do you want to start?"];
const LEVEL_LABELS: Record<Dedication, string> = {
  1: "Just curious",
  2: "A little at a time",
  3: "Ready to practice",
  4: "Ready to dig in",
  5: "All in",
};
const START_OPTIONS = [
  { value: "beginning", label: "Start from the beginning", detail: "Learn how AI works in Fundamentals." },
  { value: "tools", label: "I know the basics", detail: "Jump to the first lesson in Tools & Techniques." },
] as const;

interface Props {
  firstLesson: string;
  toolsLesson: string;
}

export function Onboarding({ firstLesson, toolsLesson }: Props) {
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState<OnboardingChoices | null>(null);
  const previous = useSyncExternalStore(subscribeLearningPlan, readLearningPlan, () => null);
  const { dedication, pace, start } = choices ?? previous ?? { dedication: 2, pace: suggestedPace(2), start: "beginning" };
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
            <>
              <p className="setup__description">Pick a level and we’ll suggest a pace.</p>
              <fieldset className="setup__scale" aria-labelledby="setup-question">
                <div className="setup__tiles">
                  {DEDICATION_LEVELS.map((level) => (
                    <label key={level} className="setup__level">
                      <input className="visually-hidden" type="radio" name="dedication" value={level}
                        aria-label={`${level} of 5, ${LEVEL_LABELS[level]}`}
                        checked={dedication === level} onChange={() => setChoices({ dedication: level, pace: suggestedPace(level), start })} />
                      <span className="setup__level-face">
                        <span className="setup__level-bars" aria-hidden="true">
                          {DEDICATION_LEVELS.map((bar) => <span key={bar} data-filled={bar <= level || undefined} />)}
                        </span>
                        {level}
                      </span>
                    </label>
                  ))}
                </div>
                <div className="setup__endpoints" aria-hidden="true"><span>Just curious</span><span>All in</span></div>
              </fieldset>
            </>
          )}
          {step === 1 && (
            <fieldset className="setup__options" aria-labelledby="setup-question">
              {(Object.entries(PACES) as [Pace, (typeof PACES)[Pace]][]).map(([value, option]) => (
                <label key={value} className="setup__option">
                  <input type="radio" name="pace" value={value} checked={pace === value}
                    onChange={() => setChoices({ dedication, pace: value, start })} />
                  <span>
                    <strong>{option.label}</strong>
                    <span>{option.detail}</span>
                  </span>
                  {suggestedPace(dedication) === value && <span className="setup__suggested">Suggested</span>}
                </label>
              ))}
            </fieldset>
          )}
          {step === 2 && (
            <fieldset className="setup__options" aria-labelledby="setup-question">
              {START_OPTIONS.map(({ value, label, detail }) => (
                <label key={value} className="setup__option">
                  <input type="radio" name="start" value={value} checked={start === value}
                    aria-labelledby={`${value}-start-name`} aria-describedby={`${value}-start-detail`}
                    onChange={() => setChoices({ dedication, pace, start: value })} />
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
            <a className="button button--primary setup__next" href={start === "tools" ? toolsLesson : firstLesson}
              onClick={() => saveLearningPlan(createLearningPlan({ dedication, pace, start }, new Date(), previous))}>
              Start learning <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
