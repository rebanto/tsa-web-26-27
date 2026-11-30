/** Build-time only: the engine catalog for this build's lessons. */
import { parse as parseYaml } from "yaml";
import { lessons } from "../content";
import type { EngineCatalog } from "./catalog";
import { buildEngineCatalog } from "./catalog-build";

const placementFiles = import.meta.glob<string>("/content/placement.yaml", { eager: true, query: "?raw", import: "default" });
let cached: EngineCatalog | null = null;

export function engineCatalog(): EngineCatalog {
  const raw = Object.values(placementFiles)[0];
  return (cached ??= buildEngineCatalog(lessons(), raw ? parseYaml(raw) : []));
}
