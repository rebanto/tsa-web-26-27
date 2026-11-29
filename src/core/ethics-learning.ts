import type { Lens } from "./contracts/vocab";

/** Landing-page learning goals; lesson titles, URLs and teaching content stay separate. */
export const ETHICS_LEARNING_OUTCOMES: Readonly<Record<string, { question: string; outcome: string }>> = {
  "e1-false-accusations": {
    question: "Is a detector flag enough to accuse someone?",
    outcome: "Ask for independent evidence and a fair review before deciding what happened.",
  },
  "e2-fakes-consent": {
    question: "Whose permission do you need?",
    outcome: "Check what the person agreed to. Verify the message another way.",
  },
  "e3-air-canada": {
    question: "Who should fix an AI system's mistake?",
    outcome: "Explain who should check automated advice and correct an error.",
  },
  "e4-class-ai-policy": {
    question: "When does AI help replace your own learning?",
    outcome: "Write rules for using AI and explaining that use. Try the rules on cases about learning and classmates' data.",
  },
  "e5-bias-data": {
    question: "Can a score be fair to two groups at once?",
    outcome: "Check who a score misclassifies. Ask who chose the fairness test.",
  },
  "e6-energy-privacy-receipt": {
    question: "What does one AI request cost, and who keeps your chat?",
    outcome: "Compare estimates of energy use for text, images and video. Check what the provider keeps and uses to train models.",
  },
  "e7-dilemmas-trade-offs": {
    question: "Who bears the risk when an AI decision goes wrong?",
    outcome: "Consider who could be harmed. Revisit your decision when you see new evidence.",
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
    detail: "Ask who would face the consequences of a mistake.",
    lessonIds: ["e1-false-accusations", "e3-air-canada", "e5-bias-data", "e6-energy-privacy-receipt", "e7-dilemmas-trade-offs"],
  },
  {
    id: "consent",
    question: "Did the people involved agree?",
    detail: "Check what the person gave you permission to do with their information or likeness.",
    lessonIds: ["e2-fakes-consent", "e4-class-ai-policy", "e6-energy-privacy-receipt"],
  },
  {
    id: "disclosure",
    question: "Should you say how you used AI?",
    detail: "Say what the tool did and what you did or checked yourself.",
    lessonIds: ["e4-class-ai-policy", "e3-air-canada"],
  },
  {
    id: "substitution",
    question: "Did AI do the work you were supposed to practice?",
    detail: "Name the skill the assignment tests. Check who did that work.",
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
