import { useId, useState, type CSSProperties } from "react";
import { ANSWER_METHODS, TOOL_TASKS, type ToolSpec } from "../../core/tool-catalog";

/**
 * T1: the tools laid out like a product comparison. Pick the job; the tools
 * built for it move to the front and are marked as a fit. Rows line up across
 * columns from 900px; on phones each tool is a card.
 */
export function ToolMatchmaker({ specs, initialTask }: { specs: ToolSpec[]; initialTask: string }) {
  const jobs = [...new Set(specs.map((tool) => tool.taskGroup))];
  const [task, setTask] = useState(jobs.includes(initialTask) ? initialTask : jobs[0]!);
  const [finePrint, setFinePrint] = useState(false);
  const group = useId();
  const fits = specs.filter((tool) => tool.taskGroup === task);
  const ordered = [...fits, ...specs.filter((tool) => tool.taskGroup !== task)];
  const jobLabel = TOOL_TASKS[task]?.label ?? task;

  return (
    <div className="mm">
      <fieldset className="mm__jobs">
        <legend className="mm__legend">I need to…</legend>
        {jobs.map((job) => (
          <label key={job} className="mm__job">
            <input type="radio" name={`${group}-job`} value={job} checked={task === job} onChange={() => setTask(job)} />
            <span className="mm__job-name">{TOOL_TASKS[job]?.label ?? job}</span>
            <span className="mm__job-what">{TOOL_TASKS[job]?.description}</span>
          </label>
        ))}
      </fieldset>

      <div className="mm__bar">
        <p className="mm__status" role="status">
          <strong>{fits.length} of {specs.length}</strong> {specs.length === 1 ? "tool" : "tools"} {fits.length === 1 ? "is" : "are"} built for "{jobLabel}".
        </p>
        <button type="button" className="button mm__toggle" aria-expanded={finePrint} aria-controls={`${group}-grid`} onClick={() => setFinePrint((open) => !open)}>
          {finePrint ? "Hide access, privacy and sources" : "Show access, privacy and sources"}
        </button>
      </div>

      <div id={`${group}-grid`} className="mm__grid" style={{ "--mm-cols": specs.length } as CSSProperties} data-fine-print={finePrint || undefined}>
        {ordered.map((tool) => {
          const fit = tool.taskGroup === task;
          const [, bestUse = tool.bestForSchool, eligibility = ""] = tool.bestForSchool.match(/^(.+?\.) (.+)$/) ?? [];
          return (
            <article key={tool.name} className="mm__tool" data-fit={fit || undefined}>
              <header className="mm__cell mm__name">
                <span className="mm__badge">{fit ? "✓ Fits this job" : "Built for another job"}</span>
                <h3>{tool.name}</h3>
              </header>
              <div className="mm__cell">
                <span className="mm__label">How it answers</span>
                <p>{ANSWER_METHODS[tool.answerMethod] ?? tool.answerMethod}</p>
              </div>
              <div className="mm__cell">
                <span className="mm__label">Best school use</span>
                <p>{bestUse}</p>
              </div>
              <div className="mm__cell mm__verify">
                <span className="mm__label">How to verify</span>
                <p>{tool.citations}</p>
              </div>
              <div className="mm__cell mm__fine">
                <span className="mm__label">Access and cost</span>
                <p>{tool.freeTier} {eligibility}</p>
              </div>
              <div className="mm__cell mm__fine">
                <span className="mm__label">Privacy</span>
                <p>{tool.privacyNote}</p>
              </div>
              <div className="mm__cell mm__fine">
                <span className="mm__label">Sources · checked <time dateTime={tool.checkedOn}>{tool.checkedOn}</time></span>
                <ul className="mm__sources" aria-label={`Sources for ${tool.name}`}>
                  {Object.entries(tool.sources ?? {}).map(([label, id]) => (
                    <li key={label}><a href={`/references/#${id}`}>{label}</a></li>
                  ))}
                  {!tool.sources && <li><a href="/references/">Source registry</a></li>}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
