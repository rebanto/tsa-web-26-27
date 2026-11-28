// cspell:ignore plddt pLDDT convolutional deepvariant halicin abramoff dellacqua graphcast
/**
 * AI + X (/labs/ai-x/): life sciences has its own page; the other fields are
 * short cards on the hub. Text may cite sources with
 * `[@source-id]` straight after a claim (rendered as numbered notes by
 * CitedText.astro). Skills are our advice, not claims. A section's `widget`
 * mounts a real-math interactive on the life sciences page.
 */
export interface FieldSection {
  heading: string;
  paras: string[];
  widget?: "protein" | "screening" | "frontier";
}

export interface Field {
  slug: string;
  name: string;
  /** The "X" in AI + X, for the hub card. */
  short: string;
  /** One line under the title. */
  lead: string;
  sections: FieldSection[];
  /** What people still check, each with its source. */
  checks: string[];
  skills: string[];
  /** Career ids on /labs/careers/. */
  careers: string[];
  lessons: string[];
}

export const FIELDS: Field[] = [
  {
    slug: "life-sciences",
    name: "Life sciences",
    short: "CS + Bio",
    lead: "AI predicts protein shapes, reads DNA data, suggests new drugs and screens eye scans. Lab work and doctors still decide what’s true.",
    sections: [
      {
        heading: "Protein shapes",
        paras: [
          "A protein’s job depends on its 3D shape. AlphaFold predicts that shape from the protein’s sequence, the order of its building blocks. It learned from structures in the Protein Data Bank, and its makers tested it against shapes measured in experiments.[@jumper-alphafold-2021]",
          "Every prediction comes with a confidence score for each building block, called pLDDT, from 0 to 100. Above 90 is usually very accurate. Below 50 can mean that part has no fixed shape, or that AlphaFold lacked the information to predict it.[@ebi-plddt-guide]",
          "Below are three real predictions from the AlphaFold database.[@alphafold-db-entries] Turn each one and compare where the model is sure and where it isn’t.",
        ],
        widget: "protein",
      },
      {
        heading: "Reading DNA",
        paras: [
          "Sequencing machines read DNA in millions of short, noisy pieces. DeepVariant turns the pieces lined up at each spot into an image, then a convolutional neural network decides whether the spot holds a real genetic variant.[@deepvariant-github] It’s the same idea as finding edges in a photo, applied to DNA.",
        ],
      },
      {
        heading: "New medicines",
        paras: [
          "Researchers trained a neural network to predict which molecules kill bacteria, then had it score molecules from several chemical libraries. It flagged halicin, which looks unlike known antibiotics. Lab tests showed it killed many kinds of bacteria and treated infections in mice. Of 23 other predictions they tested, 8 worked.[@stokes-halicin-2020]",
        ],
      },
      {
        heading: "Screening scans",
        paras: [
          "IDx-DR checks photos of the back of the eye for diabetic retinopathy, an eye disease, without a doctor reading the photo. In its trial of 900 people, it caught 87.2% of people with the disease (sensitivity) and cleared 90.7% of people without it (specificity).[@abramoff-idx-dr-trial-2018]",
          "A positive result sends the patient to an eye-care provider.[@fda-idx-dr-2018] Try the math below to see why that check matters.",
        ],
        widget: "screening",
      },
    ],
    checks: [
      "Scientists compare predicted protein shapes with ones measured in experiments.[@jumper-alphafold-2021]",
      "A drug the model suggests still has to work in lab tests and animal studies.[@stokes-halicin-2020]",
      "Anyone the eye screen flags is referred to an eye-care provider.[@fda-idx-dr-2018]",
    ],
    skills: ["Biology and chemistry basics", "Python for data", "Statistics: sensitivity, specificity, error bars", "Judging how much to trust a prediction"],
    careers: ["biochemists-and-biophysicists", "medical-scientists", "data-scientists"],
    lessons: ["f2-train-and-break", "f9-pixels-convolution", "f11-error-types", "f27-probability"],
  },
  {
    slug: "business",
    name: "Business",
    short: "AI + Business",
    lead: "AI drafts replies, analysis and slides. It helps most on tasks it can handle, and can make people worse on tasks it can’t.",
    sections: [
      {
        heading: "What AI does here",
        paras: [
          "At one software company, an AI tool suggested replies to support agents during live chats. Agents could edit or ignore each suggestion and stayed responsible for the conversation.[@brynjolfsson-ai-at-work-2025]",
          "In an experiment with 758 Boston Consulting Group consultants, people using GPT-4 finished 12.2% more tasks, 25.1% faster, on tasks inside the AI’s abilities. On one task chosen to be outside them, the share who got it right fell by 19 percentage points.[@dellacqua-jagged-frontier-2023]",
        ],
        widget: "frontier",
      },
    ],
    checks: [
      "Whether this task is one the AI handles well, before trusting it.[@dellacqua-jagged-frontier-2023]",
      "Every reply that goes to a customer, since the agent is responsible for it.[@brynjolfsson-ai-at-work-2025]",
    ],
    skills: ["Spreadsheets and statistics", "Clear writing", "Testing a tool on your own tasks first"],
    careers: ["market-research-analysts", "accountants-and-auditors", "customer-service-representatives", "data-scientists"],
    lessons: ["t1-tool-guide", "f23-hallucinations", "t3-hallucination-autopsy"],
  },
  {
    slug: "environment-climate",
    name: "Environment and climate",
    short: "AI + Climate",
    lead: "AI forecasts the weather and floods faster. Scientists check forecasts against what really happens.",
    sections: [
      {
        heading: "What AI does here",
        paras: [
          "GraphCast learned from records of past weather. It predicts hundreds of weather variables 10 days ahead in under a minute. It beat the most accurate traditional forecast systems on 90% of 1,380 test targets.[@lam-graphcast-2023]",
          "An AI flood model warns of river floods up to five days ahead, even where rivers have no gauges. Its forecasts are public in over 80 countries.[@nearing-floods-2024]",
        ],
      },
    ],
    checks: [
      "Forecasts against what was really measured, which is how GraphCast was scored.[@lam-graphcast-2023]",
      "Where data is missing. The flood team says more river data is needed.[@nearing-floods-2024]",
    ],
    skills: ["Earth science", "Statistics and maps", "Coding with large datasets", "Explaining risk to the public"],
    careers: ["atmospheric-scientists-including-meteorologists", "environmental-scientists-and-specialists"],
    lessons: ["f12-linear-regression", "f40-anomalies", "e6-energy-privacy-receipt"],
  },
];

export const field = (slug: string) => FIELDS.find((f) => f.slug === slug);
