import { useId, useState, type CSSProperties } from "react";
import { ANSWER_METHODS, TOOL_TASKS, filterTools, type ToolSpec } from "../../core/tool-catalog";

const ASSIGNMENT_RULES = [
  { id: "allowed", label: "AI allowed" },
  { id: "check", label: "AI for checking only" },
  { id: "none", label: "No AI" },
] as const;

const BY_HAND: Record<string, string> = {
  "study-from-notes": "Reread your notes. Write a practice question, answer it from memory, then find the line that backs you up.",
  "cited-search": "For a report on library hours, find the library’s notice yourself. Pick a line that answers your question and cite it in your report.",
  "general-chat": "For a club announcement, jot down the details readers need, then write your own first draft.",
  "math-verification": "Solve the equation on paper. Plug your result into the original equation and compare both sides.",
};

const CHECK_ONLY: Record<string, string> = {
  "study-from-notes": "Write your own answer first. Use the notebook to locate the passage that supports it.",
  "cited-search": "Find a source yourself first. Use cited search to cross-check the fact against another source.",
  "general-chat": "Write the club announcement yourself. Read it back to check that it gives the time and place.",
  "math-verification": "Solve it on paper first. Then compare your result with the solver’s.",
};

/**
 * T1: the tools laid out like a product comparison. Pick the job; the tools
 * built for it move to the front and are marked as a fit. Rows line up across
 * columns from 900px; on phones each tool is a card.
 */
export function ToolMatchmaker({ specs, initialTask }: { specs: ToolSpec[]; initialTask: string }) {
  const jobs = [...new Set(specs.map((tool) => tool.taskGroup))];
  const [task, setTask] = useState(jobs.includes(initialTask) ? initialTask : jobs[0]!);
  const [rule, setRule] = useState<(typeof ASSIGNMENT_RULES)[number]["id"]>("allowed");
  const [finePrint, setFinePrint] = useState(false);
  const group = useId();
  const fits = rule === "none" || (rule === "check" && task === "general-chat") ? [] : filterTools(specs, task);
  const ordered = [...fits, ...specs.filter((tool) => !fits.includes(tool))];
  const jobLabel = TOOL_TASKS[task]?.label ?? task;

  return (
    <div className="mm">
      <fieldset className="mm__rules">
        <legend className="mm__legend">Assignment rule</legend>
        {ASSIGNMENT_RULES.map(({ id, label }) => (
          <label key={id} className="mm__job">
            <input type="radio" name={`${group}-rule`} value={id} checked={rule === id} onChange={() => setRule(id)} />
            <span className="mm__job-name">{label}</span>
          </label>
        ))}
      </fieldset>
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
        <div className="mm__status" role="status">
          {rule === "none" ? (
            <p><strong>Use no AI.</strong> {BY_HAND[task]}</p>
          ) : rule === "check" ? (
            <p><strong>Do the work yourself first.</strong> {CHECK_ONLY[task]}</p>
          ) : (
            <p><strong>{fits.length} of {specs.length}</strong> {fits.length === 1 ? "tool is" : "tools are"} built for "{jobLabel}".</p>
          )}
        </div>
        <button type="button" className="button mm__toggle" aria-expanded={finePrint} aria-controls={`${group}-grid`} onClick={() => setFinePrint((open) => !open)}>
          {finePrint ? "Hide access, privacy and sources" : "Show access, privacy and sources"}
        </button>
      </div>

      <div id={`${group}-grid`} className="mm__grid" style={{ "--mm-cols": specs.length } as CSSProperties} data-fine-print={finePrint || undefined} data-rule={rule}>
        {ordered.map((tool) => {
          const fit = fits.includes(tool);
          let badge = "Built for another job";
          if (rule === "none" || (rule === "check" && task === "general-chat")) badge = "Not for this assignment";
          else if (fit) badge = rule === "check" ? "For checking only" : "✓ Fits this job";
          const [, bestUse = tool.bestForSchool, eligibility = ""] = tool.bestForSchool.match(/^(.+?\.) (.+)$/) ?? [];
          return (
            <article key={tool.name} className="mm__tool" data-fit={fit || undefined}>
              <header className="mm__cell mm__name">
                <span className="mm__badge">{badge}</span>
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
