/**
 * F2 real-data check: do the classifier's two measurements (ALL-CAPS share and
 * "!" count) separate real clickbait from real news?
 *
 * Not part of CI: it needs the Webis-Clickbait-17 corpus (CC BY 4.0,
 * doi:10.5281/zenodo.5530410), which we don't redistribute. To rerun it:
 *
 *   1. Download clickbait17-train-170331.zip (147.8 MB, md5
 *      738075eaf9c4d3af9c16808f5d16ce00) from https://zenodo.org/records/5530410
 *   2. Unzip instances.jsonl and truth.jsonl into one folder
 *   3. npx tsx scripts/f2-real-headline-check.ts <that folder>
 *      Add --write-chart to regenerate src/figures/f2-webis-chart.json.
 *
 * It measures each post with the figure's own `measure`, trains the figure's
 * own straight-fence logistic regression on two thirds of the posts and scores
 * it on the held-back third, against always guessing the bigger class. It
 * repeats that on a balanced subset (as many normal posts as clickbait), where
 * guessing gives 50%. The result is recorded in the `webis-clickbait-17`
 * source note and the F2 handoff in WP3.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BANG_CAP, CAPS_CAP, logLoss, measure, score, seededRandom, train, type Label, type Point } from "../src/figures/classifier";

interface Instance {
  id: string;
  postText: string[];
  targetTitle: string;
}
interface Truth {
  id: string;
  truthClass: "clickbait" | "no-clickbait";
}

const dir = process.argv[2];
if (!dir) {
  console.error("Usage: npx tsx scripts/f2-real-headline-check.ts <folder with instances.jsonl and truth.jsonl> [--write-chart]");
  process.exit(1);
}

const readJsonl = <T>(file: string): T[] =>
  readFileSync(join(dir, file), "utf8")
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as T);

const truth = new Map(readJsonl<Truth>("truth.jsonl").map((t) => [t.id, t.truthClass]));
const instances = readJsonl<Instance>("instances.jsonl");

function shuffle<T>(items: readonly T[], seed: number): T[] {
  const out = [...items];
  const random = seededRandom(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const pct = (part: number, whole: number) => `${((100 * part) / whole).toFixed(1)}%`;

function writeChart(clickbait: Point[], normal: Point[]) {
  const firstCut = 0.1;
  const capsBins = ["0%", `>0–${100 * firstCut}%`, `>${100 * firstCut}–<${100 * CAPS_CAP}%`, `≥${100 * CAPS_CAP}%`];
  const bangBins = Array.from({ length: BANG_CAP + 1 }, (_, i) => i === BANG_CAP ? `≥${i}` : String(i));

  function binCounts(points: Point[]) {
    const rows = bangBins.map(() => capsBins.map(() => 0));
    for (const { x, y } of points) {
      const column = x === 0 ? 0 : x <= firstCut / CAPS_CAP ? 1 : x < 1 ? 2 : 3;
      const row = Math.round(y * BANG_CAP);
      rows[row]![column]! += 1;
    }
    return rows;
  }

  // Guard against accidentally building the figure from another split or a partial download.
  if (clickbait.length !== 762 || normal.length !== 1697) {
    throw new Error("Expected all 2,459 labeled posts from clickbait17-train-170331.");
  }
  const chart = { capsBins, bangBins, clickbait: binCounts(clickbait), normal: binCounts(normal) };
  writeFileSync(new URL("../src/figures/f2-webis-chart.json", import.meta.url), `${JSON.stringify(chart, null, 2)}\n`);
}

/** Train on the first two thirds, score the held-back third. */
function heldBack(points: readonly Point[]) {
  const cut = Math.floor((points.length * 2) / 3);
  const model = train(points.slice(0, cut), 1);
  const test = points.slice(cut);
  const right = score(model, test).correct;
  const clickbait = test.filter((p) => p.label === 1).length;
  return { right, total: test.length, guess: Math.max(clickbait, test.length - clickbait), loss: logLoss(model, test) };
}

for (const field of ["postText", "targetTitle"] as const) {
  const points: Point[] = instances
    .map((item) => {
      const text = field === "postText" ? item.postText.join(" ") : item.targetTitle;
      const label: Label = truth.get(item.id) === "clickbait" ? 1 : 0;
      return { id: item.id, text, label, ...measure(text) };
    })
    .filter((p) => p.text.trim().length > 0 && truth.has(p.id));
  const clickbait = points.filter((p) => p.label === 1);
  const normal = points.filter((p) => p.label === 0);
  if (field === "postText" && process.argv.includes("--write-chart")) writeChart(clickbait, normal);

  console.log(`\n${field}: ${points.length} posts, ${clickbait.length} labeled clickbait (truthClass: at least 3 of 5 annotators)`);
  for (const [name, group] of [["clickbait", clickbait], ["normal", normal]] as const) {
    const origin = group.filter((p) => p.x === 0 && p.y === 0).length;
    const caps = group.filter((p) => p.x > 0).length;
    const bangs = group.filter((p) => p.y > 0).length;
    console.log(
      `  ${name.padEnd(9)} no ALL-CAPS word and no "!": ${pct(origin, group.length)} · any ALL-CAPS word: ${pct(caps, group.length)} · any "!": ${pct(bangs, group.length)}`,
    );
  }

  const all = heldBack(shuffle(points, 1));
  console.log(
    `  all posts: held-back ${all.right}/${all.total} (${pct(all.right, all.total)}); always guessing the bigger class: ${pct(all.guess, all.total)}; log loss ${all.loss.toFixed(3)}`,
  );
  const n = Math.min(clickbait.length, normal.length);
  const balanced = heldBack(shuffle([...shuffle(clickbait, 2).slice(0, n), ...shuffle(normal, 3).slice(0, n)], 4));
  console.log(
    `  balanced (${n} of each): held-back ${balanced.right}/${balanced.total} (${pct(balanced.right, balanced.total)}); guessing: 50.0%; log loss ${balanced.loss.toFixed(3)} (guessing: ${Math.LN2.toFixed(3)})`,
  );
}
