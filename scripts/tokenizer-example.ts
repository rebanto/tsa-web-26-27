/** Regenerates the small SSR worked states from the pinned real tokenizer. */
import { writeFileSync } from "node:fs";
import { tokenizerEngine } from "../src/figures/tokenizer-engine";
import { TOKEN_ENCODING, TOKENIZER_VERSION, TOKEN_WORKED_TEXT } from "../src/figures/tokenizer-model";
import { TOKEN_TAX_PASSAGE } from "../src/figures/tokenizer-passage";

const fixture = {
  encoding: TOKEN_ENCODING,
  packageVersion: TOKENIZER_VERSION,
  snapshot: tokenizerEngine.inspect(TOKEN_WORKED_TEXT),
  trace: tokenizerEngine.traceWord("tokenization"),
};
writeFileSync(new URL("../src/fixtures/tokenizer-worked.json", import.meta.url), JSON.stringify(fixture, null, 2) + "\n");
console.log(`Generated worked tokenizer state: ${fixture.snapshot.ids.length} tokens (${TOKEN_ENCODING}).`);

// Token Tax: the same FLORES-200 row in four languages, encoded by the same tokenizer.
const tax = {
  encoding: TOKEN_ENCODING,
  packageVersion: TOKENIZER_VERSION,
  sourceId: TOKEN_TAX_PASSAGE.sourceId,
  row: TOKEN_TAX_PASSAGE.row,
  snapshots: Object.fromEntries(TOKEN_TAX_PASSAGE.versions.map((v) => [v.code, tokenizerEngine.inspect(v.text)])),
};
writeFileSync(new URL("../src/fixtures/token-tax.json", import.meta.url), JSON.stringify(tax) + "\n");
console.log(
  `Generated Token Tax state: ${Object.entries(tax.snapshots).map(([code, s]) => `${code} ${s.ids.length}`).join(", ")}.`,
);
