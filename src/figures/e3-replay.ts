// cspell:ignore travelled
/**
 * E3 "Replay the question": Moffatt's question run through four support-desk designs.
 *
 * One design is what happened (the bot answered and linked the policy page). The other
 * three change one thing about it. Every beat says whether it comes from the decision
 * (with its paragraph in Moffatt v. Air Canada, 2024 BCCRT 149, registry
 * `moffatt-v-air-canada-2024`) or is imagined for the replay. Imagined beats only
 * describe what the design itself would put on the screen; they never guess what
 * Moffatt, the airline or the tribunal would have done.
 */

export const DECISION_SOURCE = "moffatt-v-air-canada-2024";

export type BeatKey = "asks" | "sees" | "holds" | "wrong";

export const BEATS: ReadonlyArray<{ key: BeatKey; label: string }> = [
  { key: "asks", label: "Asks" },
  { key: "sees", label: "Sees" },
  { key: "holds", label: "Has in hand when booking" },
  { key: "wrong", label: "If the answer is wrong" },
];

export interface Beat {
  text: string;
  /** Paragraphs of the decision this beat reports. Empty means imagined for the replay. */
  paras: number[];
}

export interface Design {
  id: "bot" | "warning" | "link" | "staff";
  name: string;
  /** What this design changes compared with what happened. */
  change: string;
  real: boolean;
  beats: Record<BeatKey, Beat>;
  /** Facts for the side-by-side table, derived from the design itself. */
  wrongInstructionShown: boolean;
  answeredBy: string;
}

/** The chatbot's instruction about travel already taken, paraphrased from para. 15. */
export const CHATBOT_REPLY =
  "The chatbot said you could request the lower fare even after flying by submitting a refund form within 90 days of the date your ticket was issued.";

const ASKS: Beat = {
  text: "The day their grandmother dies, Moffatt goes to Air Canada's website to book a flight at a bereavement rate and asks the support chatbot about bereavement fares.",
  paras: [13, 14, 15],
};

export const DESIGNS: readonly Design[] = [
  {
    id: "bot",
    name: "The bot answers",
    change: "No link to the policy page.",
    real: false,
    beats: {
      asks: ASKS,
      sees: { text: `${CHATBOT_REPLY} In this design, the reply has no policy link.`, paras: [] },
      holds: { text: "One instruction: apply within 90 days, even after flying. Nothing on the screen disagrees with it.", paras: [] },
      wrong: { text: "There's no policy link to help the passenger check the reply. They'd have to find another way to verify it before paying.", paras: [] },
    },
    wrongInstructionShown: true,
    answeredBy: "The bot",
  },
  {
    id: "warning",
    name: "The bot answers, with a warning",
    change: "Adds a line under the reply: “Answers may contain mistakes.”",
    real: false,
    beats: {
      asks: ASKS,
      sees: { text: `${CHATBOT_REPLY} This design keeps the policy link and adds “Answers may contain mistakes.”`, paras: [] },
      holds: { text: "The same two answers disagree. The warning tells the passenger there could be a mistake, but gives no way to tell which answer to trust.", paras: [] },
      wrong: { text: "The instruction on the screen is unchanged. The decision doesn't discuss a warning, so it can't tell you what a warning would have changed for the airline.", paras: [] },
    },
    wrongInstructionShown: true,
    answeredBy: "The bot",
  },
  {
    id: "link",
    name: "The bot answers and links the policy",
    change: "Nothing. This is what happened.",
    real: true,
    beats: {
      asks: ASKS,
      sees: {
        text: `${CHATBOT_REPLY} The words “bereavement fares” linked to the airline's Bereavement travel page, which said the policy doesn't apply to requests made after travel.`,
        paras: [15, 16, 17],
      },
      holds: {
        text: "Two answers from the same website that disagree. Relying on the chatbot, Moffatt booked a flight leaving the next day, then a return flight. The tribunal found that reliance reasonable: there was no reason Moffatt should know one part of the site was accurate and another wasn't.",
        paras: [17, 18, 29],
      },
      wrong: {
        text: "Air Canada argued Moffatt could find the right information elsewhere on the site. It didn't explain why the policy page deserved more trust than the chatbot.",
        paras: [28],
      },
    },
    wrongInstructionShown: true,
    answeredBy: "The bot, plus a page that disagrees",
  },
  {
    id: "staff",
    name: "Money and policy questions go to staff",
    change: "The bot doesn't answer fare or refund questions. It hands them to a person.",
    real: false,
    beats: {
      asks: ASKS,
      sees: { text: "No 90-day instruction. A note that fare and refund questions are answered by staff, and a way to reach them.", paras: [] },
      holds: {
        text: "If staff reply in time, Moffatt has their answer to use when booking. If staff haven't replied, Moffatt has a contact option but no fare advice.",
        paras: [],
      },
      wrong: { text: "A staff member could still give the wrong advice. The handoff gives the passenger someone to ask for clarification, and reaching that person could take time.", paras: [] },
    },
    wrongInstructionShown: false,
    answeredBy: "A staff member",
  },
];

/** The design that is the real case. */
export const REAL_DESIGN = DESIGNS.find((d) => d.real)!;

/** Beats where a design differs from what happened. */
export function changedBeats(design: Design): BeatKey[] {
  return BEATS.map((b) => b.key).filter((key) => design.beats[key].text !== REAL_DESIGN.beats[key].text);
}
