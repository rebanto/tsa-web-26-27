/**
 * E1 "Evidence locker": six kinds of evidence a teacher could ask for after a detector
 * flag, sorted by the learner into three bins. Judge-shaped: no bin is marked right.
 * Each card's note says what that evidence can and can't show. Then a twist about the
 * (made-up) student changes three cards, and the learner can sort again.
 *
 * The student, Sam, is fictional. The only factual claims are about detectors, and they
 * cite the two studies E1 already uses (registry `liang-2023`, `al-ali-2026`).
 */

export const LOCKER_BINS = [
  { id: "process", label: "Shows how the student worked" },
  { id: "nothing", label: "Says nothing about who wrote it" },
  { id: "depends", label: "Depends on the student" },
] as const;

export type BinId = (typeof LOCKER_BINS)[number]["id"];

export interface LockerNote {
  text: string;
  /** Registry ids this note cites. */
  sources?: string[];
}

export interface LockerCard {
  id: string;
  title: string;
  /** What this evidence would look like for Sam, before the twist. */
  detail: string;
  canShow: string;
  cantShow: LockerNote;
  /** The card after the twist, when the twist changes it. */
  twist?: { detail: string; canShow: string; cantShow: string };
}

export const LOCKER_STUDENT = "Sam (made up for this practice) is asked about an essay a detector flagged.";

export const LOCKER_CARDS: readonly LockerCard[] = [
  {
    id: "drafts",
    title: "Earlier drafts",
    detail: "Two earlier drafts of the essay, saved as files.",
    canShow: "How the ideas and sentences changed from one version to the next.",
    cantShow: { text: "Who wrote the first draft. And it only exists if the student kept drafts." },
    twist: {
      detail: "Sam's drafts are dated emails Sam sent home from the library.",
      canShow: "Which versions Sam sent home and how the writing changed between them.",
      cantShow: "Who typed each version or what happened between emails.",
    },
  },
  {
    id: "history",
    title: "Version history",
    detail: "The document's saved history: many short sessions over a week.",
    canShow: "When text was added, cut and rewritten.",
    cantShow: { text: "Who was typing. And it only exists if the student wrote in a tool that saves versions." },
    twist: {
      detail: "Sam's history shows one session: the whole essay pasted in at once.",
      canShow: "When the final text was pasted into this document.",
      cantShow: "How many versions existed elsewhere or who wrote them.",
    },
  },
  {
    id: "revision",
    title: "A talk about one revision",
    detail: "Five minutes on why Sam rewrote the second paragraph.",
    canShow: "Whether the student can explain their own choices.",
    cantShow: { text: "Much, if explaining on the spot is hard for this student. It needs a quiet, fair setting." },
  },
  {
    id: "detector",
    title: "The detector's score",
    detail: "The tool says “likely AI.”",
    canShow: "How this text scored on one tool.",
    cantShow: {
      text: "What happened while the essay was written. In one English study, all seven detectors flagged 18 of 91 essays that people wrote for the TOEFL. A study of Czech writing found no systematic bias against non-native writers in its tests.",
      sources: ["liang-2023", "al-ali-2026"],
    },
  },
  {
    id: "typing",
    title: "Typing speed",
    detail: "The editor's log shows long stretches of fast, steady typing.",
    canShow: "How fast text arrived in the file.",
    cantShow: { text: "Where the words came from. Retyping your own notes is fast typing too." },
    twist: {
      detail: "There's no typing to measure: the text was pasted in.",
      canShow: "The text arrived all at once.",
      cantShow: "How quickly Sam typed at the library or where the words came from.",
    },
  },
  {
    id: "followup",
    title: "A follow-up writing task",
    detail: "A short in-class task on the same skill, with Sam's accommodations.",
    canShow: "Whether the student can do the skill the essay assesses, under the conditions they're entitled to.",
    cantShow: { text: "How this essay was written." },
  },
];

export const LOCKER_TWIST =
  "New detail: Sam wrote every draft on the library's computers, which erase files when you log out, and emailed each draft home. At home Sam pasted the last one into this document.";

/** Cards the twist changes. */
export const TWISTED = LOCKER_CARDS.filter((c) => c.twist).map((c) => c.id);

/** How many cards moved bins between two sorts (only cards sorted both times count). */
export function movedCards(before: Partial<Record<string, BinId>>, after: Partial<Record<string, BinId>>): string[] {
  return LOCKER_CARDS.map((c) => c.id).filter((id) => before[id] && after[id] && before[id] !== after[id]);
}
