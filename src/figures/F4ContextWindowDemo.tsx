import { useState } from "react";
import { applyWindow, type ChatTurn, type TurnState } from "./context-window";
import { F4_WINDOWS } from "./f4-chat";
import { showTokenText } from "./tokenizer-model";

const STATE_TAG: Record<TurnState, string | null> = {
  in: null,
  partial: "Partly outside",
  out: "Forgotten — outside window",
};

export interface F4ContextWindowDemoProps {
  turns: ChatTurn[];
  /** The last message with the rule said again. */
  restated: ChatTurn;
}

export function F4ContextWindowDemo({ turns, restated }: F4ContextWindowDemoProps) {
  const [shown, setShown] = useState(1);
  const [size, setSize] = useState<number>(F4_WINDOWS[0]);
  const [restate, setRestate] = useState(false);

  const atEnd = shown === turns.length;
  const visible = turns.slice(0, shown).map((t, i) => (atEnd && restate && i === turns.length - 1 ? restated : t));
  const result = applyWindow(visible, size);
  const inside = result.total - result.outside;

  const ruleLine =
    result.rule === "in"
      ? "The rule in message 1 is still inside the window."
      : result.rule === "partial"
        ? "The start of message 1 is outside the window. The rule at its end is still inside."
        : "Message 1, with the rule, is outside the window. The model can’t read it.";

  return (
    <div className="ctx">
      <div className="ctx__controls">
        <fieldset className="segmented ctx__sizes">
          <legend>Context window</legend>
          {F4_WINDOWS.map((w) => (
            <label key={w}>
              <input type="radio" name="ctx-size" value={w} checked={size === w} onChange={() => setSize(w)} />
              <span>{w} tokens</span>
            </label>
          ))}
        </fieldset>
        <div className="ctx__steps">
          <button type="button" className="button" data-variant="primary" disabled={atEnd} onClick={() => setShown((n) => Math.min(turns.length, n + 1))}>
            Next message
          </button>
          <button type="button" className="button" disabled={shown === 1} onClick={() => { setShown(1); setRestate(false); }}>
            Start over
          </button>
        </div>
      </div>

      <p className="ctx__status" role="status">
        <span className="mono">Message {shown} of {turns.length}</span> · {result.total} tokens so far; the window holds the last{" "}
        {size}, so <strong>{result.outside} {result.outside === 1 ? "is" : "are"} outside</strong>. {ruleLine}
        {atEnd && restate && " The restated rule in the last message is inside."}
      </p>

      <div className="ctx__meter" aria-hidden="true">
        {result.outside > 0 && <span className="ctx__meter-out" style={{ flexGrow: result.outside }} />}
        <span className="ctx__meter-in" style={{ flexGrow: inside }}>
          <span className="mono">{inside} in window</span>
        </span>
      </div>

      <ol className="ctx__chat" aria-label="Sample chat, oldest message first">
        {result.turns.map((turn, i) => (
          <li key={i} className="ctx__turn" data-state={turn.state} data-speaker={turn.speaker}>
            <p className="ctx__who">
              {turn.speaker}
              {turn.rule && <span className="ctx__rule">Rule</span>}
              {STATE_TAG[turn.state] && <span className="ctx__tag">{STATE_TAG[turn.state]}</span>}
            </p>
            <p className="visually-hidden">
              {turn.tokens.join("")} ({turn.tokens.length} tokens
              {turn.state === "partial" ? `, the first ${turn.outside} outside the window` : ""})
            </p>
            <ol className="ctx__tiles" aria-hidden="true">
              {turn.tokens.map((tok, j) => (
                <li key={j} className="ctx__tile" data-out={j < turn.outside ? "" : undefined} data-space={tok.length > 1 && tok.startsWith(" ") ? "" : undefined}>
                  {showTokenText(tok.length > 1 && tok.startsWith(" ") ? tok.slice(1) : tok)}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>

      {atEnd && (
        <label className="toggle ctx__restate">
          <input type="checkbox" checked={restate} onChange={(e) => setRestate(e.target.checked)} />
          Restate the rule in the last message
        </label>
      )}

      <p className="ctx__note">
        A sample chat we wrote; no model ran. Tokens are counted with the cl100k_base tokenizer. Real chat apps also add
        hidden formatting tokens around each message, and they decide in different ways what to keep when a chat gets long.
        This window simply drops the oldest tokens. A gap before a tile means the token starts with a space.
      </p>
    </div>
  );
}
