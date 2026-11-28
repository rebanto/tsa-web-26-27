export const stages = [
  { id: "tokens", label: "Tokens", lesson: "f3-tokens-next-word", lessonLabel: "F3 Tokens and next words", description: "The tokenizer splits the prompt into pieces. Each piece has a numeric ID in the model’s vocabulary." },
  { id: "embeddings", label: "Embeddings", lesson: "f8-embeddings", lessonLabel: "F8 Embeddings", description: "The model looks up a learned list of numbers for each token. It adds a separate signal for position." },
  { id: "attention", label: "Attention", lesson: "f22-attention", lessonLabel: "F22 Attention", description: "Each head mixes information from the selected token and earlier tokens. Thicker lines carry more weight." },
  { id: "mlp", label: "MLP", lesson: "f21-transformers", lessonLabel: "F21 Transformers", description: "A small network called an MLP updates each position on its own. GPT-2 repeats attention and this network in every layer." },
  { id: "logits", label: "Logits", lesson: "f21-transformers", lessonLabel: "F21 Transformers", description: "After the final layer, the last position gives each possible next token a score called a logit." },
  { id: "probabilities", label: "Chances", lesson: "f5-temperature", lessonLabel: "F5 Temperature", description: "Softmax turns every score into a chance. Lower temperatures concentrate more chance on the highest scores." },
] as const;

export const stageX = [63, 169, 276, 414, 521, 619];
export const tokenY = (index: number) => 92 + index * 34;

export function attentionPath(from: number, to: number) {
  return `M 186 ${tokenY(from)} C 241 ${tokenY(from)}, 302 ${tokenY(to)}, 360 ${tokenY(to)}`;
}
