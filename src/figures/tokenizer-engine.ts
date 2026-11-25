/** Heavy vocabulary and real encoding. Loaded dynamically by F3TokensDemo. */
import { decode, encode } from "gpt-tokenizer/encoding/cl100k_base";
import ranks from "gpt-tokenizer/bpeRanks/cl100k_base";
import type { MergeStep, TokenizerEngine, TokenSnapshot, WordTrace } from "./tokenizer-model";

const encoder = new TextEncoder();
const strictDecoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
// Treat a pasted special-token spelling as ordinary text, not a control token.
const plainTextOptions = { disallowedSpecial: new Set<string>() };

function tokenBytes(id: number): Uint8Array {
  const entry = ranks[id];
  if (entry === undefined) throw new Error(`No byte sequence for token ${id}.`);
  return typeof entry === "string" ? encoder.encode(entry) : Uint8Array.from(entry);
}

function inspect(text: string): TokenSnapshot {
  const ids = encode(text, plainTextOptions);
  const tiles = ids.map((id) => {
    const bytes = tokenBytes(id);
    let tokenText: string | null = null;
    try {
      tokenText = strictDecoder.decode(bytes);
    } catch {
      // A byte fragment is legitimate. Do not replace it with a fake character.
    }
    return { id, bytes: Array.from(bytes), text: tokenText };
  });
  return { text, ids, tiles, decoded: decode(ids) };
}

let wordRanks: Map<string, number> | undefined;

function getWordRanks(): Map<string, number> {
  if (!wordRanks) {
    wordRanks = new Map();
    ranks.forEach((entry, rank) => {
      if (typeof entry === "string" && /^[A-Za-z]+$/.test(entry)) wordRanks!.set(entry, rank);
    });
  }
  return wordRanks;
}

/**
 * Real byte-pair merges for one ASCII word, using the same vocabulary ranks.
 * The limit keeps every step easy to inspect and bounds the quadratic trace work.
 * This is not the model's training process or a trace for arbitrary Unicode.
 */
function traceWord(word: string): WordTrace {
  if (!/^[A-Za-z]{1,24}$/.test(word)) throw new Error("Use one word with 1 to 24 English letters to see the merge steps.");
  const lookup = getWordRanks();
  const pieces = word.split("");
  const steps: MergeStep[] = [{ pieces: [...pieces], pair: null, rank: null }];
  while (pieces.length > 1) {
    let bestIndex = -1;
    let bestRank = Infinity;
    for (let i = 0; i < pieces.length - 1; i++) {
      const rank = lookup.get(pieces[i]! + pieces[i + 1]!);
      if (rank !== undefined && rank < bestRank) {
        bestIndex = i;
        bestRank = rank;
      }
    }
    if (bestIndex < 0) break;
    const pair = pieces[bestIndex]! + pieces[bestIndex + 1]!;
    pieces.splice(bestIndex, 2, pair);
    steps.push({ pieces: [...pieces], pair, rank: bestRank });
  }
  const ids = pieces.map((piece) => {
    const rank = lookup.get(piece);
    if (rank === undefined) throw new Error("Missing vocabulary entry in merge trace.");
    return rank;
  });
  const actual = encode(word, plainTextOptions);
  if (actual.length !== ids.length || actual.some((id, i) => id !== ids[i])) {
    throw new Error("This word's trace does not match the production tokenizer.");
  }
  return { word, steps, ids };
}

export const tokenizerEngine: TokenizerEngine = { inspect, traceWord };
