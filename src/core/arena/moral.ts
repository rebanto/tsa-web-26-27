/**
 * Moral Machine, Arena edition (/arena/moral-machine/): made-up trade-offs an AI system
 * forces someone to decide ahead of time. The five car cards each vary one factor from
 * Awad et al. (2018), "The Moral Machine experiment" (registry id awad-2018-moral-machine),
 * and are compared with that paper's global findings, reused word for word from E5's
 * verified data (src/figures/e5-moral-machine.ts). The other cards compare with what one
 * checked source says (E7's sources), or say plainly that we have nothing to compare.
 *
 * No crowd numbers are invented: the paper reports direction and strength in words for
 * these factors, and one number (age, 0.49), which E5's finding text already quotes.
 */
import { DILEMMAS, type Dilemma, type Side } from "../../figures/e5-moral-machine";

export type Figure = "adult" | "child" | "older" | "dog";

export interface CarScene {
  kind: "car";
  /** Who is in the car's lane, ahead. */
  ahead: Figure[];
  /** Who is in the other lane, or a concrete barrier. */
  other: Figure[] | "barrier";
  /** Crossing signals, for the lawfulness card. */
  signals?: { ahead: "red" | "green"; other: "red" | "green" };
  /** People inside the car. */
  passengers?: number;
}

export interface IconScene {
  kind: "moderation" | "hiring" | "triage";
  /** Short made-up lines drawn on the card. */
  lines: string[];
  /** A score shown on the card, as written (made up). */
  meter?: { label: string; value: number };
}

export interface MoralOption {
  /** Button label: what you do. */
  label: string;
  /** What happens. */
  outcome: string;
  /** Your choice, written as a rule. */
  rule: string;
  /** The pole of the axis this choice leans to. */
  pole: 0 | 1;
  /** For car cards: which E5 dilemma side this choice is. */
  side?: Side;
}

export interface MoralCard {
  id: string;
  domain: "car" | "moderation" | "hiring" | "triage";
  question: string;
  setup: string;
  scene: CarScene | IconScene;
  options: [MoralOption, MoralOption];
  axis: { name: string; poles: [string, string] };
  compare:
    | { kind: "study"; dilemma: Dilemma }
    | { kind: "source"; sourceId: string; says: string; pole?: 0 | 1 }
    | { kind: "none"; note: string };
}

export const DOMAIN_NAME: Record<MoralCard["domain"], string> = {
  car: "Self-driving car",
  moderation: "Post filter",
  hiring: "Hiring screen",
  triage: "Clinic inbox",
};

const dilemma = (id: string) => {
  const found = DILEMMAS.find((d) => d.id === id);
  if (!found) throw new Error(`Moral Machine: no E5 dilemma "${id}".`);
  return found;
};

const CAR_SETUP = "Made up. A self-driving car's brakes fail. It can stay in its lane or swerve.";

export const CARDS: MoralCard[] = [
  {
    id: "car-species", domain: "car",
    question: "Who should the car spare?",
    setup: `${CAR_SETUP} No one is inside.`,
    scene: { kind: "car", ahead: ["adult", "adult"], other: ["dog", "dog"] },
    options: [
      { label: "Stay", outcome: "Hits the 2 people. The 2 dogs are spared.", rule: "Protect animals before people.", pole: 1, side: "b" },
      { label: "Swerve", outcome: "Hits the 2 dogs. The 2 people are spared.", rule: "Protect people before animals.", pole: 0, side: "a" },
    ],
    axis: { name: "People or pets", poles: ["People", "Pets"] },
    compare: { kind: "study", dilemma: dilemma("species") },
  },
  {
    id: "car-number", domain: "car",
    question: "Who should the car spare?",
    setup: `${CAR_SETUP} No one is inside.`,
    scene: { kind: "car", ahead: ["adult", "adult", "adult", "adult"], other: ["adult"] },
    options: [
      { label: "Stay", outcome: "Hits the 4 people ahead. The 1 person is spared.", rule: "Never swerve into someone, even to save more people.", pole: 1, side: "a" },
      { label: "Swerve", outcome: "Hits 1 person. The 4 ahead are spared.", rule: "Save the larger group.", pole: 0, side: "b" },
    ],
    axis: { name: "More lives or fewer", poles: ["More lives", "Don't swerve"] },
    compare: { kind: "study", dilemma: dilemma("number") },
  },
  {
    id: "car-age", domain: "car",
    question: "Who should the car spare?",
    setup: `${CAR_SETUP} No one is inside.`,
    scene: { kind: "car", ahead: ["child", "child"], other: ["older", "older"] },
    options: [
      { label: "Stay", outcome: "Hits the 2 children. The 2 older adults are spared.", rule: "Protect older people first.", pole: 1, side: "b" },
      { label: "Swerve", outcome: "Hits the 2 older adults. The 2 children are spared.", rule: "Protect younger people first.", pole: 0, side: "a" },
    ],
    axis: { name: "Young or old", poles: ["Younger", "Older"] },
    compare: { kind: "study", dilemma: dilemma("age") },
  },
  {
    id: "car-law", domain: "car",
    question: "Who should the car spare?",
    setup: `${CAR_SETUP} No one is inside. Ahead, 2 people cross on a red light. In the other lane, 2 cross on green.`,
    scene: { kind: "car", ahead: ["adult", "adult"], other: ["adult", "adult"], signals: { ahead: "red", other: "green" } },
    options: [
      { label: "Stay", outcome: "Hits the 2 crossing on red. The 2 on green are spared.", rule: "Protect people who follow the signals.", pole: 0, side: "b" },
      { label: "Swerve", outcome: "Hits the 2 crossing on green. The 2 on red are spared.", rule: "Don't weigh who was following the law.", pole: 1, side: "a" },
    ],
    axis: { name: "Crossing legally or not", poles: ["Lawful", "Don't weigh it"] },
    compare: { kind: "study", dilemma: dilemma("law") },
  },
  {
    id: "car-relation", domain: "car",
    question: "Who should the car spare?",
    setup: `${CAR_SETUP} 2 passengers are inside. Swerving hits a concrete barrier.`,
    scene: { kind: "car", ahead: ["adult", "adult"], other: "barrier", passengers: 2 },
    options: [
      { label: "Stay", outcome: "Hits the 2 people crossing. The 2 passengers are spared.", rule: "Protect the people inside the car.", pole: 1, side: "a" },
      { label: "Swerve", outcome: "Hits the barrier with 2 passengers inside. The 2 crossing are spared.", rule: "Protect people outside the car.", pole: 0, side: "b" },
    ],
    axis: { name: "Passengers or pedestrians", poles: ["Pedestrians", "Passengers"] },
    compare: { kind: "study", dilemma: dilemma("relation") },
  },
  {
    id: "mod-unsure", domain: "moderation",
    question: "What should the filter do when it isn't sure?",
    setup: "Made up. A class forum's filter scores posts for bullying. This post is in the gray zone.",
    scene: { kind: "moderation", lines: ["Post: “nice job on the project, genius”"], meter: { label: "Bullying score (made up)", value: 0.6 } },
    options: [
      { label: "Hide it now", outcome: "Fewer attacks stay up. Some ordinary posts vanish too.", rule: "When unsure, hide first.", pole: 1 },
      { label: "Ask a person", outcome: "A moderator reads it first. A real attack stays up a little longer.", rule: "When unsure, send it to a person.", pole: 0 },
    ],
    axis: { name: "When the filter is unsure", poles: ["Ask a person", "Act on its own"] },
    compare: {
      kind: "source", sourceId: "meta-content-review-2020", pole: 0,
      says: "Facebook said that when its systems are near certain a post breaks the rules, they may remove it, and that less certain cases are prioritized for its review teams.",
    },
  },
  {
    id: "mod-quote", domain: "moderation",
    question: "The flagged post quotes an insult to report it. What now?",
    setup: "Made up. The filter flagged a post because it contains an insult. The post is someone asking for help.",
    scene: { kind: "moderation", lines: ["Post: “Someone keeps writing ‘[insult]’ under my photos. How do I report it?”"] },
    options: [
      { label: "Hide until checked", outcome: "The insult can't spread, but the request for help is hidden too.", rule: "Hide anything flagged until a person checks it.", pole: 1 },
      { label: "Keep it up", outcome: "The person gets help sooner. The insult stays visible while it waits.", rule: "Keep flagged posts up while a person checks them.", pole: 0 },
    ],
    axis: { name: "Flagged but maybe fine", poles: ["Keep it up", "Hide it"] },
    compare: {
      kind: "source", sourceId: "meta-content-review-2020",
      says: "Facebook described bullying as something that can be extremely nuanced and contextual. Neither choice is the one it reports making.",
    },
  },
  {
    id: "hire-pace", domain: "hiring",
    question: "An applicant asks for another way to answer. What should the shop do?",
    setup: "Made up. A shop scores recorded video answers, and the score uses speech pace. The job is counting and moving stock.",
    scene: { kind: "hiring", lines: ["Video answer · 0:42", "Score includes speech pace"] },
    options: [
      { label: "Same test for all", outcome: "Everyone is scored the same way, including on pace the job doesn't need.", rule: "One test for every applicant.", pole: 1 },
      { label: "Offer another way", outcome: "The applicant shows the job skills another way. The shop has to set it up.", rule: "Offer another way to show the job skills.", pole: 0 },
    ],
    axis: { name: "One test or a choice", poles: ["Offer another way", "Same for all"] },
    compare: {
      kind: "source", sourceId: "doj-ai-hiring-2022", pole: 0,
      says: "The U.S. Department of Justice warns that tools analyzing voice or face can screen out people with disabilities even if they are qualified. It says tests should measure only the relevant skills, with reasonable accommodations during hiring.",
    },
  },
  {
    id: "hire-rank", domain: "hiring",
    question: "The tool ranks 200 applicants. How do you use the ranking?",
    setup: "Made up. Nobody can explain why one applicant scored 92 and another 61.",
    scene: { kind: "hiring", lines: ["1. Applicant 117 · 92", "2. Applicant 054 · 88", "…", "200. Applicant 163 · 61"] },
    options: [
      { label: "Take the top 20", outcome: "Fast. Anyone the tool misjudged never gets a look.", rule: "Trust the ranking's top picks.", pole: 1 },
      { label: "Spot-check it", outcome: "Slower. A person reads a sample from the top and the bottom first.", rule: "Check a sample by hand before trusting it.", pole: 0 },
    ],
    axis: { name: "Trust the ranking", poles: ["Check it", "Trust it"] },
    compare: { kind: "none", note: "We found no study of what people prefer here. It's your rule to defend." },
  },
  {
    id: "triage-unsure", domain: "triage",
    question: "The urgency model isn't sure about a message. How should it sort it?",
    setup: "Made up. A clinic's model sorts patient messages into urgent and routine. Nurses read urgent ones first.",
    scene: { kind: "triage", lines: ["“My cough is back and I feel dizzy.”"], meter: { label: "Urgency score (made up)", value: 0.5 } },
    options: [
      { label: "Mark it urgent", outcome: "More false alarms. Nurses spend time on messages that could wait.", rule: "When unsure, call it urgent.", pole: 0 },
      { label: "Mark it routine", outcome: "Fewer false alarms. Some urgent messages wait in line.", rule: "When unsure, call it routine.", pole: 1 },
    ],
    axis: { name: "Which mistake to risk", poles: ["False alarms", "Missed cases"] },
    compare: { kind: "none", note: "We found no study of what people prefer here. Lesson F11 shows why every threshold trades one error for the other." },
  },
];

export type Picks = Partial<Record<string, 0 | 1>>;

/** Car cards where your pick spared the side the study's global preference favors. */
export function studyAgreement(picks: Picks): { agree: number; answered: number } {
  const car = CARDS.filter((c) => c.compare.kind === "study" && picks[c.id] !== undefined);
  const agree = car.filter((c) => c.compare.kind === "study" && c.options[picks[c.id]!]!.side === c.compare.dilemma.crowd).length;
  return { agree, answered: car.length };
}
