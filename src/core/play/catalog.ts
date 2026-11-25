/**
 * Human or AI? item catalog. The spec lives in content/play/human-or-ai.yaml; this file
 * validates it and joins each item to its source or recorded output. Pure functions, so the
 * tests can check provenance without a build.
 */
import { z } from "zod";
import type { RecordedOutput, Source } from "../contracts/registry";

const Slug = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/);
const Tells = z.array(z.string().min(1)).min(1);

const HumanSpec = z.strictObject({
  id: Slug,
  kind: z.literal("human"),
  group: Slug,
  source: z.string().min(1),
  location: z.string().min(1),
  text: z.string().min(1),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  tells: Tells,
});

const AiSpec = z.strictObject({
  id: Slug,
  kind: z.literal("ai"),
  group: Slug,
  recording: z.string().min(1),
  tells: Tells,
});

export const PlaySpec = z.strictObject({
  round: Slug,
  items: z.array(z.discriminatedUnion("kind", [HumanSpec, AiSpec])).min(1),
});
export type PlaySpec = z.infer<typeof PlaySpec>;

export type Verdict = "human" | "ai";

export interface HumanOrigin {
  kind: "human";
  author: string;
  title: string;
  location: string;
  license: string;
  sourceId: string;
}

export interface AiOrigin {
  kind: "ai";
  model: string;
  date: string;
  prompt: string;
  recordingId: string;
}

export interface PlayItem {
  id: string;
  answer: Verdict;
  group: string;
  text: string;
  tells: string[];
  origin: HumanOrigin | AiOrigin;
}

/** Joins the spec to the registry. Throws on anything that would weaken provenance. */
export function buildCatalog(spec: PlaySpec, sources: readonly Source[], recordings: readonly RecordedOutput[]): PlayItem[] {
  const ids = new Set<string>();
  return spec.items.map((item) => {
    if (ids.has(item.id)) throw new Error(`Human or AI: duplicate item id "${item.id}".`);
    ids.add(item.id);

    if (item.kind === "human") {
      const source = sources.find((entry) => entry.id === item.source);
      if (!source) throw new Error(`Human or AI: ${item.id} cites unknown source "${item.source}".`);
      if (!source.license || !/public domain|CC BY/i.test(source.license)) {
        throw new Error(`Human or AI: ${item.id} needs a public-domain or Creative Commons source.`);
      }
      if (!source.verified) throw new Error(`Human or AI: source "${source.id}" is not verified.`);
      if (!source.usedIn.includes("play-human-or-ai")) {
        throw new Error(`Human or AI: source "${source.id}" must list play-human-or-ai in usedIn.`);
      }
      return {
        id: item.id,
        answer: "human",
        group: item.group,
        text: item.text,
        tells: item.tells,
        origin: {
          kind: "human",
          author: source.authors.join(", "),
          title: source.title,
          location: item.location,
          license: source.license,
          sourceId: source.id,
        },
      };
    }

    const recording = recordings.find((entry) => entry.id === item.recording);
    if (!recording) throw new Error(`Human or AI: ${item.id} uses unknown recording "${item.recording}".`);
    if (recording.edits.length) throw new Error(`Human or AI: ${item.id} must use an unedited recording.`);
    return {
      id: item.id,
      answer: "ai",
      group: item.group,
      text: recording.output,
      tells: item.tells,
      origin: {
        kind: "ai",
        model: recording.model,
        date: recording.date,
        prompt: recording.prompt,
        recordingId: recording.id,
      },
    };
  });
}
