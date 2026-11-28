import { completedLessons } from "./selectors";
import type { ProgressEvent } from "./contracts/events";

export const chapters = [
  {
    id: "labels",
    title: "Open the box",
    short: "Labels",
    lessonId: "f26-training-labels",
    scene: "The school library's lost-and-found box is full again. Your team wants a tool to help staff sort the items. You spread the first batch of photos across a desk. A lunch bag could go under ‘bags’ or ‘food gear’.",
    question: "How will you label the lunch bag photos?",
    options: [
      { label: "Group by what it is", note: "You'll put lunch bags with other bags." },
      { label: "Group by what it's used for", note: "You'll put lunch bags with lunch boxes." },
    ],
    task: "Change a training label to see how one example affects the result.",
  },
  {
    id: "train",
    title: "Train a sorter",
    short: "Train",
    lessonId: "f2-train-and-break",
    scene: "The first sorter is ready to train. Most bags in your photo pile are dark. Someone drops one bright backpack onto the desk, and your teammate asks if it belongs in the batch.",
    question: "Which examples will you include in training?",
    options: [
      { label: "Use the pile as it is", note: "You'll start with the examples you have and look for weak spots in testing." },
      { label: "Add more kinds of bags", note: "You'll look for bags of different colors and shapes before you train." },
    ],
    task: "Train a classifier and see what happens when its examples change.",
  },
  {
    id: "test",
    title: "Check the misses",
    short: "Check",
    lessonId: "f11-error-types",
    scene: "Your teammate tries the sorter on a fresh pile. It puts a pencil case with the bags and sends a gray backpack to ‘other’. The library aide has time to review just one kind of mistake first.",
    question: "Which mistake should the aide review first?",
    options: [
      { label: "Real bags that get missed", note: "You'll look at the bags a student might fail to find." },
      { label: "Other items marked as bags", note: "You'll look at what clutters the bag list." },
    ],
    task: "Sort different mistakes and see what an overall score can hide.",
  },
  {
    id: "pilot",
    title: "Set the rules",
    short: "Rules",
    lessonId: "e6-energy-privacy-receipt",
    scene: "The librarian spots a student's name on a bottle in a test photo. She asks what your team will do before the first staff trial. The old lost-and-found shelf is still open.",
    question: "What rule will you propose for the trial?",
    options: [
      { label: "Cover names before taking photos", note: "Staff can photograph items after covering names and other personal details." },
      { label: "Keep named items off the sorter", note: "Staff will handle items with names at the desk, outside the tool." },
    ],
    task: "Use the privacy receipt to decide what belongs in an AI tool.",
  },
] as const;

export type QuestChapter = (typeof chapters)[number];
export type QuestChoices = Partial<Record<QuestChapter["id"], 0 | 1>>;

export function nextQuestChapter(events: readonly ProgressEvent[], choices: QuestChoices): number {
  const completed = completedLessons(events);
  const next = chapters.findIndex((chapter) => choices[chapter.id] === undefined || !completed.has(chapter.lessonId));
  return next === -1 ? chapters.length : next;
}
