import { useEffect, useId, useRef, useState } from "react";

const STEPS = ["Predict", "Run it", "Inspect", "Reflect"];

/** A small working example, not a second scored check or invented progress. */
export function LessonStepper() {
  const id = useId();
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusNextHeading = useRef(false);
  const [prediction, setPrediction] = useState<"rules" | "learned" | null>(null);
  const [left, setLeft] = useState("24");
  const [right, setRight] = useState("17");
  const [ran, setRan] = useState(false);
  const values = [left, right].map(Number);
  const valid = left.trim() !== "" && right.trim() !== "" && values.every((n) => Number.isFinite(n) && Math.abs(n) <= 9999);

  useEffect(() => {
    if (!focusNextHeading.current) return;
    focusNextHeading.current = false;
    heading.current?.focus();
  }, [step]);

  const goTo = (next: number) => {
    if (next === step) return;
    focusNextHeading.current = true;
    setStep(next);
  };

  return (
    <section className="lesson-stepper" aria-labelledby={`${id}-title`}>
      <div className="lesson-stepper__intro">
        <p className="mono">A working example</p>
        <h2 id={`${id}-title`}>See a learning loop in action.</h2>
        <p>Start with a calculator. Make a prediction, try the operation, and inspect what happened.</p>
        <ol className="lesson-stepper__steps" aria-label="Example steps">
          {STEPS.map((label, index) => (
            <li key={label} data-active={step === index || undefined}>
              <button type="button" aria-current={step === index ? "step" : undefined} disabled={index > step} onClick={() => goTo(index)}>
                <span className="lesson-stepper__number mono">{index + 1}</span><span>{label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="lesson-stepper__canvas">
        <p className="mono">{step + 1} / {STEPS.length} · {STEPS[step]}</p>
        {step === 0 && <>
          <h3 ref={heading} tabIndex={-1}>How does a calculator get 24 × 17?</h3>
          <p>Choose the explanation you would test.</p>
          <div className="comp-row" role="group" aria-label="Calculator prediction">
            <button type="button" className="button" aria-pressed={prediction === "rules"} onClick={() => setPrediction("rules")}>Written rules</button>
            <button type="button" className="button" aria-pressed={prediction === "learned"} onClick={() => setPrediction("learned")}>Learned examples</button>
          </div>
          <button type="button" className="button" data-variant="primary" disabled={!prediction} onClick={() => goTo(1)}>Test that prediction</button>
        </>}
        {step === 1 && <>
          <h3 ref={heading} tabIndex={-1}>Run the operation yourself.</h3>
          <div className="lesson-stepper__numbers">
            <label htmlFor={`${id}-left`}>First number<input id={`${id}-left`} type="number" min={-9999} max={9999} value={left} onChange={(event) => { setLeft(event.target.value); setRan(false); }} /></label>
            <span aria-hidden="true">×</span>
            <label htmlFor={`${id}-right`}>Second number<input id={`${id}-right`} type="number" min={-9999} max={9999} value={right} onChange={(event) => { setRight(event.target.value); setRan(false); }} /></label>
          </div>
          {!valid && <p>Enter two numbers between −9,999 and 9,999.</p>}
          <button type="button" className="button" disabled={!valid} onClick={() => setRan(true)}>Multiply</button>
          <p className="lesson-stepper__result mono" role="status">{ran && valid ? `${left} × ${right} = ${values[0]! * values[1]!}` : "Ready when you are."}</p>
          <button type="button" className="button" data-variant="primary" disabled={!ran || !valid} onClick={() => goTo(2)}>See the operation</button>
        </>}
        {step === 2 && <>
          <h3 ref={heading} tabIndex={-1}>One operation, with your numbers.</h3>
          <pre><code>Number(firstNumber) * Number(secondNumber)</code></pre>
          <p>The browser executes this multiplication expression. The result changes when the inputs change; the operation stays fixed.</p>
          <p>Your prediction: <strong>{prediction === "rules" ? "written rules" : "learned examples"}</strong>.</p>
          <button type="button" className="button" data-variant="primary" onClick={() => goTo(3)}>Reflect on the result</button>
        </>}
        {step === 3 && <>
          <h3 ref={heading} tabIndex={-1}>What would count as learning?</h3>
          <p>This calculator follows written instructions. A trained spam filter instead adjusts from labeled examples. In a lesson, you can inspect the mechanism behind each behavior.</p>
          <p className="lesson-stepper__note">This example adds no XP. The warm-up below records your first answers and confidence.</p>
          <div className="comp-row"><a className="button" data-variant="primary" href="#try-title">Try the warm-up</a><button type="button" className="button" onClick={() => { goTo(0); setPrediction(null); setRan(false); }}>Replay example</button></div>
        </>}
      </div>
    </section>
  );
}
