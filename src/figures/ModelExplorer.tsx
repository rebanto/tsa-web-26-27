// cspell:ignore GPQA
import { useId, useState } from "react";
import "../styles/model-explorer.css";

const models = [
  { name: "GPT-5 mini (High)", input: 0.25, output: 2, speed: 66.45, quality: 82.3, context: 400_000, snapshot: "aa-gpt5-mini-snapshot" },
  { name: "GPT-5 nano (High)", input: 0.05, output: 0.4, speed: 45.02, quality: 71.2, context: 400_000, snapshot: "aa-gpt5-nano-snapshot" },
  { name: "GPT-4.1", input: 2, output: 8, speed: 1.76, quality: 66.3, context: 1_000_000, snapshot: "aa-gpt41-snapshot" },
  { name: "GPT-4.1 mini", input: 0.4, output: 1.6, speed: 1.81, quality: 65.0, context: 1_000_000, snapshot: "aa-gpt41-mini-snapshot" },
] as const;

const checkedOn = "2026-11-27";
const scienceSource = "openai-gpt5-developer-evaluations";
const priorities = [
  { metric: "input", label: "Cost · lowest input price" },
  { metric: "speed", label: "Speed · shortest wait" },
  { metric: "quality", label: "Quality · highest science score" },
  { metric: "context", label: "Context · largest window" },
] as const;
const metrics = [
  { key: "input", label: "Input / 1M tokens", format: (value: number) => `$${value.toFixed(2)}` },
  { key: "output", label: "Output / 1M tokens", format: (value: number) => `$${value.toFixed(2)}` },
  { key: "speed", label: "First answer token", format: (value: number) => `${value.toFixed(2)} s` },
  { key: "quality", label: "GPQA Diamond", format: (value: number) => `${value.toFixed(1)}%` },
  { key: "context", label: "Context (tokens)", format: (value: number) => value.toLocaleString("en-US") },
] as const;
type Priority = (typeof priorities)[number]["metric"];

export function ModelExplorer() {
  const id = useId();
  const [priority, setPriority] = useState<Priority>("input");
  const direction = priority === "input" || priority === "speed" ? 1 : -1;
  const sorted = models.toSorted((a, b) => direction * (a[priority] - b[priority]));
  const leaders = sorted.filter((model) => model[priority] === sorted[0]![priority]);

  return (
    <div className="model-explorer">
      <label htmlFor={id}>Task priority</label>
      <select id={id} className="input" value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
        {priorities.map(({ metric, label }) => <option key={metric} value={metric}>{label}</option>)}
      </select>
      <p>Figures checked on <time dateTime={checkedOn}>{checkedOn}</time>. Science scores come from OpenAI's 2025 release tests. Context limits are rounded as shown by Artificial Analysis. Prices are in US dollars.</p>
      <p className="visually-hidden" role="status">First in this ranking: {leaders.map(({ name }) => name).join(" and ")}.</p>
      <ul className="model-explorer__ranking" aria-label="Ranked models">
        {sorted.map((model) => {
          const rank = sorted.findIndex((other) => other[priority] === model[priority]) + 1;
          return (
            <li key={model.name}>
              <h3><span className="mono">{rank}.</span> {model.name}</h3>
              <dl>
                {metrics.map(({ key, label, format }) => (
                  <div key={key} data-priority={key === priority || undefined}>
                    <dt>{label}</dt>
                    <dd><a className="mono" href={`/references/#${key === "quality" ? scienceSource : model.snapshot}`}
                      aria-label={`${label} for ${model.name}: ${format(model[key])}. Source checked on ${checkedOn}.`}>
                      {format(model[key])}
                    </a></dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
