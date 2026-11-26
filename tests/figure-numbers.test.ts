import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Figure numbers run across the whole site (4.1, 4.2, ...), so two lessons must never share one. */
describe("lesson figure numbers", () => {
  it("are unique across every section", () => {
    const root = join(process.cwd(), "content/lessons");
    const seen = new Map<string, string>();
    for (const section of readdirSync(root)) {
      for (const file of readdirSync(join(root, section)).filter((f) => f.endsWith(".md"))) {
        const match = /\n {2}number: "([^"]+)"/.exec(readFileSync(join(root, section, file), "utf8"));
        if (!match) continue;
        const number = match[1]!;
        expect(seen.get(number), `figure ${number} is used by ${seen.get(number)} and ${file}`).toBeUndefined();
        seen.set(number, file);
      }
    }
    expect(seen.size).toBeGreaterThan(0);
  });
});
