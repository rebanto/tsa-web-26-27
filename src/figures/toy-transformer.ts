// cspell:ignore unembed unembedding
/**
 * A tiny Transformer layer with numbers we picked by hand (F21 and F22). It is
 * not trained and accepts six input words. It runs the real steps in order: token
 * embeddings plus a position signal, one causal attention head
 * (softmax(q·k / √d_k), then a weighted sum of values), a position-wise MLP,
 * and an unembedding with a softmax over four next tokens.
 *
 * The job: after "The keys to the cabinet", the next word should agree with
 * the subject ("keys", so "are"), not with the nearest noun ("cabinet").
 */
export const DIMS = ["noun", "number", "position", "function word", "says are", "says is"] as const;
export const D = DIMS.length;
export type Vector = readonly number[];

/** Embeddings. number is +1 for plural nouns, −1 for singular ones. */
export const EMBEDDINGS: Record<string, Vector> = {
  the: [0, 0, 0, 1, 0, 0],
  to: [0, 0, 0, 1, 0, 0],
  key: [1, -1, 0, 0, 0, 0],
  keys: [1, 1, 0, 0, 0, 0],
  cabinet: [1, -1, 0, 0, 0, 0],
  cabinets: [1, 1, 0, 0, 0, 0],
};

export const SUBJECTS = ["keys", "key"] as const;
export const OBJECTS = ["cabinet", "cabinets"] as const;
export type Subject = (typeof SUBJECTS)[number];
export type ObjectNoun = (typeof OBJECTS)[number];

export function sentence(subject: Subject, object: ObjectNoun): string[] {
  return ["the", subject, "to", "the", object];
}

/** The position signal: 1 for the first word, shrinking by 0.2 per word. */
export const positionSignal = (i: number) => 1 - i * 0.2;

/** Query and key size. Scores are divided by √D_K. */
export const D_K = 2;
/** A noun asks for nouns that came early: q = 4 × [noun, noun]. */
export const query = (x: Vector, strength = 1): Vector => [4 * strength * x[0]!, 4 * strength * x[0]!];
/** Each word offers k = [noun, position]. */
export const key = (x: Vector): Vector => [x[0]!, x[2]!];
/** Each word passes on 3 × its number, into the number slot. */
export const value = (x: Vector): Vector => [0, 3 * x[1]!, 0, 0, 0, 0];

export const dot = (a: Vector, b: Vector) => a.reduce((sum, v, i) => sum + v * b[i]!, 0);
export const add = (a: Vector, b: Vector): Vector => a.map((v, i) => v + b[i]!);
export const scale = (a: Vector, s: number): Vector => a.map((v) => v * s);

/** Softmax, shifted by the largest score first so e^score can't overflow. */
export function softmax(scores: readonly number[]): number[] {
  const top = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - top));
  const total = exps.reduce((sum, e) => sum + e, 0);
  return exps.map((e) => e / total);
}

/** Next-token candidates and how the unembedding scores them. */
export const NEXT_TOKENS = ["are", "is", "the", "and"] as const;
export function unembed(r: Vector): number[] {
  const [noun, , , fn, saysAre, saysIs] = r as [number, number, number, number, number, number];
  return [2 * saysAre + noun, 2 * saysIs + noun, 2 * fn, 0.5 * noun];
}

/** The position-wise MLP: two ReLU neurons read the number slot and vote. */
export function mlp(r: Vector): { hidden: [number, number]; out: Vector } {
  const plural = Math.max(0, r[1]!);
  const singular = Math.max(0, -r[1]!);
  return { hidden: [plural, singular], out: [0, 0, 0, 0, 2 * plural, 2 * singular] };
}

export interface AttentionRow {
  /** Raw q·k / √d_k for each position up to this one. */
  scores: number[];
  weights: number[];
  output: Vector;
}

export interface Position {
  token: string;
  /** Token embedding plus position signal. */
  input: Vector;
  attention: AttentionRow;
  /** After attention is added (the residual stream). */
  mixed: Vector;
  hidden: [number, number];
  /** After the MLP's output is added. */
  final: Vector;
}

export interface Run {
  tokens: string[];
  positions: Position[];
  /** Next-token logits and chances, read from the last position. */
  logits: number[];
  probs: number[];
}

export interface RunOptions {
  attention?: boolean;
  /** Multiplies every query (F22's slider). 1 is the toy as built. */
  strength?: number;
}

export function attend(inputs: readonly Vector[], i: number, strength = 1): AttentionRow {
  const q = query(inputs[i]!, strength);
  const scores = inputs.slice(0, i + 1).map((x) => dot(q, key(x)) / Math.sqrt(D_K));
  const weights = softmax(scores);
  const output = weights.reduce<Vector>((sum, w, j) => add(sum, scale(value(inputs[j]!), w)), new Array(D).fill(0));
  return { scores, weights, output };
}

export function run(tokens: readonly string[], { attention = true, strength = 1 }: RunOptions = {}): Run {
  const inputs = tokens.map((t, i) => {
    const e = EMBEDDINGS[t];
    if (!e) throw new Error(`The toy has no embedding for "${t}".`);
    return add(e, [0, 0, positionSignal(i), 0, 0, 0]);
  });
  const positions = tokens.map((token, i) => {
    const row = attend(inputs, i, strength);
    const mixed = attention ? add(inputs[i]!, row.output) : inputs[i]!;
    const { hidden, out } = mlp(mixed);
    return { token, input: inputs[i]!, attention: row, mixed, hidden, final: add(mixed, out) };
  });
  const logits = unembed(positions.at(-1)!.final);
  return { tokens: [...tokens], positions, logits, probs: softmax(logits) };
}

export const round = (n: number, places = 2) => {
  const v = Math.round(n * 10 ** places) / 10 ** places;
  return Object.is(v, -0) ? 0 : v;
};
