import { useState } from "react";
import { useValidPrediction } from "../components/lesson/PredictChoice";
import {
  INITIAL_WEIGHTS, SAMPLE_LABELS, matchingCards, mean, perceptronOutput, perceptronScore,
  tallyLabels, teachPerceptron, type Bit, type Clue, type Lights,
} from "./foundations-models";

/** Show negative numbers with a true minus sign, like the lesson text. */
const signed = (value: number) => value < 0 ? `−${-value}` : String(value);

const LIGHT_INPUTS: { name: string; bits: Lights }[] = [
  { name: "Left only", bits: [1, 0] },
  { name: "Right only", bits: [0, 1] },
  { name: "Both off", bits: [0, 0] },
  { name: "Both on", bits: [1, 1] },
];

export function PerceptronExercise({ lessonId }: { lessonId: string }) {
  const prediction = useValidPrediction(lessonId, 2);
  const [selected, setSelected] = useState(0);
  const [taught, setTaught] = useState(false);
  const { bits } = LIGHT_INPUTS[selected]!;
  const weights = taught ? teachPerceptron(INITIAL_WEIGHTS, LIGHT_INPUTS[0]!.bits, 1) : INITIAL_WEIGHTS;
  return (
    <div className="short-demo">
      <label className="short-demo__control">
        Test lights
        <select value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
          {LIGHT_INPUTS.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}
        </select>
      </label>
      <div className="short-demo__readout" aria-live="polite">
        <p>Bias {signed(weights[0])}, left weight {signed(weights[1])}, right weight {signed(weights[2])}</p>
        <p>Score {signed(weights[0])} + {signed(weights[1])} × {bits[0]} + {signed(weights[2])} × {bits[1]} = {signed(perceptronScore(weights, bits))}</p>
        <p>Perceptron says <strong>{perceptronOutput(weights, bits) ? "Yes" : "No"}</strong>.</p>
      </div>
      {prediction === null && <p>Make a prediction to train.</p>}
      <div className="short-demo__actions">
        <button className="button" type="button" disabled={prediction === null || taught} onClick={() => setTaught(true)}>
          Teach “Left only” as yes
        </button>
        <button className="button" type="button" disabled={!taught} onClick={() => setTaught(false)}>Reset weights</button>
      </div>
    </div>
  );
}

const labelName = (label: Bit | boolean) => label ? "Return" : "Keep";

export function LabelsExercise({ lessonId }: { lessonId: string }) {
  const prediction = useValidPrediction(lessonId, 2);
  const [examples, setExamples] = useState(SAMPLE_LABELS);
  const [color, setColor] = useState<"Blue" | "Orange">("Blue");
  const result = tallyLabels(examples, color);
  return (
    <div className="short-demo">
      {prediction === null && <p>Make a prediction to flip a training label.</p>}
      <table>
        <caption>Training tickets</caption>
        <thead><tr><th scope="col">Ticket</th><th scope="col">Color</th><th scope="col">Label</th></tr></thead>
        <tbody>
          {examples.map(({ color, label }, index) => (
            <tr key={index}>
              <th scope="row">{index + 1}</th>
              <td>{color}</td>
              <td>
                <button type="button" className="button short-demo__label" disabled={prediction === null}
                  aria-label={`Flip ticket ${index + 1} from ${labelName(label)} to ${labelName(!label)}`}
                  onClick={() => setExamples((current) => current.map((row, i) => i === index ? { ...row, label: row.label === 1 ? 0 : 1 } : row))}
                >
                  {labelName(label)}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <label className="short-demo__control">
        New ticket color
        <select value={color} onChange={(event) => setColor(event.target.value === "Blue" ? "Blue" : "Orange")}>
          <option>Blue</option><option>Orange</option>
        </select>
      </label>
      <div className="short-demo__readout" aria-live="polite">
        <p>{result.yes} of {result.total} {color.toLowerCase()} tickets say Return.</p>
        <p>New {color.toLowerCase()} ticket gets <strong>{labelName(result.predictsYes)}</strong>.</p>
      </div>
      <button className="button" type="button" disabled={examples === SAMPLE_LABELS} onClick={() => setExamples(SAMPLE_LABELS)}>Reset labels</button>
    </div>
  );
}

const CLUES: Clue[] = ["All", "Guitar", "Drum"];

export function ProbabilityExercise() {
  const [clue, setClue] = useState<Clue>("All");
  const { counts, total, musicShare } = matchingCards(clue);
  return (
    <div className="short-demo">
      <label className="short-demo__control">
        Card clue
        <select value={clue} onChange={(event) => setClue(event.target.value as Clue)}>
          {CLUES.map((item) => <option key={item} value={item}>{item === "All" ? "No clue" : item}</option>)}
        </select>
      </label>
      <table>
        <caption>Cards that match</caption>
        <tbody>
          {counts.map(({ name, count }) => <tr key={name}><th scope="row">{name}</th><td>{count}</td></tr>)}
          <tr className="short-demo__total"><th scope="row">Total</th><td>{total}</td></tr>
        </tbody>
      </table>
      <p aria-live="polite">Chance the card came from the Music deck: <strong>{counts[0]!.count}/{total} ({(100 * musicShare).toFixed(0)}%)</strong>.</p>
    </div>
  );
}

const START_WAITS = [4, 8] as const;
const NEW_WAIT = 12;
const START_MODEL = { waits: START_WAITS, average: mean(START_WAITS) };

export function TrainingExercise({ lessonId }: { lessonId: string }) {
  const prediction = useValidPrediction(lessonId, 2);
  const [model, setModel] = useState<{ waits: readonly number[]; average: number }>(START_MODEL);
  const [last, setLast] = useState(START_MODEL.average);
  const trained = model !== START_MODEL;

  function train() {
    const waits = [...START_WAITS, NEW_WAIT] as const;
    setModel({ waits, average: mean(waits) });
  }

  return (
    <div className="short-demo">
      <div className="short-demo__readout" aria-live="polite">
        <p>Training waits in minutes: {model.waits.join(", ")}</p>
        <p>Model average <strong>{model.average} min</strong></p>
        <p>Last prediction <strong>{last} min</strong></p>
      </div>
      {prediction === null && <p>Make a prediction to add a training wait.</p>}
      <div className="short-demo__actions">
        <button className="button" type="button" disabled={prediction === null || trained} onClick={train}>
          Train with a {NEW_WAIT}-minute wait
        </button>
        <button className="button" type="button" onClick={() => setLast(model.average)}>Predict next wait</button>
        <button className="button" type="button" disabled={!trained}
          onClick={() => { setModel(START_MODEL); setLast(START_MODEL.average); }}>Reset waits</button>
      </div>
    </div>
  );
}
