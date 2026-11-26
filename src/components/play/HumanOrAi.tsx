import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { PlayItem, Verdict } from "../../core/play/catalog";
import { createCrowd, type CrowdStat, type CrowdStatus } from "../../core/play/crowd";
import { buildRound, ROUND_SIZE } from "../../core/play/round";
import { bestKey, EMPTY_RUN, formatTime, recordGuess, shareText, summarize, type RunState } from "../../core/play/score";

interface Props {
  roundId: string;
  catalog: PlayItem[];
  lessonHref: string;
  shareUrl: string;
}

type Phase = "intro" | "play" | "end";

const LABEL: Record<Verdict, string> = { human: "Human", ai: "AI" };
const noSubscribe = () => () => {};
const browserCanShare = () => typeof navigator.share === "function";

function readBest(roundId: string): number | null {
  try {
    const value = Number(window.localStorage.getItem(bestKey(roundId)));
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function writeBest(roundId: string, value: number) {
  try {
    window.localStorage.setItem(bestKey(roundId), String(value));
  } catch {
    // Private windows can block storage; the game works without it.
  }
}

function excerpt(text: string, words = 9) {
  const parts = text.split(/\s+/);
  return parts.length > words ? `${parts.slice(0, words).join(" ")} …` : text;
}

function CrowdLine({ stat, status }: { stat: CrowdStat | undefined; status: CrowdStatus }) {
  if (!stat) {
    return status === "offline"
      ? <p className="hoa-crowd" data-kind="offline">Crowd stats are unavailable for this round.</p>
      : <p className="hoa-crowd" data-kind="loading">Checking how other players did…</p>;
  }
  if (stat.kind === "live") {
    return (
      <p className="hoa-crowd" data-kind="live">
        <strong className="hoa-crowd__pct">{stat.percent}%</strong>
        <span>of {stat.count} players got this one right</span>
      </p>
    );
  }
  if (stat.kind === "pending") {
    return <p className="hoa-crowd" data-kind="pending">Crowd stats for this text appear after 5 people answer.</p>;
  }
  return <p className="hoa-crowd" data-kind="offline">Crowd stats are unavailable for this round.</p>;
}

function Origin({ item }: { item: PlayItem }) {
  const { origin } = item;
  if (origin.kind === "human") {
    return (
      <div className="hoa-origin">
        <p className="hoa-origin__who">{origin.author}</p>
        <p className="hoa-origin__meta">
          {origin.location} · {origin.license} · <a href={`/references/#${origin.sourceId}`}>Source</a>
        </p>
      </div>
    );
  }
  return (
    <div className="hoa-origin">
      <p className="hoa-origin__who">
        Recorded from <span className="mono">{origin.model}</span> on <time dateTime={origin.date}>{origin.date}</time>
      </p>
      <details className="hoa-origin__prompt">
        <summary>Prompt we sent</summary>
        <p className="mono">{origin.prompt}</p>
      </details>
    </div>
  );
}

export function HumanOrAi({ roundId, catalog, lessonHref, shareUrl }: Props) {
  const crowd = useMemo(() => createCrowd(roundId), [roundId]);
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState<PlayItem[]>([]);
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState<RunState>(EMPTY_RUN);
  const [stats, setStats] = useState<Record<string, CrowdStat | undefined>>({});
  const [crowdStatus, setCrowdStatus] = useState<CrowdStatus>("idle");
  const [now, setNow] = useState(0);
  const storedBest = useSyncExternalStore(noSubscribe, () => readBest(roundId), () => null);
  const [sessionBest, setSessionBest] = useState<number | null>(null);
  const best = sessionBest ?? storedBest;
  const [newBest, setNewBest] = useState(false);
  const [tellsOpen, setTellsOpen] = useState(false);
  const canShare = useSyncExternalStore(noSubscribe, browserCanShare, () => false);
  const [shareNote, setShareNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [shownAt, setShownAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLHeadingElement>(null);

  const item = round[index];
  const result = item ? run.results.find((entry) => entry.itemId === item.id) : undefined;
  const revealed = Boolean(result);
  const elapsed = run.results.reduce((sum, entry) => sum + entry.ms, 0)
    + (phase === "play" && !revealed && shownAt ? Math.max(0, now - shownAt) : 0);

  useEffect(() => {
    if (phase !== "play" || revealed) return;
    const timer = window.setInterval(() => setNow(performance.now()), 250);
    return () => window.clearInterval(timer);
  }, [phase, revealed, index]);

  const start = useCallback(() => {
    const next = buildRound(catalog, Math.random);
    setRound(next);
    setIndex(0);
    setRun(EMPTY_RUN);
    setStats({});
    setNewBest(false);
    setShareNote("");
    setPhase("play");
    const shown = performance.now();
    setShownAt(shown);
    setNow(shown);
    setCrowdStatus(crowd.status === "idle" ? "connecting" : crowd.status);
    void crowd.connect().then(setCrowdStatus);
  }, [catalog, crowd]);

  const guess = useCallback((choice: Verdict) => {
    if (!item || revealed) return;
    const ms = performance.now() - shownAt;
    const correct = choice === item.answer;
    setRun((state) => recordGuess(state, item.id, choice, item.answer, ms));
    setAnnouncement(`${correct ? "Right" : "Not quite"}. ${item.answer === "human" ? "A person wrote this." : "An AI model wrote this."}`);
    const itemId = item.id;
    void crowd.record(itemId, choice, correct).then((stat) => {
      setStats((current) => ({ ...current, [itemId]: stat }));
      setCrowdStatus(crowd.status);
    });
  }, [crowd, item, revealed, shownAt]);

  const advance = useCallback(() => {
    if (!revealed) return;
    if (index + 1 >= round.length) {
      const score = run.results.filter((entry) => entry.correct).length;
      if (best === null || score > best) {
        writeBest(roundId, score);
        setSessionBest(score);
        setNewBest(true);
      }
      setPhase("end");
      return;
    }
    setIndex(index + 1);
    const shown = performance.now();
    setShownAt(shown);
    setNow(shown);
  }, [best, index, revealed, round.length, roundId, run.results]);

  // Move focus with the game so keyboard and screen reader users keep their place.
  useEffect(() => {
    if (phase === "play" && revealed) nextRef.current?.focus({ preventScroll: true });
  }, [phase, revealed]);

  useEffect(() => {
    if (phase !== "play") return;
    countRef.current?.focus({ preventScroll: true });
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) root.current?.scrollIntoView({ block: "start" });
  }, [phase, index]);

  useEffect(() => {
    if (phase === "end") {
      endRef.current?.focus({ preventScroll: true });
      root.current?.scrollIntoView({ block: "start" });
    }
  }, [phase]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      const key = event.key.toLowerCase();
      if (phase === "play" && !revealed && (key === "h" || key === "a")) {
        event.preventDefault();
        guess(key === "h" ? "human" : "ai");
      } else if (phase === "play" && revealed && (key === "enter" || key === "n" || event.key === "ArrowRight")) {
        // A focused button or link already handles Enter itself.
        if (key === "enter" && target?.closest("button, a, summary")) return;
        event.preventDefault();
        advance();
      } else if (phase !== "play" && key === "enter" && !target?.closest("button, a, summary")) {
        event.preventDefault();
        start();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, guess, phase, revealed, start]);

  const summary = phase === "end" ? summarize(run, stats) : null;

  async function share() {
    if (!summary) return;
    const text = shareText(run, summary, shareUrl);
    try {
      if (canShare) {
        await navigator.share({ title: "Human or AI?", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setShareNote("Copied to your clipboard.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareNote("Couldn't share from this browser. Select the card text to copy it.");
    }
  }

  async function copy() {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(shareText(run, summary, shareUrl));
      setShareNote("Copied to your clipboard.");
    } catch {
      setShareNote("Couldn't copy from this browser. Select the card text to copy it.");
    }
  }

  return (
    <div className="hoa" ref={root} data-phase={phase}>
      <p className="visually-hidden" aria-live="polite">{announcement}</p>

      {phase === "intro" && (
        <section className="hoa-intro" aria-labelledby="hoa-intro-title">
          <h2 id="hoa-intro-title" className="hoa-intro__title">Who wrote each text?</h2>
          <p className="hoa-intro__lede">
            Guess who wrote each text. A round has up to {ROUND_SIZE} texts. Some came from published writers. We recorded the rest from an AI model.{" "}
            <a href={lessonHref}>Writing style is a weak clue</a>. After each guess, check the source to see who wrote it.
          </p>
          <ul className="hoa-keys" aria-label="Keyboard shortcuts">
            <li><kbd>H</kbd> Human</li>
            <li><kbd>A</kbd> AI</li>
            <li><kbd>Enter</kbd> Next</li>
          </ul>
          <div className="hoa-intro__go">
            <button type="button" className="button hoa-start" data-variant="primary" onClick={start}>Start a round</button>
            {best !== null && <span className="hoa-best">Your best: {best}/10</span>}
          </div>
        </section>
      )}

      {phase === "play" && item && (
        <section className="hoa-play" aria-label="Human or AI round">
          <div className="hoa-hud">
            <ol className="hoa-steps" aria-label={`Text ${index + 1} of ${round.length}`}>
              {round.map((entry, step) => {
                const done = run.results.find((r) => r.itemId === entry.id);
                const state = done ? (done.correct ? "ok" : "bad") : step === index ? "current" : "todo";
                return (
                  <li key={entry.id} data-state={state}>
                    <span className="visually-hidden">
                      Text {step + 1}: {done ? (done.correct ? "right" : "wrong") : step === index ? "current" : "not yet played"}
                    </span>
                  </li>
                );
              })}
            </ol>
            <dl className="hoa-hud__stats">
              <div className="hoa-stat" data-hot={run.streak >= 3 || undefined}>
                <dt>Streak</dt>
                <dd key={run.streak} className="hoa-stat__value" data-bump={run.streak > 0 || undefined}>{run.streak}</dd>
              </div>
              <div className="hoa-stat">
                <dt>Time</dt>
                <dd className="hoa-stat__value mono" aria-live="off">{formatTime(elapsed)}</dd>
              </div>
              <div className="hoa-stat hoa-stat--crowd">
                <dt>Crowd</dt>
                <dd className="hoa-live" data-status={crowdStatus}>
                  {crowdStatus === "online" ? "Live" : crowdStatus === "offline" ? "Solo" : "…"}
                </dd>
              </div>
            </dl>
          </div>

          <article className="hoa-card" data-revealed={revealed || undefined} data-answer={revealed ? item.answer : undefined}>
            <p className="hoa-card__count" ref={countRef} tabIndex={-1}>
              Text {index + 1} <span>of {round.length}</span>
            </p>
            <blockquote className="hoa-card__text" key={item.id}
              data-ai-example={revealed && item.answer === "ai" ? "" : undefined}
              data-long={item.text.length > 420 || undefined}>
              {item.text}
            </blockquote>

            {result && (
              <div className="hoa-reveal">
                <p className="hoa-verdict" data-correct={result.correct}>
                  <span className="hoa-verdict__mark" aria-hidden="true">{result.correct ? "✓" : "✗"}</span>
                  <span>
                    <strong>{result.correct ? "Right." : "Not quite."}</strong>{" "}
                    {item.answer === "human" ? "A person wrote this." : "An AI model wrote this."}
                  </span>
                </p>
                <CrowdLine stat={stats[item.id]} status={crowdStatus} />
                <Origin item={item} />
                <details className="hoa-tells" open={tellsOpen}
                  onToggle={(event) => setTellsOpen((event.currentTarget as HTMLDetailsElement).open)}>
                  <summary>Clues in the writing</summary>
                  <ul>
                    {item.tells.map((tell) => <li key={tell}>{tell}</li>)}
                  </ul>
                  <p className="hoa-caution">
                    Style alone is weak evidence. Published writers can follow a formula. Models can imitate different styles.
                    Students have faced false accusations based on their writing style.{" "}
                    <a href={lessonHref}>See the Ethics lesson on false accusations</a>.
                  </p>
                </details>
              </div>
            )}
          </article>

          <div className="hoa-actions">
            {!revealed ? (
              <div className="hoa-choices" role="group" aria-label="Who wrote this text?">
                <button type="button" className="hoa-choice" data-choice="human" onClick={() => guess("human")}>
                  <span>Human</span><kbd aria-hidden="true">H</kbd>
                </button>
                <button type="button" className="hoa-choice" data-choice="ai" onClick={() => guess("ai")}>
                  <span>AI</span><kbd aria-hidden="true">A</kbd>
                </button>
              </div>
            ) : (
              <button type="button" ref={nextRef} className="button hoa-next" data-variant="primary" onClick={advance}>
                {index + 1 >= round.length ? "See results" : "Next text"}
                <kbd aria-hidden="true">Enter</kbd>
              </button>
            )}
          </div>
        </section>
      )}

      {phase === "end" && summary && (
        <section className="hoa-end" aria-labelledby="hoa-end-title">
          <h2 id="hoa-end-title" ref={endRef} tabIndex={-1} className="hoa-end__kicker">Round complete</h2>
          <p className="hoa-score">
            <strong>{summary.correct}</strong><span>/{summary.total}</span>
            {newBest && <em className="hoa-score__best">New best</em>}
          </p>
          <p className="hoa-end__line">
            {summary.crowdPercent !== null && summary.playerOnCrowdItems !== null
              ? summary.playerOnCrowdItems > summary.crowdPercent
                ? `You beat the crowd: ${summary.playerOnCrowdItems}% on texts where players averaged ${summary.crowdPercent}%.`
                : summary.playerOnCrowdItems < summary.crowdPercent
                  ? `Other players averaged ${summary.crowdPercent}% on texts where you got ${summary.playerOnCrowdItems}%.`
                  : `You matched the crowd at ${summary.crowdPercent}%.`
              : crowdStatus === "online"
                ? "A text needs 5 answers before it counts toward the crowd average. None has 5 yet."
                : "Crowd stats are unavailable for this round."}
          </p>

          <dl className="hoa-end__stats">
            <div><dt>Best streak</dt><dd>{summary.bestStreak}</dd></div>
            <div><dt>Time deciding</dt><dd className="mono">{formatTime(summary.ms)}</dd></div>
            <div>
              <dt>Players' average</dt>
              <dd>{summary.crowdPercent !== null ? `${summary.crowdPercent}%` : "Not yet"}</dd>
            </div>
          </dl>
          {summary.hardest && (
            <p className="hoa-end__note">
              Hardest text this round: only {summary.hardest.percent}% of players got text{" "}
              {round.findIndex((entry) => entry.id === summary.hardest!.itemId) + 1} right.
            </p>
          )}

          <figure className="hoa-share">
            <div className="hoa-share__card">
              <p className="hoa-share__brand">Human or AI?</p>
              <p className="hoa-share__score">{summary.correct}<span>/{summary.total}</span></p>
              <p className="hoa-share__marks" aria-label={`${summary.correct} right, ${summary.total - summary.correct} wrong`}>
                {run.results.map((entry) => <span key={entry.itemId} data-correct={entry.correct} />)}
              </p>
              <p className="hoa-share__meta">
                Best streak {summary.bestStreak} · {formatTime(summary.ms)}
                {summary.crowdPercent !== null && <> · Players averaged {summary.crowdPercent}%</>}
              </p>
            </div>
            <figcaption className="hoa-share__actions">
              {canShare && <button type="button" className="button" onClick={() => void share()}>Share</button>}
              <button type="button" className="button" onClick={() => void copy()}>Copy result</button>
              <span className="hoa-share__note" role="status">{shareNote}</span>
            </figcaption>
          </figure>

          <h3 className="hoa-recap__title">Your round</h3>
          <ol className="hoa-recap">
            {round.map((entry) => {
              const done = run.results.find((r) => r.itemId === entry.id);
              const stat = stats[entry.id];
              return (
                <li key={entry.id} data-correct={done?.correct}>
                  <span className="hoa-recap__mark" aria-hidden="true">{done?.correct ? "✓" : "✗"}</span>
                  <span className="hoa-recap__body">
                    <span className="hoa-recap__text">{excerpt(entry.text)}</span>
                    <span className="hoa-recap__meta">
                      <span className="visually-hidden">{done?.correct ? "Right. " : "Wrong. "}</span>
                      {entry.origin.kind === "human" ? entry.origin.author : `AI · ${entry.origin.model.split("/").at(-1)}`}
                      {done && ` · you said ${LABEL[done.guess]}`}
                      {stat?.kind === "live" && ` · ${stat.percent}% of players right`}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="hoa-end__go">
            <button type="button" className="button hoa-start" data-variant="primary" onClick={start}>Play another round</button>
            <a className="hoa-end__lesson" href={lessonHref}>Why style guesses go wrong</a>
          </div>
        </section>
      )}
    </div>
  );
}
