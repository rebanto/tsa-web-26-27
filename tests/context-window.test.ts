import { describe, expect, it } from "vitest";
import { encode } from "gpt-tokenizer/encoding/cl100k_base";
import { applyWindow, type ChatTurn } from "../src/figures/context-window";
import { F4_CHAT, F4_RESTATED, F4_WINDOWS } from "../src/figures/f4-chat";

const turn = (n: number, rule = false): ChatTurn => ({ speaker: "Student", tokens: Array.from({ length: n }, (_, i) => `t${i}`), ...(rule ? { rule } : {}) });

describe("context window", () => {
  it("keeps everything when the chat fits", () => {
    const r = applyWindow([turn(10, true), turn(5)], 45);
    expect(r).toMatchObject({ total: 15, outside: 0, rule: "in" });
  });

  it("drops the oldest tokens first, cutting a message from its start", () => {
    const r = applyWindow([turn(10, true), turn(5), turn(8)], 10);
    expect(r.outside).toBe(13);
    expect(r.turns.map((t) => [t.state, t.outside])).toEqual([["out", 10], ["partial", 3], ["in", 0]]);
    expect(r.rule).toBe("out");
  });

  it("the worked chat behaves as the lesson says", () => {
    const tok = (s: string) => encode(s).map(String);
    const turns: ChatTurn[] = F4_CHAT.map((t) => ({ speaker: t.speaker, tokens: tok(t.text), ...("rule" in t ? { rule: true } : {}) }));
    expect(F4_WINDOWS[0]).toBe(45);
    // By the end, the rule is outside a 45-token window…
    expect(applyWindow(turns, 45).rule).toBe("out");
    // …but the whole chat fits in 90.
    expect(applyWindow(turns, 90).outside).toBe(0);
    // Restating it puts the rule back inside: the last message is always in.
    const restated = [...turns.slice(0, -1), { speaker: "Student" as const, tokens: tok(F4_RESTATED) }];
    expect(applyWindow(restated, 45).turns.at(-1)?.state).toBe("in");
    expect(F4_RESTATED).toContain("hints, not answers");
    // Early on, the rule is still inside.
    expect(applyWindow(turns.slice(0, 3), 45).rule).toBe("in");
  });
});
