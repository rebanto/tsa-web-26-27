/**
 * Teach-off (/bench/teach-off/): two players, one device. Each picks four
 * labeled reviews to teach their own model; both models take the same hidden
 * test; the higher score wins. Solo mode plays one pick, for comparing across
 * two devices.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { correctCount, quiz, train, type Example, type QuizResult } from "../../core/bench/teach";
import { DUEL_PICKS, DUEL_POOL, DUEL_QUIZ } from "../../core/bench/teach-decks";
import { BENCH_KEYS, ClueChart, LabelTag, saveScore } from "./parts";

type Phase = "setup" | "pick" | "handoff" | "reveal";
type Mode = "duel" | "solo";

interface Run {
  picks: Example[];
  results: QuizResult[];
  score: number;
}

function runFor(ids: readonly string[]): Run {
  const picks = DUEL_POOL.filter((e) => ids.includes(e.id));
  const results = quiz(train(picks), DUEL_QUIZ);
  return { picks, results, score: correctCount(results) };
}

function Picker({ player, onDone }: { player: string; onDone: (ids: string[]) => void }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const picks = DUEL_POOL.filter((e) => chosen.includes(e.id));
  const bothLabels = picks.some((e) => e.label === "pos") && picks.some((e) => e.label === "neg");
  const full = chosen.length === DUEL_PICKS;
  const toggle = (id: string) =>
    setChosen((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length < DUEL_PICKS ? [...list, id] : list));

  return (
    <section className="bn-pick" aria-labelledby="bn-pick-title">
      <h2 id="bn-pick-title" className="bn-pick__title" tabIndex={-1} ref={headingRef}>{player}: pick {DUEL_PICKS} reviews to teach</h2>
      <p className="bn-pick__lede">If every pizza review you pick is Positive, pizza can become a shortcut. Try picking praise and complaints about the same food so words like <span className="mono">fresh</span> and <span className="mono">soggy</span> can carry more weight.</p>
      <p className="bn-tag-line"><span className="bn-tag">Made-up examples</span> Include at least one Positive and one Negative review.</p>
      <ul className="bn-pick__grid">
        {DUEL_POOL.map((e) => {
          const on = chosen.includes(e.id);
          return (
            <li key={e.id}>
              <button type="button" className="bn-pick__card" aria-pressed={on} disabled={!on && full} onClick={() => toggle(e.id)}>
                <span className="bn-pick__text">“{e.text}”</span>
                <LabelTag label={e.label} />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="bn-pick__bar">
        <p className="bn-pick__count" aria-live="polite">
          {chosen.length} of {DUEL_PICKS} picked
          {full && !bothLabels && <span className="bn-pick__warn"> · include at least one Positive and one Negative</span>}
        </p>
        <button type="button" className="button" data-variant="primary" disabled={!full || !bothLabels} onClick={() => onDone(chosen)}>
          Lock in
        </button>
      </div>
    </section>
  );
}

function Mark({ ok }: { ok: boolean }) {
  return (
    <span className="bn-mark" data-correct={ok}>
      <span aria-hidden="true">{ok ? "✓" : "✗"}</span>
      <span className="visually-hidden">{ok ? "right" : "wrong"}</span>
    </span>
  );
}

export function TeachOff() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<Mode>("duel");
  const [ids, setIds] = useState<string[][]>([]);
  const revealRef = useRef<HTMLHeadingElement>(null);
  const handoffRef = useRef<HTMLHeadingElement>(null);

  const players = mode === "duel" ? ["Player 1", "Player 2"] : ["You"];
  const runs = useMemo(() => ids.map(runFor), [ids]);

  useEffect(() => {
    if (phase === "reveal") revealRef.current?.focus();
    if (phase === "handoff") handoffRef.current?.focus();
  }, [phase]);

  const start = (m: Mode) => {
    setMode(m);
    setIds([]);
    setPhase("pick");
  };

  const lockIn = (chosen: string[]) => {
    const next = [...ids, chosen];
    setIds(next);
    if (next.length < players.length) {
      setPhase("handoff");
      return;
    }
    const best = Math.max(...next.map((set) => runFor(set).score));
    saveScore(BENCH_KEYS.teachOff, best, DUEL_QUIZ.length);
    setPhase("reveal");
  };

  if (phase === "setup") {
    return (
      <section className="bn-setup" aria-labelledby="bn-setup-title">
        <h2 id="bn-setup-title" className="visually-hidden">Start</h2>
        <ol className="bn-setup__how">
          <li><strong>Pick.</strong> Each player chooses {DUEL_PICKS} of {DUEL_POOL.length} labeled reviews to teach their own model.</li>
          <li><strong>Test.</strong> Both models take the same {DUEL_QUIZ.length}-review test.</li>
          <li><strong>Reveal.</strong> Higher score wins. See which clues each model learned.</li>
        </ol>
        <div className="bn-setup__go">
          <button type="button" className="button bn-big" data-variant="primary" onClick={() => start("duel")}>Two players, one device</button>
          <button type="button" className="button bn-big" onClick={() => start("solo")}>Play solo</button>
        </div>
        <p className="bn-setup__note">On two devices, each player can play solo and compare scores. The test is the same everywhere.</p>
      </section>
    );
  }

  if (phase === "pick") {
    const player = players[ids.length]!;
    return <Picker key={ids.length} player={player} onDone={lockIn} />;
  }

  if (phase === "handoff") {
    return (
      <section className="bn-handoff" aria-labelledby="bn-handoff-title">
        <h2 id="bn-handoff-title" tabIndex={-1} ref={handoffRef}>Pass the device to {players[ids.length]}</h2>
        <p>{players[0]}'s picks are locked in and hidden.</p>
        <button type="button" className="button bn-big" data-variant="primary" onClick={() => setPhase("pick")}>I'm {players[ids.length]}. Show the reviews</button>
      </section>
    );
  }

  // Reveal
  const [a, b] = runs;
  const verdict = !b ? null : a!.score === b.score ? "Draw" : `${a!.score > b.score ? players[0] : players[1]} wins`;
  return (
    <section className="bn-reveal" aria-labelledby="bn-reveal-title">
      <h2 id="bn-reveal-title" className="bn-reveal__title" tabIndex={-1} ref={revealRef}>
        {b ? (
          <>
            <span className="bn-reveal__side"><span className="bn-reveal__who">{players[0]}</span> <strong>{a!.score}</strong></span>
            <span className="bn-reveal__dash" aria-hidden="true">–</span>
            <span className="visually-hidden">, </span>
            <span className="bn-reveal__side"><strong>{b.score}</strong> <span className="bn-reveal__who">{players[1]}</span></span>
            <span className="visually-hidden">. </span>
            <span className="bn-reveal__verdict">{verdict}</span>
          </>
        ) : (
          <><strong>{a!.score}</strong><span className="bn-reveal__of"> of {DUEL_QUIZ.length}</span><span className="bn-reveal__verdict">Your model's test score</span></>
        )}
      </h2>

      <p className="bn-tag-line"><span className="bn-tag">Made-up test reviews</span></p>
      <div className="bn-test-table" role="table" aria-label="The hidden test" style={{ "--players": players.length } as CSSProperties}>
        <div role="row" className="bn-test-table__row bn-test-table__row--head">
          <span role="columnheader">Test review</span>
          {players.map((p) => <span key={p} role="columnheader" className="bn-test-table__who">{p}</span>)}
        </div>
        {DUEL_QUIZ.map((q, i) => (
          <div role="row" key={q.id} className="bn-test-table__row">
            <span role="cell" className="bn-test-table__text">“{q.text}” <LabelTag label={q.label} /></span>
            {runs.map((run, p) => <span role="cell" key={p} className="bn-test-table__cell"><Mark ok={run.results[i]!.correct} /></span>)}
          </div>
        ))}
      </div>

      <div className="bn-reveal__models">
        {runs.map((run, p) => (
          <div key={p} className="bn-reveal__model">
            <h3>{players[p]}: {run.score} of {DUEL_QUIZ.length}</h3>
            <ul className="bn-reveal__picks">
              {run.picks.map((e) => <li key={e.id}><LabelTag label={e.label} /> {e.text}</li>)}
            </ul>
            <ClueChart model={train(run.picks)} limit={4} caption="Strongest clues it learned" />
          </div>
        ))}
      </div>

      <p className="bn-reveal__lesson">
        Compare the clues with the reviews you picked. Did the model rely on words about the food or words about how it tasted?
      </p>
      <div className="bn-setup__go">
        <button type="button" className="button bn-big" data-variant="primary" onClick={() => start(mode)}>{mode === "duel" ? "Rematch" : "Try other picks"}</button>
        <button type="button" className="button bn-big" onClick={() => setPhase("setup")}>Change mode</button>
      </div>
    </section>
  );
}
