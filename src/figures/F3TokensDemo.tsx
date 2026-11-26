import { DetailsPortal } from "../components/lesson/DetailsPortal";
import { memo, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import worked from "../fixtures/tokenizer-worked.json";
import { F3TokenTax } from "./F3TokenTax";
import {
  TOKEN_ENCODING, TOKEN_TEXT_LIMIT, hexBytes, limitTokenText, showTokenText,
  type TokenizerEngine, type TokenSnapshot, type TokenTile, type WordTrace,
} from "./tokenizer-model";

const DISPLAY_LIMIT = 160;

/** False in the static HTML and true once React has hydrated, so the loading message never shows without JavaScript. */
const noSubscription = () => () => {};
const useHydrated = () => useSyncExternalStore(noSubscription, () => true, () => false);
const ACTIVITIES = [
  { id: "split", label: "Split text" },
  { id: "compare", label: "Compare languages" },
  { id: "predict", label: "Predict a token" },
] as const;

/**
 * The tile buttons, memoized: a keystroke, a tile tap or the ID toggle
 * re-renders only what changed instead of every one of up to 160 tiles.
 */
const TokenTileItems = memo(function TokenTileItems({ tiles, selectedIndex, showIds, onSelect }: {
  tiles: readonly TokenTile[];
  selectedIndex: number;
  showIds: boolean;
  onSelect: (index: number) => void;
}) {
  return tiles.slice(0, DISPLAY_LIMIT).map((tile, index) => (
    <li key={`${index}-${tile.id}`}>
      <button
        type="button" className="token-tile" aria-pressed={index === selectedIndex}
        onClick={() => onSelect(index)}
      >
        <span>{showTokenText(tile.text)}</span>
        {showIds && <small>{tile.id}</small>}
        <span className="visually-hidden"> Token {index + 1}{!showIds && `, ID ${tile.id}`}</span>
      </button>
    </li>
  ));
});

export function F3TokensDemo({ children, workings, only }: {
  children?: ReactNode;
  workings?: ReactNode;
  /** Show one activity with no tab row (the F3 token machine places each one in its own station). */
  only?: "split" | "compare";
}) {
  const [chosen, setActivity] = useState<(typeof ACTIVITIES)[number]["id"]>("split");
  const activity = only ?? chosen;
  const [engine, setEngine] = useState<TokenizerEngine | null>(null);
  const hydrated = useHydrated();
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [text, setText] = useState(worked.snapshot.text);
  const [showIds, setShowIds] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [word, setWord] = useState(worked.trace.word);
  const [stepIndex, setStepIndex] = useState(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const tiles = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    let previousHeight = viewport.height;

    function keepFirstTileVisible() {
      const field = input.current;
      const firstTile = tiles.current?.firstElementChild;
      if (!viewport) return;
      const lostHeight = previousHeight - viewport.height;
      previousHeight = viewport.height;
      if (!field || !firstTile || document.activeElement !== field || viewport.scale !== 1) return;
      if (!window.matchMedia("(max-width: 899px)").matches) return;
      if (Math.max(lostHeight, window.innerHeight - viewport.height) < 100) return;

      const margin = 12;
      const header = document.querySelector(".site-header")?.getBoundingClientRect();
      const tabs = document.querySelector(".tab-bar")?.getBoundingClientRect();
      const fieldBounds = field.getBoundingClientRect();
      const visibleTop = Math.max(viewport.offsetTop, header?.bottom ?? 0) + margin;
      const visibleBottom = Math.min(
        viewport.offsetTop + viewport.height,
        tabs?.height ? tabs.top : Infinity,
      ) - margin;
      const contentBottom = Math.max(fieldBounds.bottom, firstTile.getBoundingClientRect().bottom);
      const offset = Math.min(Math.max(0, contentBottom - visibleBottom), fieldBounds.top - visibleTop);
      if (offset !== 0) window.scrollBy({ top: offset, behavior: "instant" });
    }

    viewport.addEventListener("resize", keepFirstTileVisible);
    return () => viewport.removeEventListener("resize", keepFirstTileVisible);
  }, []);

  useEffect(() => {
    // The Compare station uses the same tokenizer's precomputed passage snapshots.
    if (only === "compare") return;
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
  }, [loadAttempt, only]);

  // The field updates on every keystroke; tokenizing and redrawing the tiles
  // follow as a non-urgent update, so typing stays responsive on a slow phone.
  const tokenizedText = useDeferredValue(text);
  const result = useMemo((): { snapshot: TokenSnapshot; error: string | null } => {
    if (!engine) return { snapshot: worked.snapshot, error: null };
    try {
      return { snapshot: engine.inspect(tokenizedText), error: null };
    } catch {
      return { snapshot: worked.snapshot, error: "This text could not be encoded. The worked example remains below." };
    }
  }, [engine, tokenizedText]);
  const traced = useMemo((): { trace: WordTrace | null; error: string | null } => {
    if (!engine) return { trace: worked.trace, error: null };
    try {
      return { trace: engine.traceWord(word), error: null };
    } catch (error) {
      return { trace: null, error: error instanceof Error ? error.message : "This word could not be traced." };
    }
  }, [engine, word]);

  const { snapshot } = result;
  const selectedTile = Math.min(selectedIndex, snapshot.tiles.length - 1);
  const selected = snapshot.tiles[selectedTile];
  const trace = traced.trace;
  const visibleStep = Math.min(stepIndex, (trace?.steps.length ?? 1) - 1);
  const step = trace?.steps[visibleStep];

  return (
    <div className="tokens-demo">
      {!only && <div className="comp-row" role="group" aria-label="Figure activities">
        {ACTIVITIES.filter(({ id }) => id !== "predict" || children).map(({ id, label }) => (
          <button key={id} type="button" className="button" aria-pressed={activity === id} onClick={() => setActivity(id)}>
            {label}
          </button>
        ))}
      </div>}

      {only !== "compare" && <div hidden={activity !== "split"}>
        {loadFailed && (
          <div role="status">
            <p>Text controls could not load. You can still inspect the worked example.</p>
            <button type="button" className="button" onClick={() => { setLoadFailed(false); setLoadAttempt((n) => n + 1); }}>
              Retry text controls
            </button>
          </div>
        )}
        <label className="tokens-label" htmlFor="token-text">{only ? "Feed the machine some text" : "Change the text"}</label>
        <textarea
          ref={input} id="token-text" rows={3} value={text} disabled={!engine}
          aria-describedby="token-input-note"
          onChange={(event) => { setText(limitTokenText(event.target.value)); setSelectedIndex(0); }}
        />
        {result.error && <p role="alert">{result.error}</p>}
        {/* Same line, same height: the count returns when the vocabulary arrives, so nothing below shifts. */}
        <p role="status">
          {hydrated && !engine && !loadFailed
            ? "Loading the tokenizer…"
            : <strong>{snapshot.ids.length} tokens</strong>}
        </p>
        <label className="toggle">
          <input type="checkbox" checked={showIds} onChange={(event) => setShowIds(event.target.checked)} />
          Show token IDs
        </label>
        <ol ref={tiles} className="token-tiles" aria-label="Tokens in order">
          <TokenTileItems tiles={snapshot.tiles} selectedIndex={selectedTile} showIds={showIds} onSelect={setSelectedIndex} />
        </ol>
        <p id="token-input-note" className="tokens-note">
          Up to {TOKEN_TEXT_LIMIT} characters. Once the controls load, your text stays in this browser.
          This count does not include chat formatting or other API request content.
        </p>
        {snapshot.ids.length > DISPLAY_LIMIT && <p>Showing the first {DISPLAY_LIMIT} tokens. The total includes all tokens.</p>}
      </div>}
      {only !== "split" && <div hidden={activity !== "compare"}>
        <F3TokenTax engine={engine} />
      </div>}
      {children && <div hidden={activity !== "predict"}>{children}</div>}

      {only !== "compare" && <DetailsPortal className="disclosure tokens-disclosure">
        <div hidden={activity !== "split"}>
          <p className="mono">Encoding: {TOKEN_ENCODING} (plain text only)</p>
          {selected && (
            <p className="token-detail">
              Selected token ID <code>{selected.id}</code> · bytes in hexadecimal: <code>{hexBytes(selected.bytes)}</code>
            </p>
          )}
          <p className="tokens-note">
            ␠ marks a space. ↵ marks a new line. A token can hold only part of a character.
            Tiles that say "UTF-8 fragment" contain bytes that the tokenizer joins to recover the text.
          </p>
          <p><strong>Text rebuilt from the token IDs</strong></p>
          <pre className="tokens-reconstructed">{snapshot.decoded || "(empty text)"}</pre>
          <div className="tokens-trace">
            <p><strong>Follow the byte-pair merges for one word</strong></p>
            <label className="tokens-label" htmlFor="merge-word">One word, using English letters</label>
            <input id="merge-word" type="text" maxLength={24} value={word} disabled={!engine}
              onChange={(event) => { setWord(event.target.value); setStepIndex(0); }} />
            <p className="tokens-note">
              Enter 1 to 24 English letters to see the merge steps. This demo uses the same vocabulary ranks as the
              tokenizer above. Smaller ranks merge first. A rank gives the order of a merge.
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
          </div>
        </div>
        {workings}
      </DetailsPortal>}
    </div>
  );
}
