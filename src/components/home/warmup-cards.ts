export type WarmupPick = "rules" | "learned";

export const WARMUP_QUESTION = "Did someone write the rules, or did the system learn from examples?";
export const WARMUP_CHOICES = [
  { value: "rules", label: "Hand-written rules" },
  { value: "learned", label: "Learned from examples" },
] as const;

interface WarmupCard {
  id: string;
  label: string;
  answer: WarmupPick;
  why: string;
}

export const WARMUP_CARDS: WarmupCard[] = [
  {
    id: "warmup-calculator",
    label: "A scientific calculator solves 24 × 17",
    answer: "rules",
    why: "The calculator follows arithmetic instructions its programmers wrote.",
  },
  {
    id: "warmup-spam",
    label: "An email spam filter catches unfamiliar scam phrases",
    answer: "learned",
    why: "The filter learns from emails marked spam or safe. It uses those patterns on new emails.",
  },
  {
    id: "warmup-thermostat",
    label: "A hallway thermostat turns on the heat below 68°F",
    answer: "rules",
    why: "The thermostat follows a rule. It turns on the heat when the temperature drops below 68°F.",
  },
  {
    id: "warmup-autocomplete",
    label: "A phone keyboard suggests your next word",
    answer: "learned",
    why: "The keyboard uses patterns it learned from examples of text.",
  },
];
