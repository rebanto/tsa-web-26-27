import { useRef, useState } from "react";
import "../styles/ethics.css";

const rules = [
  { id: "ideas", label: "Brainstorming", on: "Use AI to suggest starting ideas.", off: "Generate starting ideas without AI." },
  { id: "polish", label: "Grammar polish", on: "Ask for grammar feedback on your own draft.", off: "Revise wording without AI assistance." },
  { id: "debug", label: "Code debugging", on: "Ask for hints after isolating a bug.", off: "Debug without AI assistance." },
  { id: "summary", label: "Summarizing", on: "Summarize public materials and check the original.", off: "Summarize materials without AI assistance." },
  { id: "disclose", label: "Disclosure", on: "Describe AI help and what you checked.", off: "Leave disclosure to each assignment." },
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
  const [enabled, setEnabled] = useState<Record<Rule, boolean>>({
    ideas: true, polish: true, debug: false, summary: false, disclose: true,
  });
  const [index, setIndex] = useState(-1);
  const [style, setStyle] = useState<Style>("MLA");
  const [copyMessage, setCopyMessage] = useState("");
  const stageHeading = useRef<HTMLHeadingElement>(null);
  const scenario = scenarios[index];
  const disclosure = disclosures[style];
  const policyLines = rules.map((rule) => enabled[rule.id] ? rule.on : rule.off);

  const policyText = ["Class AI policy draft", ...policyLines, "", disclosure].join("\n");

  function goTo(next: number) {
    setIndex(next);
    stageHeading.current?.focus();
  }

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
    <div className="class-policy">
      <div className="class-policy__body">
        <fieldset className="class-policy__rules">
          <legend>Draft rules</legend>
          {rules.map(({ id, label, on, off }) => (
            <label key={id} className="class-policy__rule">
              <input type="checkbox" role="switch" checked={enabled[id]} aria-label={label}
                onChange={(event) => setEnabled({ ...enabled, [id]: event.target.checked })} />
              <span><strong>{label}</strong><br />{enabled[id] ? on : off}</span>
            </label>
          ))}
        </fieldset>
        <section className="class-policy__test" aria-labelledby="policy-test-heading">
          <h2 id="policy-test-heading" ref={stageHeading} tabIndex={-1}>
            {scenario ? scenario.title : index < 0 ? "Stress-test your rules" : "Your policy after five tests"}
          </h2>
          {index < 0 && <p>Try the starter rules as written or change a switch. The five cases show how those choices would play out.</p>}
          {scenario && (
            <>
              <p>Stress test {index + 1} of {scenarios.length}</p>
              <p>{scenario.situation}</p>
              <p aria-live="polite"><strong>Under your policy.</strong> {enabled[scenario.rule] ? scenario.enabled : scenario.disabled}</p>
              <p>{scenario.mechanism}</p>
              <ul className="class-policy__links">
                {links.filter(({ id }) => scenario.lessons.includes(id)).map(({ id, title, url }) => (
                  <li key={id}><a href={url}>{title}</a></li>
                ))}
              </ul>
            </>
          )}
          {index < scenarios.length ? (
            <div className="class-policy__actions">
              {index > 0 && <button type="button" className="button" onClick={() => goTo(index - 1)}>Previous test</button>}
              <button type="button" className="button" data-variant="primary" onClick={() => goTo(index + 1)}>
                {index < 0 ? "Run stress tests" : index === scenarios.length - 1 ? "Review policy" : "Next test"}
              </button>
            </div>
          ) : (
            <>
              <p>Change any rule and rerun a case to see what it would change.</p>
              <button type="button" className="button" onClick={() => goTo(0)}>Review the tests</button>
            </>
          )}
        </section>
      </div>

      <section className="class-policy__output" aria-labelledby="policy-output-heading">
        <h2 id="policy-output-heading">Copy or print your draft</h2>
        <label className="class-policy__style">
          Disclosure style
          <select value={style} onChange={(event) => { setStyle(event.target.value as Style); setCopyMessage(""); }}>
            <option>MLA</option>
            <option>APA</option>
          </select>
        </label>
        <div className="policy-print">
          <h3>Class AI policy draft</h3>
          <ul>{policyLines.map((line) => <li key={line}>{line}</li>)}</ul>
          <p><strong>{style} disclosure starter</strong></p>
          <p>{disclosure}</p>
        </div>
        <p>Fill in the brackets with your actual use. Check the <a href="/references/#mla-ai-disclosure">MLA</a> or <a href="/references/#apa-ai-disclosure">APA</a> guidance for a full citation when needed.</p>
        <div className="class-policy__actions">
          <button type="button" className="button" onClick={() => void copy(disclosure, "Disclosure")}>Copy disclosure</button>
          <button type="button" className="button" onClick={() => void copy(policyText, "Policy")}>Copy policy</button>
          <button type="button" className="button" onClick={() => window.print()}>Print policy</button>
        </div>
        <p role="status">{copyMessage}</p>
      </section>
    </div>
  );
}

