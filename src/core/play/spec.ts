/** Loads content/play/human-or-ai.yaml at build time. */
import { parse } from "yaml";
import { PlaySpec } from "./catalog";

const files = import.meta.glob<string>("/content/play/human-or-ai.yaml", { eager: true, query: "?raw", import: "default" });

export function playSpec(): PlaySpec {
  const [raw] = Object.values(files);
  if (raw === undefined) throw new Error("Missing content/play/human-or-ai.yaml.");
  return PlaySpec.parse(parse(raw));
}
