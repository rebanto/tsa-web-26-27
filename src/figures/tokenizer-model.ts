/** Shared light types. This file must not import the large vocabulary. */
export const TOKEN_ENCODING = "cl100k_base";
export const TOKENIZER_VERSION = "4.1.2";
export const TOKEN_TEXT_LIMIT = 512;
export const TOKEN_WORKED_TEXT = "AI can sound right and still be wrong.";

export interface TokenTile {
  id: number;
  bytes: number[];
  /** Null when a token ends or starts inside a UTF-8 character. */
  text: string | null;
}

export interface TokenSnapshot {
  text: string;
  ids: number[];
  tiles: TokenTile[];
  decoded: string;
}

export interface MergeStep {
  pieces: string[];
  pair: string | null;
  rank: number | null;
}

export interface WordTrace {
  word: string;
  steps: MergeStep[];
  ids: number[];
}

export interface TokenizerEngine {
  inspect(text: string): TokenSnapshot;
  traceWord(word: string): WordTrace;
}

export function limitTokenText(text: string): string {
  // Count code points, so truncation never cuts a valid surrogate pair in half.
  return Array.from(text).slice(0, TOKEN_TEXT_LIMIT).join("");
}

export function showTokenText(text: string | null, spaceMarker = "␠"): string {
  if (text === null) return "UTF-8 fragment";
  return text.replace(/ /g, spaceMarker).replace(/\n/g, "↵").replace(/\r/g, "␍").replace(/\t/g, "⇥");
}

export function hexBytes(bytes: readonly number[]): string {
  return bytes.map((byte) => byte.toString(16).padStart(2, "0")).join(" ");
}
