// cspell:ignore IDX Pallen Firefly
import { useId, useState } from "react";
import "../styles/field-explorer.css";

const fields = [
  {
    label: "Biology & medicine",
    examples: [
      {
        title: "Predict a protein's shape",
        task: "AlphaFold estimates the 3D structure of a protein from its sequence.",
        check: "A researcher can compare the predicted shape with measurements from an experiment.",
        source: { id: "jumper-alphafold-2021", label: "Jumper et al., Nature (2021)" },
      },
      {
        title: "Screen images of the eye",
        task: "IDx-DR checks photos of the back of the eye for signs of a diabetes-related disease.",
        check: "The care team checks whether the patient fits the screen and arranges follow-up when the screen detects disease.",
        source: { id: "fda-idx-dr-2018", label: "FDA device review (2018)" },
      },
    ],
  },
  {
    label: "Art & design",
    examples: [
      {
        title: "Edit a photo for a client",
        task: "Designer Phil Pallen used Adobe Firefly to change a photo background for a client's site.",
        check: "The designer compares the result with the brief and looks for awkward edges, lighting or colors.",
        source: { id: "adobe-design-firefly-2023", label: "Adobe's interview with Phil Pallen (2023)" },
      },
    ],
  },
  {
    label: "Law",
    examples: [
      {
        title: "Sort documents for a case",
        task: "Lawyers use software to sort large sets of documents by whether they respond to a request.",
        check: "The lawyer checks whether the evidence answers the request and whether private material needs to be withheld.",
        source: { id: "aba-opinion-512", label: "American Bar Association, Formal Opinion 512 (2024)" },
      },
    ],
  },
  {
    label: "Journalism",
    examples: [
      {
        title: "Turn an interview into text",
        task: "The Associated Press allows AI to help transcribe interviews and translate text.",
        check: "Before publishing a quote, a reporter listens to the original and checks the words and their meaning in context.",
        source: { id: "ap-ai-newsroom-standards-2026", label: "Associated Press newsroom standards (2026)" },
      },
    ],
  },
  {
    label: "Software engineering",
    examples: [
      {
        title: "Suggest the next lines of code",
        task: "GitHub Copilot can suggest code as developers type.",
        check: "A developer reads the code and runs tests against what users need, including unusual inputs.",
        source: { id: "github-copilot-inline", label: "GitHub Copilot documentation" },
      },
    ],
  },
  {
    label: "Business",
    examples: [
      {
        title: "Help answer a customer",
        task: "At a software company studied by researchers, an AI assistant suggested replies and linked to help documents.",
        check: "The agent reads the customer's question and checks whether the suggested steps apply before sending a reply.",
        source: { id: "brynjolfsson-ai-at-work-2025", label: "Brynjolfsson et al., Quarterly Journal of Economics (2025)" },
      },
    ],
  },
] as const;

export function FieldExplorer() {
  const id = useId();
  const [field, setField] = useState(0);
  const selected = fields[field]!;

  return (
    <div className="field-explorer">
      <label htmlFor={id}>Pick a field</label>
      <select id={id} className="input" value={field} onChange={(event) => setField(Number(event.target.value))}>
        {fields.map(({ label }, i) => <option key={label} value={i}>{label}</option>)}
      </select>
      <p className="visually-hidden" role="status">{selected.examples.length} examples in {selected.label}</p>
      <div className="tool-browser__results">
        {selected.examples.map(({ title, task, check, source }) => (
          <article className="tool-browser__row" key={title}>
            <h3>{title}</h3>
            <p>{task}</p>
            <p><strong>What a person checks</strong> {check}</p>
            <a href={`/references/#${source.id}`}>{source.label}</a>
          </article>
        ))}
      </div>
    </div>
  );
}
