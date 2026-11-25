// cspell:ignore Petrov
/**
 * Token Tax: one aligned FLORES-200 sentence in four languages, counted by the
 * same pinned tokenizer as the rest of Fig. 4.3. Predict, then
 * reveal four bars. Counts come from the real encoder: the precomputed fixture
 * before the vocabulary loads, the live engine after. Nothing is typed in.
 */
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import tax from "../fixtures/token-tax.json";
import { hexBytes, showTokenText, type TokenizerEngine, type TokenSnapshot } from "./tokenizer-model";
import { TOKEN_TAX_PASSAGE as PASSAGE, mostTokens, timesEnglish, tokenTaxRow, type TokenTaxRow } from "./tokenizer-passage";

const precomputed = tax.snapshots as Record<string, TokenSnapshot>;

/** The four snapshots: live from the engine once it loads, precomputed before. */
export function tokenTaxSnapshots(engine: TokenizerEngine | null): TokenSnapshot[] {
  return PASSAGE.versions.map((version) => {
    if (engine) return engine.inspect(version.text);
    const snapshot = precomputed[version.code];
    if (!snapshot || snapshot.text !== version.text) throw new Error(`Token Tax fixture is stale for ${version.code}. Run npm run tokenizer:example.`);
    return snapshot;
  });
}

function TaxDetail({ row, snapshot }: { row: TokenTaxRow; snapshot: TokenSnapshot }) {
  const fragments = snapshot.tiles.filter((tile) => tile.text === null).length;
  return (
    <div className="tax__detail">
      <p>
        <strong>{row.name}:</strong> {row.tokens} tokens · {row.characters} Unicode code points · {row.bytes} bytes.{" "}
        {fragments > 0
          ? `${fragments} tiles hold bytes that form only part of a character. The dashed tiles show those bytes as hex numbers.`
          : "All tiles show complete characters."}
      </p>
      <ol className="token-tiles" aria-label={`${row.name} tokens in order`}>
        {snapshot.tiles.map((tile, index) =>
          tile.text === null ? (
            <li key={`${index}-${tile.id}`} className="merge-piece tax__fragment" aria-label={`Part of a character: bytes ${hexBytes(tile.bytes)}`}>
              {hexBytes(tile.bytes)}
            </li>
          ) : (
            <li key={`${index}-${tile.id}`} className="merge-piece" lang={row.lang}>{showTokenText(tile.text)}</li>
          ),
        )}
      </ol>
    </div>
  );
}

/**
 * The first layout of Devanagari and Hangul makes the browser find and shape
 * fallback fonts. On a 4× throttled phone profile that took about 130 ms of
 * layout inside the "Compare languages" tap. Measuring the same sentences on
 * a canvas while the page is idle fills the same font caches without drawing
 * anything, one sentence per idle period so no single task gets long.
 */
function useWarmTextShaping(element: { current: HTMLElement | null }, texts: readonly string[]) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const idle = window.requestIdleCallback?.bind(window) ?? ((callback: () => void) => window.setTimeout(callback, 200));
    const cancel = window.cancelIdleCallback?.bind(window) ?? window.clearTimeout.bind(window);
    let context: CanvasRenderingContext2D | null | undefined;
    let fonts: string[] = [];
    let index = 0;
    let handle = idle(function warmNext() {
      const node = element.current;
      if (!node) return;
      if (context === undefined) {
        context = document.createElement("canvas").getContext("2d");
        const style = getComputedStyle(node);
        const mono = style.getPropertyValue("--font-mono").trim();
        // The sentences use the text face; their token tiles use the mono face.
        fonts = [style.fontFamily, mono].filter(Boolean).map((family) => `${style.fontSize} ${family}`);
      }
      if (!context) return;
      const text = texts[index++];
      if (text === undefined) return;
      for (const font of fonts) {
        context.font = font;
        context.measureText(text);
      }
      handle = idle(warmNext);
    });
    return () => cancel(handle);
  }, [element, texts]);
}

const PASSAGE_TEXTS = PASSAGE.versions.map((version) => version.text);

export const F3TokenTax = memo(function F3TokenTax({ engine }: { engine: TokenizerEngine | null }) {
  const name = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const section = useRef<HTMLElement>(null);
  useWarmTextShaping(section, PASSAGE_TEXTS);
  const [guess, setGuess] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const snapshots = useMemo(() => tokenTaxSnapshots(engine), [engine]);
  const rows: TokenTaxRow[] = PASSAGE.versions.map((version, i) => tokenTaxRow(version, snapshots[i]!.ids));
  const english = rows[0]!;
  const top = mostTokens(rows);
  const max = top[0]!.tokens;
  const guessed = rows.find((row) => row.code === guess);
  const shown = rows.findIndex((row) => row.code === selected);
  const focusResult = useCallback((element: HTMLParagraphElement | null) => element?.focus(), []);

  return (
    <section className="tax" aria-labelledby={`${name}-title`} ref={section}>
      <h2 className="tax__title" id={`${name}-title`} tabIndex={-1} ref={heading}>Token Tax: four versions of one sentence</h2>
      <ul className="tax__texts">
        {PASSAGE.versions.map((version) => (
          <li key={version.code}>
            <span className="tax__label">{version.name} · {version.script}</span>
            <span lang={version.lang}>{version.text}</span>
          </li>
        ))}
      </ul>

      {!revealed ? (
        <fieldset className="tax__predict">
          <legend>
            Which version will take the most tokens?
          </legend>
          <div className="mc-list">
            {rows.map((row) => (
              <label key={row.code} className="mc-option">
                <input type="radio" name={name} checked={guess === row.code} onChange={() => setGuess(row.code)} />
                <span>{row.name}</span>
              </label>
            ))}
          </div>
          <button
            type="button" className="button" data-variant="primary"
            disabled={guess === null}
            onClick={() => { setRevealed(true); setSelected(top[0]!.code); }}
          >
            Reveal the token counts
          </button>
        </fieldset>
      ) : (
        <>
          {guessed && (
            <p className="tax__verdict" tabIndex={-1} ref={focusResult}>
              You picked {guessed.name}.{" "}
              {top.map((row) => row.name).join(" and ")} came out on top with {max} tokens
              {top[0]!.code !== english.code && <> ({timesEnglish(top[0]!, english)} as many as English)</>}.
            </p>
          )}
          <ul className="tax__bars" aria-label="Token counts by language">
            {rows.map((row) => (
              <li key={row.code}>
                <button
                  type="button" className="tax__bar" aria-pressed={row.code === selected}
                  aria-label={`${row.name}: ${row.tokens} tokens`}
                  onClick={() => setSelected(row.code)}
                >
                  <span className="tax__name">{row.name}</span>
                  <span className="tax__track" aria-hidden="true">
                    <span className="tax__fill" style={{ width: `${(row.tokens / max) * 100}%` }} />
                  </span>
                  <span className="tax__count mono">{row.tokens}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="tax__axis mono" aria-hidden="true"><span>0</span><span>{max} tokens</span></p>

          {shown >= 0 && <TaxDetail row={rows[shown]!} snapshot={snapshots[shown]!} />}

          <button
            type="button" className="button"
            onClick={() => { heading.current?.focus(); setRevealed(false); setGuess(null); setSelected(null); }}
          >
            Guess again
          </button>
        </>
      )}

      <p className="tax__credit">
        From {PASSAGE.dataset} {PASSAGE.split} set, sentence {PASSAGE.row}, {PASSAGE.credit},{" "}
        <a href={PASSAGE.licenseUrl}>{PASSAGE.license}</a>. The sentences are unchanged from the {PASSAGE.archiveLastModified} archive. The English comes from{" "}
        <a href={PASSAGE.originUrl}>{PASSAGE.origin}</a>. <a href={PASSAGE.datasetUrl}>About {PASSAGE.dataset}</a>.
      </p>
    </section>
  );
});
