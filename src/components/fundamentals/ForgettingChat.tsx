/**
 * F4 lesson experience: a chat that visibly forgets. Send the sample chat one
 * message at a time. On the left, the transcript: a marked edge shows where the
 * context window starts and text above it is crossed out. On the right, the
 * window itself: one slot per token, holding only what the model would read,
 * with the tokens that fell out piled above it.
 *
 * The chat is a sample we wrote; no model runs. Tokens come from the real
 * cl100k_base encoder at build time (src/figures/context-window-tokens.ts);
 * which of them fit is decided by applyWindow (src/figures/context-window.ts).
 */
import { Fragment, useId, useState, type ReactNode } from "react";
import { usePrediction } from "../lesson/PredictChoice";
import { applyWindow, type ChatTurn } from "../../figures/context-window";
import { F4_WINDOWS } from "../../figures/f4-chat";
import { showTokenText } from "../../figures/tokenizer-model";

export interface ForgettingChatProps {
  lessonId: string;
  turns: ChatTurn[];
  /** The last message with the rule said again. */
  restated: ChatTurn;
  /** The prediction question (server-rendered island). */
  predict?: ReactNode;
  /** Narration shown beside the window from the start. */
  explain?: ReactNode;
  /** Narration shown once the rule has started to slide out. */
  restate?: ReactNode;
}

const tokenText = (tok: string) => showTokenText(tok.length > 1 && tok.startsWith(" ") ? tok.slice(1) : tok);
const startsWithSpace = (tok: string) => tok.length > 1 && tok.startsWith(" ");

export function ForgettingChat({ lessonId, turns, restated, predict, explain, restate: restateNote }: ForgettingChatProps) {
  const id = useId();
  const prediction = usePrediction(lessonId);
  const [skipped, setSkipped] = useState(false);
  const [shown, setShown] = useState(0);
  const [size, setSize] = useState<number>(F4_WINDOWS[0]);
  const [restate, setRestate] = useState(false);

  const ready = prediction !== null || skipped;
  const atEnd = shown === turns.length;
  const visible = turns.slice(0, shown).map((t, i) => (atEnd && restate && i === turns.length - 1 ? restated : t));
  const result = applyWindow(visible, size);
  const inside = result.total - result.outside;
  const cutTurn = result.turns.findIndex((t) => t.state !== "out");
  const flat = result.turns.flatMap((turn, ti) => turn.tokens.map((tok, j) => ({ tok, out: j < turn.outside, rule: Boolean(turn.rule) || (atEnd && restate && ti === turns.length - 1 && isRuleToken(turn.tokens, j)), turn: ti })));
  const dropped = flat.filter((t) => t.out);
  const kept = flat.filter((t) => !t.out);
  const ruleStarted = result.rule === "partial" || result.rule === "out";

  const ruleLine =
    shown === 0 ? "Nothing sent yet."
      : result.rule === "in" ? "The rule in message 1 is still inside the window."
        : result.rule === "partial" ? "Part of message 1 has slid out of the window."
          : "Message 1, with the rule, is outside the window. The model can't read it.";

  return (
    <div className="forget" data-full={result.outside > 0 || undefined} role="group" aria-labelledby={`${id}-chat`}>
      <header className="forget__bar">
        <h2 id={`${id}-chat`}>Water-cycle tutor</h2>
        <span className="forget__sample">Sample chat we wrote · no model runs</span>
      </header>

      <div className="forget__predict fx-predict">{predict}</div>
      {!ready && (
        <p className="forget__skip">
          <button type="button" className="button button--quiet" onClick={() => setSkipped(true)}>Skip the prediction</button>
        </p>
      )}

      <ol className="forget__log" aria-label="Sample chat, oldest message first">
        {result.turns.map((turn, i) => (
          <Fragment key={i}>
            {result.outside > 0 && i === cutTurn && (
              <li className="forget__edge" aria-hidden="true">
                <span>Window starts here</span>
              </li>
            )}
            <li className="forget__msg" data-speaker={turn.speaker} data-state={turn.state}>
              <p className="forget__who">
                {turn.speaker === "Student" ? "Student" : "Tutor"}
                {turn.rule && <span className="forget__rule">Rule</span>}
                {turn.state === "out" && <span className="forget__state">Outside the window</span>}
                {turn.state === "partial" && <span className="forget__state">Partly outside</span>}
              </p>
              <p className="forget__bubble">
                <span className="visually-hidden">
                  {turn.tokens.join("")} ({turn.tokens.length} tokens{turn.state === "partial" ? `, the first ${turn.outside} outside the window` : turn.state === "out" ? ", all outside the window" : ""})
                </span>
                <span aria-hidden="true">
                  {turn.tokens.map((tok, j) => (
                    <span key={j} className="forget__tok" data-out={j < turn.outside || undefined}>{tok}</span>
                  ))}
                </span>
              </p>
            </li>
          </Fragment>
        ))}
      </ol>


      <div className="forget__composer">
        <p className="forget__status" role="status">
          <span className="mono">Message {shown} of {turns.length}</span> · {result.total} tokens so far · the window holds the last {size}
          {result.outside > 0 ? <>, so <strong>{result.outside} {result.outside === 1 ? "is" : "are"} outside</strong></> : null}. {ruleLine}
          {atEnd && restate && " The restated rule in the last message is inside."}
        </p>
        <div className="forget__send">
          <button type="button" className="button" data-variant="primary" disabled={!ready || atEnd} onClick={() => setShown((n) => Math.min(turns.length, n + 1))}>
            {!ready ? "Predict first, then send" : atEnd ? "End of the sample chat" : shown === 0 ? "Send message 1" : `Send message ${shown + 1}`}
          </button>
          {shown > 0 && (
            <button type="button" className="button" onClick={() => { setShown(0); setRestate(false); }}>Start over</button>
          )}
        </div>
        {atEnd && (
          <label className="toggle forget__restate">
            <input type="checkbox" checked={restate} onChange={(event) => setRestate(event.target.checked)} />
            Restate the rule in the last message
          </label>
        )}
      </div>

      <section className="forget__window" aria-labelledby={`${id}-window`}>
        <header className="forget__window-head">
          <h2 id={`${id}-window`}>What the model reads</h2>
          <fieldset className="segmented forget__sizes">
            <legend className="visually-hidden">Context window size</legend>
            {F4_WINDOWS.map((w) => (
              <label key={w}>
                <input type="radio" name={`${id}-size`} value={w} checked={size === w} onChange={() => setSize(w)} />
                <span>{w} tokens</span>
              </label>
            ))}
          </fieldset>
        </header>

        <div className="forget__dropped" data-empty={dropped.length === 0 || undefined}>
          <p className="forget__dropped-label">
            {dropped.length === 0 ? "Nothing has fallen out yet." : <>Fell out of the window: <strong>{dropped.length}</strong> {dropped.length === 1 ? "token" : "tokens"}</>}
          </p>
          {dropped.length > 0 && (
            <ol className="forget__tiles forget__tiles--out" aria-label="Tokens outside the window">
              {dropped.map((t, i) => (
                <li key={i} className="forget__tile" data-rule={t.rule || undefined} data-space={startsWithSpace(t.tok) || undefined}>{tokenText(t.tok)}</li>
              ))}
            </ol>
          )}
        </div>

        <div className="forget__frame">
          <p className="forget__meter">
            <span className="mono"><strong>{inside}</strong> / {size}</span> slots filled
            <span className="forget__meter-bar" aria-hidden="true"><span style={{ width: `${(inside / size) * 100}%` }} /></span>
          </p>
          <ol className="forget__tiles" aria-label={`Tokens inside the ${size}-token window`}>
            {kept.map((t, i) => (
              <li key={i} className="forget__tile" data-rule={t.rule || undefined} data-space={startsWithSpace(t.tok) || undefined}>{tokenText(t.tok)}</li>
            ))}
            {Array.from({ length: Math.max(0, size - inside) }, (_, i) => (
              <li key={`empty-${i}`} className="forget__slot" aria-hidden="true" />
            ))}
          </ol>
          <ul className="forget__key">
            <li><span className="forget__tile forget__key-swatch" data-rule="" aria-hidden="true">Rule</span> Tokens from the rule</li>
            <li><span className="forget__slot forget__key-swatch" aria-hidden="true" /> Empty slot</li>
          </ul>
        </div>

        <div className="forget__notes">
          <div className="fx-prose">{explain}</div>
          <div className="fx-prose forget__restate-note" hidden={!ruleStarted && !atEnd}>{restateNote}</div>
        </div>
      </section>
    </div>
  );
}

/** In the restated message, mark the tokens of "Remember: hints, not answers." as rule tokens. */
function isRuleToken(tokens: string[], index: number): boolean {
  const start = tokens.findIndex((t) => t.trim().startsWith("Remember"));
  return start >= 0 && index >= start;
}
