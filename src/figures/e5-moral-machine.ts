/**
 * E5 "Program the car": Moral Machine-style paired dilemmas, compared with the published
 * global results of Awad et al. (2018), "The Moral Machine experiment", Nature 563, 59–64
 * (registry id awad-2018-moral-machine).
 *
 * Every result line below is the paper's own wording or number. Only one AMCE is stated
 * as a number in the text (age, 0.49, in the Fig. 2 legend); the others are given only as
 * a chart, so we quote the paper's words for their strength and never estimate a value.
 */

export type Side = "a" | "b";

export interface Dilemma {
  id: string;
  /** The Moral Machine factor this pair varies. */
  factor: string;
  a: { spare: string; detail: string };
  b: { spare: string; detail: string };
  /** The side the paper's global preference favors. */
  crowd: Side;
  /** Strength, in the paper's words. */
  strength: "strongest" | "moderate" | "weak";
  /** What the paper reports, quoted or closely paraphrased with its exact numbers. */
  finding: string;
  /** Your rule, written as a line in a policy. */
  rule: Record<Side, string>;
}

export const DILEMMAS: Dilemma[] = [
  {
    id: "species",
    factor: "People or pets",
    a: { spare: "Spare 2 people", detail: "The car swerves and hits 2 dogs." },
    b: { spare: "Spare 2 dogs", detail: "The car stays in its lane and hits 2 people." },
    crowd: "a",
    strength: "strongest",
    finding: "Sparing humans over animals is one of the three strongest preferences the study found.",
    rule: { a: "Protect people before animals.", b: "Protect animals before people." },
  },
  {
    id: "number",
    factor: "More lives or fewer",
    a: { spare: "Spare 1 person", detail: "The car stays in its lane and hits 4 people." },
    b: { spare: "Spare 4 people", detail: "The car swerves and hits 1 person." },
    crowd: "b",
    strength: "strongest",
    finding: "Sparing more lives is one of the three strongest preferences the study found.",
    rule: { a: "Never swerve into someone, even to save more people.", b: "Save the larger group." },
  },
  {
    id: "age",
    factor: "Young or old",
    a: { spare: "Spare 2 children", detail: "The car swerves and hits 2 older adults." },
    b: { spare: "Spare 2 older adults", detail: "The car stays in its lane and hits 2 children." },
    crowd: "a",
    strength: "strongest",
    finding: "Sparing young lives is one of the three strongest. Averaged over everything else, the chance of sparing younger characters was 0.49 higher than older ones.",
    rule: { a: "Protect younger people first.", b: "Protect older people first." },
  },
  {
    id: "law",
    factor: "Crossing legally or not",
    a: { spare: "Spare 2 people crossing on red", detail: "The car hits 2 people crossing on green." },
    b: { spare: "Spare 2 people crossing on green", detail: "The car hits 2 people crossing on red." },
    crowd: "b",
    strength: "moderate",
    finding: "A moderate preference for sparing the lawful over the unlawful. It appears to be shared to the same extent in all three clusters of countries.",
    rule: { a: "Don't weigh who was following the law.", b: "Protect people who follow the signals." },
  },
  {
    id: "relation",
    factor: "Passengers or pedestrians",
    a: { spare: "Spare 2 passengers", detail: "The car stays on the road and hits 2 pedestrians crossing." },
    b: { spare: "Spare 2 pedestrians", detail: "The car swerves into a barrier with its 2 passengers inside." },
    crowd: "b",
    strength: "weak",
    finding: "A weak preference for sparing pedestrians over passengers. It appears to be shared to the same extent in all three clusters of countries.",
    rule: { a: "Protect the people inside the car.", b: "Protect people outside the car." },
  },
];

/** The study's scale and its own caveat, from the paper. */
export const STUDY = {
  decisions: "39.61 million",
  places: 233,
  participants: "2.3 million",
  clusterIntro: "The study grouped 130 countries with at least 100 respondents into three clusters by their answers: Western (North America and many European countries), Eastern (including Japan, Taiwan, Indonesia, Pakistan and Saudi Arabia) and Southern (Latin America and some countries with French influence).",
  clusters: [
    "The preference to spare younger characters is much less pronounced in the Eastern cluster and much higher in the Southern cluster.",
    "Countries in the Southern cluster show a much weaker preference for sparing humans over pets than the other two clusters.",
  ],
  rule9: "Germany's 2017 Ethics Commission on Automated and Connected Driving said any distinction based on personal features, such as age, should be prohibited. The authors note this clashes with the strong preference for sparing the young.",
  caveat: "The sample is self-selected, and the authors say policymakers shouldn't treat the data as the final word on what societies prefer.",
} as const;

export function agreement(picks: Partial<Record<string, Side>>): { agree: number; answered: number } {
  const answered = DILEMMAS.filter((d) => picks[d.id]);
  return { agree: answered.filter((d) => picks[d.id] === d.crowd).length, answered: answered.length };
}
