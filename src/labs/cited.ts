/** Source ids cited with `[@id]` in a block of text, in reading order. */
export const citedIds = (texts: string[]) =>
  texts.flatMap((t) => [...t.matchAll(/\[@([a-z0-9]+(?:-[a-z0-9]+)*)\]/g)].map((m) => m[1]!));
