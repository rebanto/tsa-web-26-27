import { useState } from "react";
import { ANSWER_METHODS, filterTools, TOOL_TASKS, type ToolSpec } from "../../core/tool-catalog";

export function ToolBrowser({ specs }: { specs: ToolSpec[] }) {
  const [task, setTask] = useState("all");
  const categories = ["all", ...new Set(specs.map((tool) => tool.taskGroup))];
  const shown = filterTools(specs, task);

  return (
    <section className="tool-browser" aria-label="Browse AI tools by school task">
      <div className="tool-browser__tasks" role="group" aria-label="Filter by school task">
        {categories.map((category) => (
          <button key={category} type="button" className="button" aria-pressed={task === category} onClick={() => setTask(category)}>
            {category === "all" ? "All tasks" : TOOL_TASKS[category]?.label ?? category.replaceAll("-", " ")}
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">
        {shown.length} {shown.length === 1 ? "tool" : "tools"} shown
      </p>
      {shown.length === 0 && <p>No tools are listed for this task.</p>}
      {shown.map((tool) => {
        // The catalog follows the school-use sentence with any eligibility details.
        const [, bestUse = tool.bestForSchool, eligibility] = tool.bestForSchool.match(/^(.+?\.) (.+)$/) ?? [];
        return (
          <article key={tool.name} className="tool-browser__row">
            <h3>{tool.name}</h3>
            <p className="tool-browser__method">{ANSWER_METHODS[tool.answerMethod] ?? tool.answerMethod}</p>
            <p>{bestUse}</p>
            <details>
              <summary>Access, privacy and sources<span className="visually-hidden"> for {tool.name}</span></summary>
              <dl className="tool-browser__facts">
                <div>
                  <dt>Access and cost</dt>
                  <dd>{tool.freeTier} {eligibility}</dd>
                </div>
                <div>
                  <dt>Privacy</dt>
                  <dd>{tool.privacyNote === "—" ? "Privacy details are unavailable for this tool." : tool.privacyNote}</dd>
                </div>
                <div><dt>How to verify</dt><dd>{tool.citations}</dd></div>
              </dl>
              <p className="tool-browser__date">Checked on <time dateTime={tool.checkedOn}>{tool.checkedOn}</time></p>
              <ul className="tool-browser__sources" aria-label={`Sources for ${tool.name}`}>
                {Object.entries(tool.sources ?? {}).map(([label, id]) => (
                  <li key={label}><a href={`/references/#${id}`}>{label}</a></li>
                ))}
                {!tool.sources && <li><a href="/references/">Source registry</a></li>}
              </ul>
            </details>
          </article>
        );
      })}
    </section>
  );
}
