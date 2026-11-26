import { useState } from "react";

const DRAFT = [
  { id: "name", text: "I’m studying with Casey Reed." },
  { id: "topic", text: "Help me practice finding the area of a triangle." },
  { id: "grade", text: "Casey got a D on the last homework." },
  { id: "hint", text: "Start with a hint about where to look in the diagram." },
  { id: "test", text: "I can paste a problem from tomorrow’s sealed test." },
] as const;

type Detail = (typeof DRAFT)[number]["id"];

export function RedactionBench() {
  const [struck, setStruck] = useState<Detail[]>([]);
  const remaining = DRAFT.filter(({ id }) => !struck.includes(id));
  const missingTopic = struck.includes("topic");
  const missingHint = struck.includes("hint");

  return (
    <div className="redact">
      <fieldset className="redact__draft">
        <legend>Fictional draft</legend>
        <div className="redact__pieces">
          {DRAFT.map(({ id, text }) => (
            <button key={id} type="button" className="button" aria-pressed={struck.includes(id)}
              onClick={() => setStruck((current) => current.includes(id) ? current.filter((detail) => detail !== id) : [...current, id])}>
              {text}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="redact__preview">
        <h3>What the helper still knows</h3>
        <div role="status">
          <p>{remaining.map(({ text }) => text).join(" ") || "The prompt is empty."}</p>
          <p className="redact__note">
            {missingTopic || missingHint
              ? `Bring back ${missingTopic && missingHint ? "the topic and the hint request" : missingTopic ? "the topic" : "the hint request"}.`
              : remaining.length === 2
                ? "The topic and hint style are enough to ask for help."
                : "The draft still shares details the helper doesn’t need."}
          </p>
        </div>
      </div>
    </div>
  );
}
