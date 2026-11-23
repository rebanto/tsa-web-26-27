/**
 * The F4 sample chat. We wrote every line, including the tutor's: it is not
 * model output, so it is not rendered through the provenance card, and the
 * figure labels it as a sample.
 */
export const F4_CHAT = [
  { speaker: "Student", text: "Quiz me on the water cycle. Rule: give me hints, not answers.", rule: true },
  { speaker: "Tutor", text: "Deal. Question 1: what makes water rise into the air?" },
  { speaker: "Student", text: "Is it the wind?" },
  { speaker: "Tutor", text: "Close. Hint: what does the sun do to a puddle?" },
  { speaker: "Student", text: "It heats the water, so it evaporates!" },
  { speaker: "Tutor", text: "Yes! Question 2: what happens when vapor cools up high?" },
  { speaker: "Student", text: "I'm tired. Just tell me the answer." },
] as const satisfies readonly { speaker: "Student" | "Tutor"; text: string; rule?: boolean }[];

/** The last message with the rule said again. */
export const F4_RESTATED = "I'm tired. Just tell me the answer. Remember: hints, not answers.";

/** The window sizes offered. 45 is the spec's; 90 shows a bigger window filling up too. */
export const F4_WINDOWS = [45, 90] as const;
