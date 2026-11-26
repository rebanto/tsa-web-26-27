/**
 * WP2.3 F1 In-Browser Demos: ELIZA (rule-based) & Markov Chain (count-based).
 * Exposes exact rules and transition counts for `How this works`.
 */

export const F1_SORT_EXAMPLES = {
  calculator: {
    id: "warmup-calculator",
    label: "Scientific calculator multiplying 24 × 17",
    category: "rules",
    why: "It follows fixed arithmetic instructions.",
  },
  spam: {
    id: "warmup-spam",
    label: "Spam filter trained on labeled emails",
    category: "learned",
    why: "It learns patterns from emails marked spam or safe.",
  },
  thermostat: {
    id: "warmup-thermostat",
    label: "Hallway thermostat set to turn on the heat below 68°F",
    category: "rules",
    why: "It follows a written rule based on the temperature.",
  },
  keyboard: {
    id: "warmup-autocomplete",
    label: "Keyboard predictor trained on sample sentences",
    category: "learned",
    why: "It uses patterns learned from sample sentences to suggest a word.",
  },
} as const;

/**
 * "Swap the examples" (F1): two machines, one change each. ELIZA gets the same three
 * messages and the learner edits a rule; the Markov chain gets the same three start
 * words and the learner swaps the paragraph it counts. Both paragraphs are the first
 * two of Chapter I of Alice's Adventures in Wonderland (Project Gutenberg eBook 11,
 * registry `carroll-1865`), with the quotation marks left out as in the timeline.
 */
export const F1_SWAP_PARAGRAPHS = [
  {
    id: "alice-1",
    label: "Alice, paragraph 1",
    text: "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, and what is the use of a book, thought Alice, without pictures or conversations?",
  },
  {
    id: "alice-2",
    label: "Alice, paragraph 2",
    text: "So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her.",
  },
] as const;

/** One rule matches each of the first two; nothing but the fallback matches the third. */
export const F1_SWAP_MESSAGES = ["I am bored of sitting by my sister.", "I feel sleepy.", "A white rabbit ran by."] as const;

/** Words that appear in both paragraphs, so each has a row to compare. */
export const F1_SWAP_START_WORDS = ["her", "she", "the"] as const;

/**
 * Warm-up sort before the lesson's check. None of these items is in `f1-check-sort`.
 * Each label says how the tool works, so the learner can apply the swap test to it.
 */
export const F1_WARMUP = [
  {
    ...F1_SORT_EXAMPLES.thermostat,
    swap: "Show it a year of other people's settings and it still switches at 68°F. Only rewriting the rule changes it.",
  },
  {
    id: "warmup-photos",
    label: "Photo app that groups faces after learning from photos people tagged",
    category: "learned",
    why: "The tagged photos shape which faces it puts together.",
    swap: "Tag a different set of photos and it groups faces differently, with no one rewriting a rule.",
  },
  {
    id: "warmup-bell",
    label: "School bell that rings at the times typed into its schedule",
    category: "rules",
    why: "It follows a schedule someone wrote.",
    swap: "Ring it through a thousand school days and it still rings at the typed times. Only editing the schedule changes it.",
  },
] as const;

export interface ElizaRule {
  id: string;
  patternSource: string;
  pattern: RegExp;
  template: string;
  note: string;
}

export interface ElizaReply {
  reply: string;
  matchedRuleId: string;
  matchedPattern: string;
  note: string;
}

const PRONOUN_SWAPS: Record<string, string> = {
  am: "are",
  i: "you",
  my: "your",
  me: "you",
  myself: "yourself",
  "i'm": "you're",
  "i've": "you've",
};

function reflectPronouns(text: string): string {
  return text
    .trim()
    .replace(/[.!?]+$/, "")
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase();
      return PRONOUN_SWAPS[lower] ?? word;
    })
    .join(" ");
}

export const ELIZA_RULES: ElizaRule[] = [
  {
    id: "feel",
    patternSource: "/\\bi feel (.+)/i",
    pattern: /\bi feel (.+)/i,
    template: "Why do you feel $1?",
    note: "Matches 'I feel ...' and turns it back into a question.",
  },
  {
    id: "i-am",
    patternSource: "/\\bi(?:'m| am) (.+)/i",
    pattern: /\bi(?:'m| am) (.+)/i,
    template: "How long have you been $1?",
    note: "Matches 'I am ...' or 'I'm ...' and flips pronouns.",
  },
  {
    id: "homework",
    patternSource: "/\\b(homework|test|exam|grade|school|class)\\b/i",
    pattern: /\b(homework|test|exam|grade|school|class)\b/i,
    template: "Tell me more about your $1.",
    note: "This rule matches school words and uses a fixed reply.",
  },
  {
    id: "because",
    patternSource: "/\\bbecause (.+)/i",
    pattern: /\bbecause (.+)/i,
    template: "Is that the real reason?",
    note: "Ignores your actual reason and replies with a fixed prompt.",
  },
  {
    id: "cant",
    patternSource: "/\\bi can(?:'t|not) (.+)/i",
    pattern: /\bi can(?:'t|not) (.+)/i,
    template: "What makes you think you cannot $1?",
    note: "Reflects the words after 'I can't'.",
  },
  {
    id: "question",
    patternSource: "/\\?$/",
    pattern: /\?$/,
    template: "Why do you ask that?",
    note: "Any question mark triggers a deflection.",
  },
  {
    id: "fallback",
    patternSource: "/.*/",
    pattern: /.*/,
    template: "Please go on.",
    note: "Default rule when nothing else matches.",
  },
];

export function runEliza(input: string): ElizaReply {
  return runElizaWith(ELIZA_RULES, input);
}

/** The same matcher over any rule list, so "Swap the examples" can run an edited copy of the rules. */
export function runElizaWith(rules: readonly ElizaRule[], input: string): ElizaReply {
  const cleaned = input.trim();
  for (const rule of rules) {
    const match = cleaned.match(rule.pattern);
    if (match) {
      const captured = match[1] ? reflectPronouns(match[1]) : null;
      const reply = captured ? rule.template.replace("$1", captured) : rule.template;
      return {
        reply,
        matchedRuleId: rule.id,
        matchedPattern: rule.patternSource,
        note: rule.note,
      };
    }
  }
  return {
    reply: "Please go on.",
    matchedRuleId: "fallback",
    matchedPattern: "/.*/",
    note: "Default fallback.",
  };
}

export interface MarkovTransition {
  nextWord: string;
  count: number;
  probability: number;
}

export interface MarkovModel {
  tokens: string[];
  table: Record<string, MarkovTransition[]>;
}

export function tokenizeCorpus(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function buildMarkovModel(corpusText: string): MarkovModel {
  const tokens = tokenizeCorpus(corpusText);
  const rawCounts: Record<string, Record<string, number>> = {};

  for (let i = 0; i < tokens.length - 1; i += 1) {
    const current = tokens[i]!;
    const next = tokens[i + 1]!;
    if (!rawCounts[current]) rawCounts[current] = {};
    rawCounts[current][next] = (rawCounts[current][next] ?? 0) + 1;
  }

  const table: Record<string, MarkovTransition[]> = {};
  for (const [word, nextMap] of Object.entries(rawCounts)) {
    const total = Object.values(nextMap).reduce((sum, n) => sum + n, 0);
    table[word] = Object.entries(nextMap)
      .map(([nextWord, count]) => ({
        nextWord,
        count,
        probability: Number((count / total).toFixed(3)),
      }))
      .sort((a, b) => b.count - a.count || a.nextWord.localeCompare(b.nextWord));
  }

  return { tokens, table };
}

export interface MarkovGenerationStep {
  fromWord: string;
  chosenWord: string;
  options: MarkovTransition[];
}

export function generateMarkov(
  model: MarkovModel,
  startWord: string,
  length: number,
  rng: () => number = Math.random,
): { text: string; steps: MarkovGenerationStep[] } {
  const words: string[] = [];
  const steps: MarkovGenerationStep[] = [];
  let current = startWord.toLowerCase();
  if (!model.table[current] && model.tokens.length > 0) {
    current = model.tokens[0]!;
  }
  words.push(current);

  for (let i = 1; i < length; i += 1) {
    const options = model.table[current];
    if (!options || options.length === 0) break;

    const total = options.reduce((s, o) => s + o.count, 0);
    let r = rng() * total;
    let chosen = options[0]!.nextWord;
    for (const opt of options) {
      r -= opt.count;
      if (r <= 0) {
        chosen = opt.nextWord;
        break;
      }
    }

    steps.push({ fromWord: current, chosenWord: chosen, options });
    words.push(chosen);
    current = chosen;
  }

  return { text: words.join(" "), steps };
}
