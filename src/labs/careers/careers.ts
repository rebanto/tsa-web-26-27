// cspell:ignore dellacqua halicin graphcast kestin
/**
 * Careers (/labs/careers/). Pay, outlook, education and job counts are the
 * Quick Facts from each BLS Occupational Outlook Handbook page, opened on
 * CHECKED_ON (source `bls-ooh-<id>` in content/sources/labs-careers.yaml):
 * May 2025 median pay and the 2025–35 projection. "ai" is how AI changes the
 * work, with the source that says so. Skills and next steps are our advice,
 * not claims; TSA events come from the TSA competitions page.
 */
export const CHECKED_ON = "2026-11-27";

export const INTERESTS = [
  { id: "code", label: "Computers and code" },
  { id: "science", label: "Science and health" },
  { id: "create", label: "Art and media" },
  { id: "business", label: "Business" },
  { id: "law", label: "Law and policy" },
  { id: "build", label: "Building and the planet" },
  { id: "teach", label: "Teaching" },
] as const;
export type Interest = (typeof INTERESTS)[number]["id"];

export interface Career {
  /** BLS page slug; the source id is `bls-ooh-<id>`. */
  id: string;
  name: string;
  /** May 2025 median pay, US dollars per year. */
  pay: number;
  /** Projected employment change 2025–35, percent. */
  growth: number;
  outlook: string;
  education: string;
  jobs: number;
  interests: Interest[];
  /** How AI changes the work, in plain words, and its source id. */
  ai: { text: string; sources: string[] };
  skills: string[];
  courses: string[];
  /** TSA high school events that practice the skills (tsa-hs-competitions). */
  tsa: string[];
  /** The AI + X field page that covers this work. */
  field?: string;
}

export const blsSource = (c: Pick<Career, "id">) => `bls-ooh-${c.id}`;
/** Life sciences has its own page; the other fields are cards on the AI + X hub. */
export const fieldHref = (slug: string) => (slug === "life-sciences" ? "/labs/ai-x/life-sciences/" : `/labs/ai-x/#fx-${slug}`);

export const CAREERS: Career[] = [
  {
    id: "software-developers", name: "Software developer or tester", pay: 134040, growth: 10, outlook: "Much faster than average", education: "Bachelor's degree", jobs: 1905400,
    interests: ["code"],
    ai: { text: "Developers use AI to write, test and document code. BLS expects demand to stay strong, partly because AI products need building.", sources: ["bls-mlr-ai-projections-2025", "bls-ooh-software-developers"] },
    skills: ["Read and test code you didn't write", "Break a big problem into small steps", "Explain your choices to a team"],
    courses: ["AP Computer Science A or Principles", "Algebra and statistics"],
    tsa: ["Software Development", "Webmaster", "Video Game Design"],
  },
  {
    id: "data-scientists", name: "Data scientist", pay: 120230, growth: 35, outlook: "Much faster than average", education: "Bachelor's degree", jobs: 275600,
    interests: ["code", "science", "business"],
    ai: { text: "Data scientists build the machine learning models themselves. BLS says businesses will need them to put AI to use.", sources: ["bls-ooh-data-scientists"] },
    skills: ["Clean messy data", "Check a model on data it hasn't seen", "Turn a chart into a clear decision"],
    courses: ["AP Statistics", "AP Computer Science"],
    tsa: ["Data Science and Analytics", "Artificial Intelligence"], field: "business",
  },
  {
    id: "information-security-analysts", name: "Information security analyst", pay: 129180, growth: 21, outlook: "Much faster than average", education: "Bachelor's degree", jobs: 192900,
    interests: ["code"],
    ai: { text: "BLS says more use of AI has raised the need for security, which helps drive growth in this job.", sources: ["bls-ooh-information-security-analysts"] },
    skills: ["Think like an attacker", "Read logs for anything unusual", "Write clear incident reports"],
    courses: ["AP Computer Science Principles", "Networking or IT electives"],
    tsa: ["Cybersecurity"],
  },
  {
    id: "computer-and-information-research-scientists", name: "Computer research scientist", pay: 140300, growth: 22, outlook: "Much faster than average", education: "Master's degree", jobs: 38600,
    interests: ["code", "science"],
    ai: { text: "These are the people who invent new computing methods. BLS says their skills will be needed to create new AI technology.", sources: ["bls-ooh-computer-and-information-research-scientists"] },
    skills: ["Math for algorithms", "Design a fair experiment", "Write up results for others to check"],
    courses: ["AP Calculus", "AP Computer Science A"],
    tsa: ["Artificial Intelligence", "Software Development"],
  },
  {
    id: "graphic-designers", name: "Graphic designer", pay: 62960, growth: -2, outlook: "Decline", education: "Bachelor's degree", jobs: 253100,
    interests: ["create", "business"],
    ai: { text: "BLS projects that AI design tools will make designers more productive and reduce the need for them.", sources: ["bls-ooh-graphic-designers"] },
    skills: ["Design to a client's brief", "Check AI edits pixel by pixel", "Know what you can claim as your own work"],
    courses: ["Art and design", "Digital media or photography"],
    tsa: ["Promotional Design", "Photographic Technology"],
  },
  {
    id: "reporters-correspondents-and-broadcast-news-analysts", name: "Reporter or journalist", pay: 62200, growth: -6, outlook: "Decline", education: "Bachelor's degree", jobs: 47100,
    interests: ["create"],
    ai: { text: "AP lets AI help with transcription and translation. Journalists review and edit every output before it's published.", sources: ["ap-ai-newsroom-standards-2026"] },
    skills: ["Verify a fact against the original record", "Interview people", "Write short and clear"],
    courses: ["English and journalism", "School paper or broadcast club"],
    tsa: ["STEM Mass Media", "Digital Video Production", "Audio Podcasting"],
  },
  {
    id: "accountants-and-auditors", name: "Accountant or auditor", pay: 83680, growth: 5, outlook: "Faster than average", education: "Bachelor's degree", jobs: 1595200,
    interests: ["business"],
    ai: { text: "BLS says AI and automation take over routine tasks like data entry, which makes advice and analysis a bigger part of the job.", sources: ["bls-ooh-accountants-and-auditors"] },
    skills: ["Spot numbers that don't add up", "Explain money to non-experts", "Spreadsheets"],
    courses: ["Accounting or business electives", "AP Statistics"],
    tsa: ["Data Science and Analytics"], field: "business",
  },
  {
    id: "market-research-analysts", name: "Market research analyst", pay: 78760, growth: 7, outlook: "Much faster than average", education: "Bachelor's degree", jobs: 952700,
    interests: ["business"],
    ai: { text: "In a study of 758 consultants, AI helped on many analysis tasks but made answers worse on one it couldn't handle. Knowing which is which is the skill.", sources: ["dellacqua-jagged-frontier-2023"] },
    skills: ["Write a fair survey", "Read statistics critically", "Present findings"],
    courses: ["AP Statistics", "Psychology or economics"],
    tsa: ["Data Science and Analytics"], field: "business",
  },
  {
    id: "customer-service-representatives", name: "Customer service representative", pay: 44770, growth: -5, outlook: "Decline", education: "High school diploma or equivalent", jobs: 2666000,
    interests: ["business"],
    ai: { text: "BLS expects less demand as more tasks are automated. In one study, AI suggested replies while agents stayed responsible for each chat.", sources: ["bls-ooh-customer-service-representatives", "brynjolfsson-ai-at-work-2025"] },
    skills: ["Stay calm with upset people", "Solve problems the script doesn't cover", "Know when to hand off"],
    courses: ["Communications or speech", "A second language"],
    tsa: [], field: "business",
  },
  {
    id: "lawyers", name: "Lawyer", pay: 159670, growth: 5, outlook: "Faster than average", education: "Doctoral or professional degree", jobs: 863700,
    interests: ["law"],
    ai: { text: "BLS says some routine legal work may be automated, leaving lawyers more time for clients and strategy. They still review AI output for errors.", sources: ["bls-ooh-lawyers", "bls-mlr-ai-projections-2025"] },
    skills: ["Check every citation", "Argue both sides", "Write precisely"],
    courses: ["AP Government", "Debate or mock trial"],
    tsa: ["Debating Technological Issues"],
  },
  {
    id: "paralegals-and-legal-assistants", name: "Paralegal", pay: 62890, growth: 0, outlook: "Little or no change", education: "Associate's degree", jobs: 404900,
    interests: ["law"],
    ai: { text: "BLS says advances in AI are expected to limit demand. Document review is one of the tasks AI tools now help with.", sources: ["bls-ooh-paralegals-and-legal-assistants", "muchman-aba-512-2024"] },
    skills: ["Organize large sets of documents", "Fact-check carefully", "Legal research"],
    courses: ["AP Government", "English"],
    tsa: ["Debating Technological Issues"],
  },
  {
    id: "civil-engineers", name: "Civil engineer", pay: 100840, growth: 6, outlook: "Faster than average", education: "Bachelor's degree", jobs: 380600,
    interests: ["build"],
    ai: { text: "AI can help check designs against building codes. Licensed engineers must still review and approve the work.", sources: ["bls-mlr-ai-projections-2025"] },
    skills: ["Physics and math for loads", "Read building codes", "Sign off only on what you checked"],
    courses: ["AP Physics", "AP Calculus", "Drafting or CAD"],
    tsa: ["Structural Design and Engineering", "Architectural Design", "Engineering Design"],
  },
  {
    id: "biochemists-and-biophysicists", name: "Biochemist or biophysicist", pay: 127410, growth: 12, outlook: "Much faster than average", education: "Doctoral or professional degree", jobs: 35200,
    interests: ["science"],
    ai: { text: "AlphaFold predicts protein shapes from their sequence. Scientists compare those predictions with shapes measured in the lab.", sources: ["jumper-alphafold-2021"] },
    skills: ["Lab technique", "Coding for biology data", "Judge how much to trust a prediction"],
    courses: ["AP Biology", "AP Chemistry"],
    tsa: ["Biotechnology Design"], field: "life-sciences",
  },
  {
    id: "medical-scientists", name: "Medical scientist", pay: 103410, growth: 13, outlook: "Much faster than average", education: "Doctoral or professional degree", jobs: 181000,
    interests: ["science"],
    ai: { text: "A neural network helped find a new antibiotic, halicin. Researchers then had to prove it worked in lab tests and in mice.", sources: ["stokes-halicin-2020"] },
    skills: ["Design experiments", "Statistics", "Research ethics"],
    courses: ["AP Biology", "AP Statistics"],
    tsa: ["Biotechnology Design", "Forensic Science"], field: "life-sciences",
  },
  {
    id: "environmental-scientists-and-specialists", name: "Environmental scientist", pay: 82220, growth: 6, outlook: "Faster than average", education: "Bachelor's degree", jobs: 93400,
    interests: ["science", "build"],
    ai: { text: "An AI flood model gives public warnings in over 80 countries. Its makers say better river data is still needed to improve it.", sources: ["nearing-floods-2024"] },
    skills: ["Field sampling", "Maps and GIS", "Explain risk to the public"],
    courses: ["AP Environmental Science", "AP Statistics"],
    tsa: ["Engineering Design", "Data Science and Analytics"], field: "environment-climate",
  },
  {
    id: "atmospheric-scientists-including-meteorologists", name: "Meteorologist", pay: 99070, growth: 3, outlook: "As fast as average", education: "Bachelor's degree", jobs: 10700,
    interests: ["science"],
    ai: { text: "GraphCast, a machine learning weather model, made 10-day forecasts in under a minute and beat a leading system on 90% of its test targets.", sources: ["lam-graphcast-2023"] },
    skills: ["Physics of the atmosphere", "Coding with large datasets", "Explain uncertainty clearly"],
    courses: ["AP Physics", "AP Calculus"],
    tsa: ["Data Science and Analytics", "Drone Challenge (UAV)"], field: "environment-climate",
  },
  {
    id: "high-school-teachers", name: "High school teacher", pay: 72040, growth: 0, outlook: "Little or no change", education: "Bachelor's degree", jobs: 1087500,
    interests: ["teach"],
    ai: { text: "In one trial, an AI tutor helped college students learn more in less time. The course team wrote the step-by-step answers it relied on.", sources: ["kestin-ai-tutor-2025"] },
    skills: ["Explain one idea three ways", "Write good questions", "Set fair rules for AI use"],
    courses: ["Your favorite subject, in depth", "Psychology"],
    tsa: ["Future Technology Teacher"],
  },
];
