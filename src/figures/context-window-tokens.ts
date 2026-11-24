/**
 * F4: the sample chat split into tokens by the real cl100k_base encoder.
 * Imported only by .astro files, so it runs at build time and the islands ship
 * no vocabulary.
 */
import { encode } from "gpt-tokenizer/encoding/cl100k_base";
import ranks from "gpt-tokenizer/bpeRanks/cl100k_base";
import type { ChatTurn } from "./context-window";
import { F4_CHAT, F4_RESTATED } from "./f4-chat";

const utf8 = new TextEncoder();
const strict = new TextDecoder("utf-8", { fatal: true });

/** Each token's text, in order. */
export const pieces = (text: string): string[] =>
  encode(text, { disallowedSpecial: new Set<string>() }).map((id) => {
    const entry = ranks[id];
    const bytes = typeof entry === "string" ? utf8.encode(entry) : Uint8Array.from(entry ?? []);
    try {
      return strict.decode(bytes);
    } catch {
      return "�"; // Never reached by this English sample; tested.
    }
  });

/** The sample chat and its restated last message, as token lists. */
export function chatTokens(): { turns: ChatTurn[]; restated: ChatTurn } {
  const turns: ChatTurn[] = F4_CHAT.map((t) => ({ speaker: t.speaker, tokens: pieces(t.text), ...("rule" in t && t.rule ? { rule: true } : {}) }));
  return { turns, restated: { speaker: "Student", tokens: pieces(F4_RESTATED) } };
}
