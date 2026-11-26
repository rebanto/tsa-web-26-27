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

/** The reply the chatbot gave, quoted in para. 15 (the part about travel already taken). */
export const CHATBOT_REPLY =
  "If you need to travel immediately or have already travelled and would like to submit your ticket for a reduced bereavement rate, kindly do so within 90 days of the date your ticket was issued by completing our Ticket Refund Application form.";

const ASKS: Beat = {
  text: "The day their grandmother dies, Moffatt goes to Air Canada's website to book a flight at a bereavement rate and asks the support chatbot about bereavement fares.",
  paras: [13, 14, 15],
};

const REPLY: Beat = { text: `The chatbot's reply: “${CHATBOT_REPLY}”`, paras: [15] };

const SITE_RESPONSIBLE: Beat = {
  text: "The wrong instruction came from the airline's own website. The tribunal held that Air Canada is responsible for all the information on its website, “whether the information comes from a static page or a chatbot.”",
  paras: [27],
};

export const DESIGNS: readonly Design[] = [
  {
    id: "bot",
    name: "The bot answers",
    change: "No link to the policy page.",
    real: false,
    beats: {
      asks: ASKS,
      sees: { text: "The same reply, with no link under it.", paras: [] },
      holds: { text: "One instruction: apply within 90 days, even after flying. Nothing on the screen disagrees with it.", paras: [] },
      wrong: SITE_RESPONSIBLE,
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
      sees: { text: "The same reply, then: “Answers may contain mistakes.”", paras: [] },
      holds: { text: "The same 90-day instruction. The warning doesn't say which part might be wrong or where the right answer is.", paras: [] },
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
        text: `${REPLY.text} The words “bereavement fares” linked to the airline's Bereavement travel page, which said the policy doesn't apply to requests made after travel.`,
        paras: [15, 16, 17],
      },
      holds: {
        text: "Two answers from the same website that disagree. Relying on the chatbot, Moffatt booked a flight leaving the next day, then a return flight. The tribunal found that reliance reasonable: there was no reason Moffatt should know one part of the site was accurate and another wasn't.",
        paras: [18, 29],
      },
      wrong: {
        text: "Air Canada argued Moffatt could have found the right information elsewhere on its site. The tribunal said the airline didn't explain why the policy page was more trustworthy than its chatbot, or why customers should have to double-check one part of its website against another.",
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
        text: "Whatever the staff member says. The record shows Air Canada employees later told Moffatt the airline didn't allow retroactive applications. It can't show what a staff member would have said before the booking.",
        paras: [2],
      },
      wrong: { text: "The bot can't give a wrong policy answer it never gives. A person can still get it wrong, and the passenger waits for one while trying to book a flight that leaves the next day.", paras: [18] },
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
