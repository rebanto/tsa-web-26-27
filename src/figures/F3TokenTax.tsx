// cspell:ignore Petrov
/**
 * Token Tax: one aligned FLORES-200 sentence in four languages, counted by the
 * same pinned tokenizer as the rest of Fig. 4.3. Predict (with the dial), then
 * reveal four bars. Counts come from the real encoder: the precomputed fixture
 * before the vocabulary loads, the live engine after. Nothing is typed in.
 */
import { useCallback, useId, useMemo, useRef, useState } from "react";
import tax from "../fixtures/token-tax.json";
import { ConfidenceDial } from "../components/checks/ConfidenceDial";
import { CONFIDENCE_LABELS, type Confidence } from "../core/contracts/vocab";
import { TOKEN_ENCODING, hexBytes, showTokenText, type TokenizerEngine, type TokenSnapshot } from "./tokenizer-model";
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

export function F3TokenTax({ engine }: { engine: TokenizerEngine | null }) {
  const name = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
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
    <section className="tax" aria-labelledby={`${name}-title`}>
      <h2 className="tax__title" id={`${name}-title`} tabIndex={-1} ref={heading}>Token Tax: four versions of a sentence</h2>
      <p>
        Read the English sentence and its three translations. All four describe a needle floating
        on water. The tokenizer above (<span className="mono">{TOKEN_ENCODING}</span>) counts the pieces in each version.
      </p>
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
          <ConfidenceDial value={confidence} onChange={setConfidence} />
          <button
            type="button" className="button" data-variant="primary"
            disabled={guess === null || confidence === null}
            onClick={() => { setRevealed(true); setSelected(top[0]!.code); }}
          >
            Reveal the token counts
          </button>
          <p className="tokens-note">This guess is just for practice.</p>
        </fieldset>
      ) : (
        <>
          {guessed && confidence !== null && (
            <p className="tax__verdict" tabIndex={-1} ref={focusResult}>
              You picked {guessed.name} and rated your confidence “{CONFIDENCE_LABELS[confidence]}.”{" "}
              {top.map((row) => row.name).join(" and ")} came out on top with {max} tokens
              {top[0]!.code !== english.code && <> ({timesEnglish(top[0]!, english)} as many as English)</>}.
            </p>
          )}
          <p className="tax__label" id={`${name}-bars`}>Select a bar to see how the tokenizer split that version.</p>
          <ul className="tax__bars" aria-labelledby={`${name}-bars`}>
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

          <p>
            The translations express the same idea in different words. Spanish leaves out what the needle is made of.
            Another tokenizer could split these texts differently. More tokens take up more room in a model&apos;s
            prompt and can cost more on services that charge by the token.
            {" "}<a href="https://arxiv.org/abs/2305.15425">Read the study by Petrov and colleagues</a>.
          </p>
          <button
            type="button" className="button"
            onClick={() => { heading.current?.focus(); setRevealed(false); setGuess(null); setConfidence(null); setSelected(null); }}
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
}
