/** Regenerates the small SSR worked state from the pinned real tokenizer. */
import { writeFileSync } from "node:fs";
import { tokenizerEngine } from "../src/figures/tokenizer-engine";
import { TOKEN_ENCODING, TOKENIZER_VERSION, TOKEN_WORKED_TEXT } from "../src/figures/tokenizer-model";

const fixture = {
  encoding: TOKEN_ENCODING,
  packageVersion: TOKENIZER_VERSION,
  snapshot: tokenizerEngine.inspect(TOKEN_WORKED_TEXT),
  trace: tokenizerEngine.traceWord("tokenization"),
};
writeFileSync(new URL("../src/fixtures/tokenizer-worked.json", import.meta.url), JSON.stringify(fixture, null, 2) + "\n");
console.log(`Generated worked tokenizer state: ${fixture.snapshot.ids.length} tokens (${TOKEN_ENCODING}).`);
