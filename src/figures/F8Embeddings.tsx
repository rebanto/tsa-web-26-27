import { useState } from "react";
import { usePrediction } from "../components/lesson/PredictChoice";
import { CONTEXT_RADIUS, FLIGHT_TEXT, PAPER_PLANE_TEXT, TARGET_WORDS, flightView, wordsIn } from "./f8-embeddings";

type Point = ReturnType<typeof flightView>["points"][number];
type Target = Point["word"];

function WordMap({ points, target }: { points: Point[]; target: Target }) {
  const groups = Map.groupBy(points, ({ fuel, wind }) => `${fuel},${wind}`);
  const ticks = [0, 1, 2];
  const x = (fuel: number) => 63 + fuel * 103;
  const y = (wind: number) => 150 - wind * 53;

  return (
    <figure className="embeddings-map">
      <svg viewBox="0 0 334 194" aria-hidden="true">
        {ticks.map((tick) => (
          <g key={tick}>
            <path d={`M${x(tick)} ${y(2)}V${y(0)} M${x(0)} ${y(tick)}H${x(2)}`} />
            <text x={x(tick)} y="169" textAnchor="middle">{tick}</text>
            <text x="45" y={y(tick) + 4} textAnchor="end">{tick}</text>
          </g>
        ))}
        <text x="166" y="189" textAnchor="middle">fuel count</text>
        <text transform="translate(15 97) rotate(-90)" textAnchor="middle">wind count</text>
        {[...groups].map(([key, group]) => {
          const { fuel, wind } = group[0]!;
          return (
            <g key={key} data-selected={group.some(({ word }) => word === target) || undefined}>
              <circle cx={x(fuel)} cy={y(wind)} r="5" />
              <text className="embeddings-map__label" x={x(fuel)} y={y(wind) - 11} textAnchor="middle">
                {group.map(({ word }) => word).join(", ")}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption>The map shows {points.length} words using two counts. The neighbor scores use the whole vector.</figcaption>
      <details className="disclosure">
        <summary>Map values</summary>
        <table className="table" aria-label="Word map coordinates">
          <thead><tr><th scope="col">Word</th><th scope="col" className="num">Fuel</th><th scope="col" className="num">Wind</th></tr></thead>
          <tbody>{points.map(({ word, fuel, wind }) => (
            <tr key={word}><th scope="row">{word}</th><td className="num">{fuel}</td><td className="num">{wind}</td></tr>
          ))}</tbody>
        </table>
      </details>
    </figure>
  );
}

export function F8Embeddings({ lessonId }: { lessonId: string }) {
  const prediction = usePrediction(lessonId);
  const [target, setTarget] = useState<Target>("plane");
  const [paperPlane, setPaperPlane] = useState(false);
  const sentences = paperPlane ? PAPER_PLANE_TEXT : FLIGHT_TEXT;
  const { counts, vocabulary, neighbors, points } = flightView(sentences, target);
  const closest = neighbors[0]!;
  const tied = neighbors.filter(({ similarity }) => Math.abs(similarity - closest.similarity) < 1e-10);

  return (
    <div className="embeddings-demo">
      <section aria-labelledby="embeddings-count-title">
        <h2 id="embeddings-count-title">Count the company</h2>
        <p>For every <strong>{target}</strong> in the text, count the words up to two places away on either side. The counts in this row make its vector.</p>
        <label className="embeddings-target">
          Word to explore
          <select value={target} onChange={(event) => setTarget(event.currentTarget.value as Target)}>
            {TARGET_WORDS.map((word) => <option key={word}>{word}</option>)}
          </select>
        </label>
        <dl className="embeddings-vector" aria-label={`Count vector for ${target}`}>
          {vocabulary.map((word, i) => (
            <div key={word} data-counted={counts[i]! > 0 || undefined}><dt>{word}</dt><dd className="mono">{counts[i]}</dd></div>
          ))}
        </dl>
        <details className="disclosure">
          <summary>Read the text and see what was counted</summary>
          <ul className="embeddings-text">
            {sentences.map((sentence) => {
              const words = wordsIn(sentence);
              return (
                <li key={sentence}>
                  {sentence.slice(0, -1).split(" ").map((word, index) => (
                    <span key={index}>
                      {index > 0 && " "}
                      {words[index] === target ? <strong>{word}</strong> : words.some((token, i) => token === target && Math.abs(index - i) <= CONTEXT_RADIUS) ? <mark>{word}</mark> : word}
                    </span>
                  ))}.
                </li>
              );
            })}
          </ul>
        </details>
      </section>

      {prediction === null ? (
        <a className="button" href="#step-predict-title">Make a prediction to reveal the neighbors</a>
      ) : (
        <>
          <section aria-labelledby="embeddings-map-title">
            <h2 id="embeddings-map-title">Map and neighbors</h2>
            <p>Two vectors point in similar directions when their count patterns match. <strong>Cosine similarity</strong> scores that angle. Here, 1 means the same direction and 0 means no shared context words.</p>
            <div className="embeddings-results">
              <WordMap points={points} target={target} />
              <div>
                <p role="status" className="embeddings-closest">
                  Closest to <strong>{target}</strong>{tied.length > 1 ? " (tie)" : ""}: <strong>{tied.map(({ word }) => word).join(", ")}</strong>.
                </p>
                <table className="table" aria-label={`Nearest neighbors of ${target}`}>
                  <thead><tr><th scope="col">Word</th><th scope="col" className="num">Cosine similarity</th></tr></thead>
                  <tbody>{neighbors.map(({ word, similarity }) => (
                    <tr key={word}><th scope="row">{word}</th><td className="num mono">{similarity.toFixed(2)}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          </section>

          <section aria-labelledby="embeddings-swap-title">
            <h2 id="embeddings-swap-title">Change the text</h2>
            <p>Compare <strong>plane</strong> and <strong>rocket</strong> in the count row. Look for words they share. Then select <strong>plane</strong>, swap its fuel sentences for wind sentences, and check which word moves to the top.</p>
            <button type="button" className="button" onClick={() => setPaperPlane(!paperPlane)}>
              {paperPlane ? "Restore the fuel sentences" : "Swap in wind sentences"}
            </button>
            <div className="embeddings-edit">
              <p>The text now says <strong>{sentences[0]} {sentences[1]}</strong></p>
              {paperPlane && target === "plane" && <p>Plane shares the glider’s wind context. Its closest neighbor is now <strong>{closest.word}</strong> at {closest.similarity.toFixed(2)}.</p>}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
