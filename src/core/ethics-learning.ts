import type { Lens } from "./contracts/vocab";

/** Landing-page learning goals; lesson titles, URLs and teaching content stay separate. */
export const ETHICS_LEARNING_OUTCOMES: Readonly<Record<string, { question: string; outcome: string }>> = {
  "e1-false-accusations": {
    question: "Is a detector flag enough to accuse someone?",
    outcome: "Ask for independent evidence and a fair review before drawing a conclusion.",
  },
  "e2-fakes-consent": {
    question: "Whose permission do you need?",
    outcome: "Check what someone agreed to and verify a convincing message through another channel.",
  },
  "e3-air-canada": {
    question: "Who should answer when an AI system gets it wrong?",
    outcome: "Explain who should check automated advice and correct an error.",
  },
  "e4-class-ai-policy": {
    question: "When does AI help replace your own learning?",
    outcome: "Write rules for AI help and disclosure, then test difficult examples involving learning and classmates’ data.",
  },
  "e5-bias-data": {
    question: "Can a score be fair to two groups at once?",
    outcome: "Ask which mistakes a score makes, who bears them, and who chose the fairness test.",
  },
  "e6-energy-privacy-receipt": {
    question: "What does one AI request cost, and who keeps your chat?",
    outcome: "Compare sourced energy estimates for text, images and video, and check what your account keeps and trains on.",
  },
  "e7-dilemmas-trade-offs": {
    question: "Who bears the risk when an AI decision goes wrong?",
    outcome: "Weigh who could be harmed and revise a decision as new evidence becomes available.",
  },
};

export interface EthicsReviewQuestion {
  id: Lens;
  question: string;
  detail: string;
  lessonIds: string[];
}

/** The existing five lenses expressed as questions, with cases that actually apply them. */
export const ETHICS_REVIEW_QUESTIONS: readonly EthicsReviewQuestion[] = [
  {
    id: "benefits-costs",
    question: "Who benefits, and who could be harmed?",
    detail: "Consider the people affected, including those who bear the cost of a mistake.",
    lessonIds: ["e1-false-accusations", "e3-air-canada", "e5-bias-data", "e6-energy-privacy-receipt", "e7-dilemmas-trade-offs"],
  },
  {
    id: "consent",
    question: "Did the people involved agree?",
    detail: "Check what information or identity is being reused and whether permission covers this specific use.",
    lessonIds: ["e2-fakes-consent", "e4-class-ai-policy", "e6-energy-privacy-receipt"],
  },
  {
    id: "disclosure",
    question: "Should the AI help be disclosed?",
    detail: "Explain what the tool contributed and which work and checks remain yours.",
    lessonIds: ["e4-class-ai-policy", "e3-air-canada"],
  },
  {
    id: "substitution",
    question: "Did AI replace the skill being assessed?",
    detail: "Start with the assignment's purpose, then distinguish help from doing the work being evaluated.",
    lessonIds: ["e4-class-ai-policy"],
  },
  {
    id: "verification",
    question: "What evidence needs checking?",
    detail: "Look for independent support and explain what would change your conclusion.",
    lessonIds: ["e1-false-accusations", "e2-fakes-consent", "e3-air-canada", "e4-class-ai-policy", "e5-bias-data", "e6-energy-privacy-receipt"],
  },
];

/** How each case is played, shown on the Ethics docket so every case reads as its own kind of work. */
export const ETHICS_CASE_FORMATS: Readonly<Record<string, string>> = {
  "e1-false-accusations": "Argue a flag",
  "e2-fakes-consent": "Consent flow",
  "e3-air-canada": "Tribunal record",
  "e4-class-ai-policy": "Policy builder",
  "e5-bias-data": "Data desk",
  "e6-energy-privacy-receipt": "Itemized receipt",
  "e7-dilemmas-trade-offs": "Decision dilemmas",
};
