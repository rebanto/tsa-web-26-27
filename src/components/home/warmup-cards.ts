interface WarmupCard {
  id: string;
  label: string;
  answer: "rules" | "learned";
  why: string;
}

export const WARMUP_CARDS: WarmupCard[] = [
  {
    id: "warmup-calculator",
    label: "Scientific calculator solving 24 × 17",
    answer: "rules",
    why: "Every step follows fixed arithmetic instructions written by programmers.",
  },
  {
    id: "warmup-spam",
    label: "Email spam filter catching unfamiliar scam phrases",
    answer: "learned",
    why: "Trained on examples marked spam or safe so it spots new patterns.",
  },
  {
    id: "warmup-thermostat",
    label: "Hallway thermostat turning heat on below 68°F",
    answer: "rules",
    why: "Follows one hard-coded rule: if temperature < 68, heat on.",
  },
  {
    id: "warmup-autocomplete",
    label: "Phone keyboard suggesting your next word",
    answer: "learned",
    why: "Predicts likely next words from patterns learned across text examples.",
  },
];
