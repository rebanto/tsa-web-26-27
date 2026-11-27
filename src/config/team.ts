/**
 * The team, as the repository shows it (commit authors and merged pull
 * requests). Read by About and TSA paperwork so the two never disagree.
 * No biographies or claims we can't point to.
 */
export const SCHOOL = "FCS Innovation Academy";

export const TEAM = [
  { name: "Rebanto Nath", role: "Team lead", did: "Chose the name and software, set up publishing, and directed the AI-assisted writing and review." },
  { name: "Aman Sreejesh", role: "Design and lessons", did: "Built the first classifier demo, redesigned the site, and added puzzles, Human or AI? and the start page." },
  { name: "Aarav Nagar", role: "Course atlas", did: "Built the tokenizer and recording setup, the first paper-and-ink look, the course atlas and References." },
  { name: "Daivik Lakisetty", role: "Early plan", did: "Shaped the early plan and visual direction, and built the first version that ran end to end." },
  { name: "Sreyas Sabbani", role: "Teaching approach", did: "Refined the teaching approach and added the official competition guides to the project." },
] as const;
