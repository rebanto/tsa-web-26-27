import { useId, useState } from "react";
import "../styles/ethics.css";

/**
 * E4: a policy builder. Set each clause, watch the draft document rewrite
 * itself, then run five stress tests against it. Each test reads one clause
 * and shows the matching consequence; flip the clause inside a test to see the
 * other outcome. The draft can be copied or printed.
 */
const rules = [
  { id: "ideas", label: "Brainstorming", yes: "Allowed", no: "Not allowed", on: "Use AI to suggest starting ideas.", off: "Generate starting ideas without AI." },
  { id: "polish", label: "Grammar polish", yes: "Allowed", no: "Not allowed", on: "Ask for grammar feedback on your own draft.", off: "Revise wording without AI assistance." },
  { id: "debug", label: "Code debugging", yes: "Allowed", no: "Not allowed", on: "Ask for hints after isolating a bug.", off: "Debug without AI assistance." },
  { id: "summary", label: "Summarizing", yes: "Allowed", no: "Not allowed", on: "Summarize public materials and check the original.", off: "Summarize materials without AI assistance." },
  { id: "disclose", label: "Disclosure", yes: "Always", no: "Per assignment", on: "Describe AI help and what you checked.", off: "Leave disclosure to each assignment." },
] as const;
type Rule = (typeof rules)[number]["id"];
type LessonLink = { id: string; title: string; url: string };

const scenarios: Array<{
  title: string;
  situation: string;
  rule: Rule;
  enabled: string;
  disabled: string;
  mechanism: string;
  lessons: string[];
}> = [
  {
    title: "English-language writing support",
    situation: "A student wrote their own argument and wants grammar suggestions before turning it in.",
    rule: "polish",
    enabled: "Feedback is allowed. A sentence rewrite may change the meaning or take over the writing being assessed. Ask the student to explain which changes they chose.",
    disabled: "The student keeps control of every sentence, but loses one route to feedback. Offer a peer review or a teacher conference.",
    mechanism: "A text model predicts likely continuations. A smoother sentence may also change the claim.",
    lessons: ["t2-prompts-studying", "f3-tokens-next-word"],
  },
  {
    title: "A bug in AP Computer Science",
    situation: "A student can reproduce a bug. The tool offers to rewrite the whole method.",
    rule: "debug",
    enabled: "Your rule allows a hint. Ask for one test that isolates the bug and have the student explain the fix.",
    disabled: "The student practices debugging directly. A short teacher hint could keep them from getting stuck on an unrelated issue.",
    mechanism: "A language model produces likely code tokens. A plausible fix may still fail the student's test.",
    lessons: ["t2-prompts-studying", "f3-tokens-next-word"],
  },
  {
    title: "Classmates' grades",
    situation: "A group wants to paste names and grades into an outside tool to summarize class results.",
    rule: "summary",
    enabled: "Your rule allows public material. Leave the grade sheet out and use made-up figures or a locally calculated aggregate.",
    disabled: "Your rule keeps the group from using AI to summarize the sheet. Discuss who can see the spreadsheet when the group summarizes it by hand.",
    mechanism: "An online service receives the text you send as input. How it retains that text depends on the tool and its settings.",
    lessons: ["t1-tool-guide"],
  },
  {
    title: "A false detector flag",
    situation: "A student brainstormed without AI. A detector flags the finished essay anyway.",
    rule: "ideas",
    enabled: "The policy allows AI to suggest ideas. The score cannot tell which kind of help the student used. Ask for ordinary process evidence in private.",
    disabled: "Your rule forbids AI brainstorming. The flag still needs a fair review with evidence independent of the detector.",
    mechanism: "A detector classifies patterns in text. Human and generated writing can share those patterns.",
    lessons: ["e1-false-accusations", "f2-train-and-break"],
  },
  {
    title: "A generated lab report with citations",
    situation: "A report credits the AI tool, but its cited paper cannot be found and the reported measurements lack a lab record.",
    rule: "disclose",
    enabled: "The disclosure makes AI help visible. Require the actual lab notes and check that each source supports the claim.",
    disabled: "Readers may miss where the generated text came from. Require the lab notes and source checks regardless of the disclosure choice.",
    mechanism: "Next-token prediction can assemble a plausible citation without checking whether the source exists.",
    lessons: ["t3-hallucination-autopsy", "f3-tokens-next-word"],
  },
];

const disclosures = {
  MLA: "I used [tool/model] to [describe the help]. I kept or changed [what you used] and checked [how you verified it].",
  APA: "I used [tool/model] ([provider], [year]) to [describe the help]. I checked [how you verified the output].",
};
type Style = keyof typeof disclosures;

export function ClassPolicy({ links }: { links: LessonLink[] }) {
  const name = useId();
  const [enabled, setEnabled] = useState<Record<Rule, boolean>>({
    ideas: true, polish: true, debug: false, summary: false, disclose: true,
  });
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const [style, setStyle] = useState<Style>("MLA");
  const [copyMessage, setCopyMessage] = useState("");
  const [flipped, setFlipped] = useState<Rule | null>(null);
  const scenario = scenarios[index]!;
  const clause = rules.findIndex((r) => r.id === scenario.rule);
  const disclosure = disclosures[style];
  const policyLines = rules.map((rule) => enabled[rule.id] ? rule.on : rule.off);
  const policyText = ["Class AI policy draft", ...policyLines.map((line, i) => `${i + 1}. ${line}`), "", disclosure].join("\n");

  const set = (rule: Rule, value: boolean) => {
    setEnabled((prev) => ({ ...prev, [rule]: value }));
    setFlipped(rule);
  };
  const open = (i: number) => {
    setIndex(i);
    setSeen((prev) => new Set(prev).add(i));
    setFlipped(null);
  };

  async function copy(text: string, label: string) {
    setCopyMessage("");
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage(label + " copied.");
    } catch {
      setCopyMessage("Clipboard unavailable. Select and copy the text or use Print policy.");
    }
  }

  return (
    <div className="policy-builder">
      <div className="policy-builder__bench">
        <fieldset className="policy-clauses">
          <legend>Set each clause</legend>
          {rules.map((rule, i) => (
            <div key={rule.id} className="policy-clause" data-touched={scenario.rule === rule.id || undefined}>
              <p className="policy-clause__name" id={`${name}-${rule.id}`}><span className="policy-clause__n">§{i + 1}</span> {rule.label}</p>
              <div className="policy-clause__options" role="radiogroup" aria-labelledby={`${name}-${rule.id}`}>
                {[true, false].map((value) => (
                  <label key={String(value)} className="policy-clause__option">
                    <input type="radio" name={`${name}-${rule.id}`} checked={enabled[rule.id] === value} onChange={() => set(rule.id, value)} />
                    <span>{value ? rule.yes : rule.no}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>

        <div className="policy-doc policy-print" aria-live="polite">
          <p className="policy-doc__kicker">Draft · not yet adopted</p>
          <h3>Class AI policy</h3>
          <ol>
            {rules.map((rule, i) => (
              <li key={rule.id} data-flash={flipped === rule.id || undefined}>
                <strong>{rule.label}.</strong> {policyLines[i]}
              </li>
            ))}
          </ol>
          <p className="policy-doc__sub"><strong>{style} disclosure starter</strong></p>
          <p>{disclosure}</p>
        </div>
      </div>

      <section className="policy-tests" aria-labelledby={`${name}-tests`}>
        <h3 id={`${name}-tests`} className="policy-tests__title">Stress-test the draft</h3>
        <ol className="policy-tests__tabs" aria-label="Stress tests">
          {scenarios.map((s, i) => (
            <li key={s.title}>
              <button type="button" aria-current={i === index ? "step" : undefined} data-seen={seen.has(i) || undefined} onClick={() => open(i)}>
                <span className="visually-hidden">Test </span>{i + 1}<span className="visually-hidden">: {s.title}{seen.has(i) ? ", run" : ""}</span>
              </button>
            </li>
          ))}
        </ol>
        <article className="policy-test" aria-live="polite">
          <p className="policy-test__kicker">Test {index + 1} of {scenarios.length} · touches §{clause + 1} {rules[clause]!.label}</p>
          <h4>{scenario.title}</h4>
          <p>{scenario.situation}</p>
          <p className="policy-test__stamp" data-allowed={enabled[scenario.rule] || undefined}>
            Under your §{clause + 1}: {enabled[scenario.rule] ? rules[clause]!.yes : rules[clause]!.no}
          </p>
          <p>{enabled[scenario.rule] ? scenario.enabled : scenario.disabled}</p>
          <p className="policy-test__why"><strong>Why it happens:</strong> {scenario.mechanism}</p>
          <div className="policy-test__actions">
            <button type="button" className="button" onClick={() => set(scenario.rule, !enabled[scenario.rule])}>
              Flip §{clause + 1} to “{enabled[scenario.rule] ? rules[clause]!.no : rules[clause]!.yes}”
            </button>
            {index + 1 < scenarios.length && (
              <button type="button" className="button" data-variant="primary" onClick={() => open(index + 1)}>Next test <span aria-hidden="true">→</span></button>
            )}
          </div>
          <ul className="policy-test__links">
            {links.filter(({ id }) => scenario.lessons.includes(id)).map(({ id, title, url }) => (
              <li key={id}><a href={url}>{title}</a></li>
            ))}
          </ul>
        </article>
        <p className="policy-tests__count">{seen.size} of {scenarios.length} tests run{seen.size === scenarios.length ? ". You can still change any clause." : "."}</p>
      </section>

      <details className="policy-output disclosure" open={seen.size === scenarios.length || undefined}>
        <summary>Copy or print your draft</summary>
        <label className="policy-output__style">
          Disclosure style
          <select value={style} onChange={(event) => { setStyle(event.target.value as Style); setCopyMessage(""); }}>
            <option>MLA</option>
            <option>APA</option>
          </select>
        </label>
        <p>Fill in the brackets with your actual use. Check the <a href="/references/#mla-ai-disclosure">MLA</a> or <a href="/references/#apa-ai-disclosure">APA</a> guidance for a full citation when needed.</p>
        <div className="policy-test__actions">
          <button type="button" className="button" onClick={() => void copy(disclosure, "Disclosure")}>Copy disclosure</button>
          <button type="button" className="button" onClick={() => void copy(policyText, "Policy")}>Copy policy</button>
          <button type="button" className="button" onClick={() => window.print()}>Print policy</button>
        </div>
        <p role="status">{copyMessage}</p>
      </details>
    </div>
  );
}
