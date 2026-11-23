import { useId, useState } from "react";
import { ANSWER_METHODS, filterTools, TOOL_TASKS, type ToolSpec } from "../../core/tool-catalog";

export function ToolBrowser({ specs }: { specs: ToolSpec[] }) {
  const id = useId();
  const [task, setTask] = useState("all");
  const [query, setQuery] = useState("");
  const categories = ["all", ...new Set(specs.map((tool) => tool.taskGroup))];
  const shown = filterTools(specs, task, query);

  return (
    <section className="tool-browser" aria-label="Browse AI tools by school task">
      <div className="tool-browser__search">
        <label htmlFor={`${id}-search`}>What are you working on?</label>
        <input id={`${id}-search`} type="search" value={query} placeholder="Search tools or school tasks" onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="tool-browser__layout">
        <div className="tool-browser__categories" role="group" aria-label="Filter by school task">
          {categories.map((category) => (
            <button key={category} type="button" aria-pressed={task === category} onClick={() => setTask(category)}>
              <span>{category === "all" ? "All school tasks" : TOOL_TASKS[category]?.label ?? category.replaceAll("-", " ")}</span>
              <span className="mono">{category === "all" ? specs.length : specs.filter((tool) => tool.taskGroup === category).length}</span>
            </button>
          ))}
          <p>Start with the task and your teacher&apos;s rules. A useful tool still needs checking.</p>
        </div>
        <div className="tool-browser__results">
          <p className="mono" role="status">{shown.length} {shown.length === 1 ? "tool" : "tools"} shown</p>
          {shown.length === 0 ? (
            <div className="tool-browser__empty">
              <h3>No tools match yet</h3>
              <p>Try another task or a shorter search.</p>
              <button type="button" className="button" onClick={() => { setQuery(""); setTask("all"); }}>Clear filters</button>
            </div>
          ) : shown.map((tool) => (
            <article key={tool.name} className="tool-browser__card">
              <div className="tool-browser__card-head">
                <h3>{tool.name}</h3>
                <span className="tool-browser__method">{ANSWER_METHODS[tool.answerMethod] ?? tool.answerMethod}</span>
              </div>
              <p>{tool.bestForSchool}</p>
              <dl className="tool-browser__facts">
                <div><dt>Access and cost</dt><dd>{tool.freeTier}</dd></div>
                <div><dt>How to verify</dt><dd>{tool.citations}</dd></div>
              </dl>
              <details><summary>Privacy and account details</summary><p>{tool.privacyNote === "—" ? "Privacy details have not been recorded for this row." : tool.privacyNote}</p></details>
              <p className="tool-browser__date mono">Checked {tool.checkedOn} · <a href="/references/">Source registry</a></p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
