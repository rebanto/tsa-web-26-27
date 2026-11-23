import { useEffect, useMemo, useState } from "react";
import worked from "../fixtures/tokenizer-worked.json";
import {
  TOKEN_ENCODING, TOKEN_TEXT_LIMIT, hexBytes, limitTokenText, showTokenText,
  type TokenizerEngine, type TokenSnapshot, type WordTrace,
} from "./tokenizer-model";

const DISPLAY_LIMIT = 160;

export function F3TokensDemo() {
  const [engine, setEngine] = useState<TokenizerEngine | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [text, setText] = useState(worked.snapshot.text);
  const [showIds, setShowIds] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [word, setWord] = useState(worked.trace.word);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    let active = true;
    import("./tokenizer-engine").then(({ tokenizerEngine }) => {
      if (active) {
        setEngine(tokenizerEngine);
        setLoadFailed(false);
      }
    }).catch(() => {
      if (active) setLoadFailed(true);
    });
    return () => { active = false; };
  }, [loadAttempt]);

  const result = useMemo((): { snapshot: TokenSnapshot; error: string | null } => {
    if (!engine) return { snapshot: worked.snapshot, error: null };
    try {
      return { snapshot: engine.inspect(text), error: null };
    } catch {
      return { snapshot: worked.snapshot, error: "This text could not be encoded. The worked example remains below." };
    }
  }, [engine, text]);
  const traced = useMemo((): { trace: WordTrace | null; error: string | null } => {
    if (!engine) return { trace: worked.trace, error: null };
    try {
      return { trace: engine.traceWord(word), error: null };
    } catch (error) {
      return { trace: null, error: error instanceof Error ? error.message : "This word could not be traced." };
    }
  }, [engine, word]);

  const { snapshot } = result;
  const selected = snapshot.tiles[Math.min(selectedIndex, snapshot.tiles.length - 1)];
  const trace = traced.trace;
  const visibleStep = Math.min(stepIndex, (trace?.steps.length ?? 1) - 1);
  const step = trace?.steps[visibleStep];

  return (
    <div className="tokens-demo">
      {loadFailed && (
        <div role="status">
          <p>Text controls could not load. You can still inspect the worked example.</p>
          <button type="button" className="button" onClick={() => { setLoadFailed(false); setLoadAttempt((n) => n + 1); }}>
            Retry text controls
          </button>
        </div>
      )}
      <div className="tokens-workbench">
        <div className="tokens-input">
          <label className="tokens-label tokens-heading" htmlFor="token-text">Change the text</label>
          <p className="tokens-note">Encoding <code>{TOKEN_ENCODING}</code> · plain text</p>
          <textarea
            id="token-text" rows={3} value={text} disabled={!engine}
            aria-describedby="token-input-note"
            onChange={(event) => { setText(limitTokenText(event.target.value)); setSelectedIndex(0); }}
          />
          <p id="token-input-note" className="tokens-note">
            Up to {TOKEN_TEXT_LIMIT} characters. Your text stays in this browser.
            This count excludes chat formatting and other API request content.
          </p>
          {result.error && <p role="alert">{result.error}</p>}
        </div>
        <div className="tokens-output">
          <div className="tokens-output__bar">
            <p className="tokens-heading" role="status">{snapshot.ids.length} tokens</p>
            <label className="toggle">
              <input type="checkbox" checked={showIds} onChange={(event) => setShowIds(event.target.checked)} />
              Show token IDs
            </label>
          </div>
          <ol className="token-tiles" aria-label="Tokens in order">
            {snapshot.tiles.slice(0, DISPLAY_LIMIT).map((tile, index) => (
              <li key={`${index}-${tile.id}`}>
                <button
                  type="button" className="token-tile" aria-pressed={tile === selected}
                  aria-label={`Token ${index + 1}: ${showTokenText(tile.text)}; ID ${tile.id}`}
                  onClick={() => setSelectedIndex(index)}
                >
                  <span>{showTokenText(tile.text, "_")}</span>
                  {showIds && <small>{tile.id}</small>}
                </button>
              </li>
            ))}
          </ol>
          {snapshot.ids.length > DISPLAY_LIMIT && <p>Showing the first {DISPLAY_LIMIT} tokens. The total includes all tokens.</p>}
          {selected && (
            <p className="token-detail">
              Selected token ID <code>{selected.id}</code> · bytes in hexadecimal <code>{hexBytes(selected.bytes)}</code>
            </p>
          )}
          <p className="tokens-note">
            _ marks a space and ↵ marks a new line. A tile labeled “UTF-8 fragment” holds part of a character.
            Its bytes join with nearby tokens to recover the text.
          </p>
        </div>
      </div>
      <details className="disclosure tokens-disclosure">
        <summary>Reconstruct the text from the token IDs</summary>
        <pre className="tokens-reconstructed">{snapshot.decoded || "(empty text)"}</pre>
      </details>
      <details className="tokens-trace disclosure tokens-disclosure">
        <summary>Follow the byte-pair merges for one word</summary>
        <label className="tokens-label" htmlFor="merge-word">One word, using English letters</label>
        <input id="merge-word" type="text" maxLength={24} value={word} disabled={!engine}
          onChange={(event) => { setWord(event.target.value); setStepIndex(0); }} />
        <p className="tokens-note">
          This trace is limited to 1–24 English letters. It uses the same vocabulary ranks as the
          tokenizer above. A smaller rank takes priority; a rank is not a probability.
        </p>
        {traced.error && <p role="status">{traced.error}</p>}
        {trace && step && (
          <>
            <p>Step {visibleStep} of {trace.steps.length - 1}</p>
            <ul className="token-tiles" aria-label="Word pieces at this step">
              {step.pieces.map((piece, index) => <li className="merge-piece mono" key={index}>{piece}</li>)}
            </ul>
            <p>{step.pair === null ? "Start with one byte per letter." : <>Merged <code>{step.pair}</code> at rank {step.rank}.</>}</p>
            <div className="comp-row">
              <button type="button" className="button" disabled={visibleStep === 0} onClick={() => setStepIndex(visibleStep - 1)}>Previous merge</button>
              <button type="button" className="button" disabled={visibleStep >= trace.steps.length - 1} onClick={() => setStepIndex(visibleStep + 1)}>Next merge</button>
            </div>
            <p className="tokens-note">These are encoding steps using an existing vocabulary. This does not train a language model.</p>
          </>
        )}
      </details>
    </div>
  );
}
