/**
 * WP2.1 Real implementations for the 6 shared figure compositions (360px first).
 * Replaces CompositionStub in LessonView while remaining usable on /dev/components/.
 */
import { useEffect, useRef, useState } from "react";
import type { Composition } from "../../core/contracts/lesson";

export interface CompositionViewProps {
  composition: Composition;
  config: Record<string, unknown>;
}

export function CompositionView({ composition, config }: CompositionViewProps) {
  switch (composition) {
    case "reveal-a-split":
      return <RevealASplit config={config} />;
    case "matched-pair":
      return <MatchedPair config={config} />;
    case "tap-to-mark":
      return <TapToMarkFigure config={config} />;
    case "drag-a-threshold":
      return <DragAThreshold config={config} />;
    case "case-fold":
      return <CaseFold config={config} />;
    case "annotated-specimen":
      return <AnnotatedSpecimen config={config} />;
  }
}

function RevealASplit({ config }: { config: Record<string, unknown> }) {
  const prompt =
    typeof config.prompt === "string"
      ? config.prompt
      : "Predict the top option, then reveal the full distribution.";
  const rawBars = Array.isArray(config.bars)
    ? (config.bars as Array<{ label: string; pct: number }>)
    : [
        { label: "Option A", pct: 62 },
        { label: "Option B", pct: 24 },
        { label: "Option C", pct: 14 },
      ];
  const [guess, setGuess] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="comp-box">
      <p className="comp-box__lead">{prompt}</p>
      <div className="comp-row" role="group" aria-label="Guess before revealing">
        {rawBars.map((b) => (
          <button
            key={b.label}
            type="button"
            className="button"
            aria-pressed={guess === b.label}
            onClick={() => setGuess(b.label)}
          >
            {b.label}
          </button>
        ))}
        <button
          type="button"
          className="button"
          data-variant="primary"
          disabled={!guess || revealed}
          onClick={() => setRevealed(true)}
        >
          Reveal split
        </button>
      </div>
      {revealed && (
        <ul className="split-bars">
          {rawBars.map((b) => (
            <li key={b.label} className="split-bar">
              <span className="split-bar__label">{b.label}</span>
              <span className="split-bar__track" aria-hidden="true">
                <span className="split-bar__fill" style={{ width: `${b.pct}%` }} />
              </span>
              <span className="mono">{b.pct}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MatchedPair({ config }: { config: Record<string, unknown> }) {
  const leftTitle = typeof config.leftTitle === "string" ? config.leftTitle : "Version A";
  const rightTitle = typeof config.rightTitle === "string" ? config.rightTitle : "Version B";
  const leftBody =
    typeof config.leftBody === "string" ? config.leftBody : "Baseline example.";
  const rightBody =
    typeof config.rightBody === "string" ? config.rightBody : "Improved example.";
  const [active, setActive] = useState<"left" | "right">("left");

  return (
    <div className="comp-box">
      <div className="pair-toggle">
        <button
          type="button"
          className="button"
          aria-pressed={active === "left"}
          onClick={() => setActive("left")}
        >
          {leftTitle}
        </button>
        <button
          type="button"
          className="button"
          aria-pressed={active === "right"}
          onClick={() => setActive("right")}
        >
          {rightTitle}
        </button>
      </div>
      <div className="pair-grid">
        <div className={`pair-card ${active === "left" ? "is-active" : ""}`}>
          <h4>{leftTitle}</h4>
          <p>{leftBody}</p>
        </div>
        <div className={`pair-card ${active === "right" ? "is-active" : ""}`}>
          <h4>{rightTitle}</h4>
          <p>{rightBody}</p>
        </div>
      </div>
    </div>
  );
}

function TapToMarkFigure({ config }: { config: Record<string, unknown> }) {
  const rawItems = Array.isArray(config.items)
    ? config.items.map((x) => (typeof x === "string" ? x : String(x)))
    : ["Sample item A", "Sample item B"];
  const [marked, setMarked] = useState<number[]>([]);

  const toggle = (idx: number) => {
    setMarked((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
    );
  };

  return (
    <div className="comp-box">
      <p className="comp-box__lead">Tap items to mark or group them.</p>
      <div className="comp-row">
        {rawItems.map((item, idx) => (
          <button
            key={item}
            type="button"
            className="segment-btn"
            aria-pressed={marked.includes(idx)}
            onClick={() => toggle(idx)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

function DragAThreshold({ config }: { config: Record<string, unknown> }) {
  const points = Array.isArray(config.points)
    ? (config.points as number[])
    : [15, 28, 42, 55, 70, 88];
  const [threshold, setThreshold] = useState<number>(50);
  const above = points.filter((p) => p >= threshold).length;

  return (
    <div className="comp-box">
      <label className="slider">
        <span>
          Decision threshold: <strong className="mono">{threshold}</strong>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
        />
      </label>
      <div className="comp-row">
        <button
          type="button"
          className="button"
          onClick={() => setThreshold((t) => Math.max(0, t - 5))}
        >
          −5
        </button>
        <button
          type="button"
          className="button"
          onClick={() => setThreshold((t) => Math.min(100, t + 5))}
        >
          +5
        </button>
        <span className="small muted">
          {above} of {points.length} examples pass threshold
        </span>
      </div>
    </div>
  );
}

interface CaseStep {
  heading: string;
  fact: string;
}

function CaseFold({ config }: { config: Record<string, unknown> }) {
  const steps: CaseStep[] = Array.isArray(config.steps)
    ? (config.steps as CaseStep[])
    : [
        { heading: "Step 1", fact: "Initial claim is presented." },
        { heading: "Step 2", fact: "Additional context changes the picture." },
      ];
  const [visibleCount, setVisibleCount] = useState(1);
  const latestFact = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (visibleCount > 1) latestFact.current?.focus();
  }, [visibleCount]);

  return (
    <div className="comp-box case-fold">
      <ol className="case-timeline">
        {steps.slice(0, visibleCount).map((s, idx) => (
          <li key={s.heading} className="case-timeline__item">
            <p className="case-timeline__step">Fact {idx + 1} of {steps.length}</p>
            <h2 className="case-timeline__heading" tabIndex={-1} ref={idx === visibleCount - 1 ? latestFact : undefined}>{s.heading}</h2>
            <p>{s.fact}</p>
          </li>
        ))}
      </ol>
      <div className="case-fold__actions">
        <p className="small muted" role="status">{visibleCount} of {steps.length} facts shown</p>
        {visibleCount < steps.length && (
        <button
          type="button"
          className="button"
          data-variant="primary"
          onClick={() => setVisibleCount((c) => Math.min(steps.length, c + 1))}
        >
          Reveal next fact
        </button>
        )}
      </div>
    </div>
  );
}

interface ToolSpec {
  name: string;
  taskGroup: string;
  answerMethod: string;
  bestForSchool: string;
  freeTier: string;
  citations: string;
  privacyNote: string;
  checkedOn: string;
}

const TOOL_METHODS: Record<string, string> = {
  "looks-up-with-citations": "Looks up and cites",
  generates: "Generates",
  calculates: "Calculates",
};

const CHECK_NEEDS = [
  { method: "generates", label: "Wording" },
  { method: "looks-up-with-citations", label: "A source" },
  { method: "calculates", label: "The math" },
];

function AnnotatedSpecimen({ config }: { config: Record<string, unknown> }) {
  const specs = Array.isArray(config.specs) ? (config.specs as ToolSpec[]) : null;
  const [filter, setFilter] = useState<string | null>(null);

  if (!specs) {
    return (
      <div className="comp-box">
        <p className="comp-box__lead">
          {typeof config.sample === "string"
            ? config.sample
            : "Annotated specimen ready for lesson data."}
        </p>
      </div>
    );
  }

  const methods = new Set(specs.map((tool) => tool.answerMethod));
  const options = CHECK_NEEDS.filter(({ method }) => methods.has(method));
  const matching = specs.filter((tool) => tool.answerMethod === filter);

  return (
    <div className="comp-box tool-guide">
      <h2 className="tool-guide__heading">What do you need to check?</h2>
      <div className="comp-row tool-guide__filter" role="group" aria-label="What do you need to check?">
        {options.map(({ method, label }) => (
          <button
            key={method}
            type="button"
            className="button"
            aria-pressed={filter === method}
            onClick={() => setFilter(method)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="tool-guide__matches" aria-live="polite">
        {matching.length > 0 && (
          <ul>
            {matching.map((tool) => (
              <li key={tool.name}>
                <strong>{tool.name}</strong>
                <span>{tool.bestForSchool.split(/(?<=\.)\s+/, 1)[0]} {tool.citations}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Cards on phone (360px), structured table from 900px up */}
      <ul className="spec-cards">
        {specs.map((tool) => (
          <li key={tool.name} className="spec-card">
            <details className="disclosure">
              <summary className="spec-card__head">
                <span>
                  <strong>{tool.name}</strong>
                  <span className="small muted">{TOOL_METHODS[tool.answerMethod] ?? tool.answerMethod} · Checked <time dateTime={tool.checkedOn}>{tool.checkedOn}</time></span>
                </span>
              </summary>
              <dl className="spec-card__facts">
                <div><dt>School use</dt><dd>{tool.bestForSchool}</dd></div>
                <div><dt>Free tier</dt><dd>{tool.freeTier}</dd></div>
                <div><dt>Citations</dt><dd>{tool.citations}</dd></div>
                <div><dt>Privacy</dt><dd>{tool.privacyNote}</dd></div>
              </dl>
            </details>
          </li>
        ))}
      </ul>

      <details className="disclosure spec-table-wrap">
        <summary>Compare all tools</summary>
        <table className="table spec-table">
          <thead>
            <tr>
              <th scope="col">Tool</th>
              <th scope="col">How it answers</th>
              <th scope="col">Best school use</th>
              <th scope="col">Free tier &amp; citations</th>
              <th scope="col">Privacy &amp; date</th>
            </tr>
          </thead>
          <tbody>
            {specs.map((tool) => (
              <tr key={tool.name}>
                <th scope="row">{tool.name}</th>
                <td>{TOOL_METHODS[tool.answerMethod] ?? tool.answerMethod}</td>
                <td>{tool.bestForSchool}</td>
                <td>
                  <p>{tool.freeTier}</p>
                  <p>{tool.citations}</p>
                </td>
                <td>
                  <p>{tool.privacyNote}</p>
                  <p className="spec-card__checked">Checked <time dateTime={tool.checkedOn}>{tool.checkedOn}</time></p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
