/**
 * The notebook on Progress: what you found in each finished lesson (its
 * takeaway, as written) and your Bench results on this device.
 */
import { useSyncExternalStore } from "react";
import { BENCH_KEYS, readRecord, type BenchRecord } from "./parts";
import { textClass } from "../puzzles/fields";

export interface NotebookEntry {
  id: string;
  title: string;
  url: string;
  finding: string;
}

const noSubscribe = () => () => {};
/** The snapshot is a string, so React sees a stable value between renders. */
function useRecord(key: string): BenchRecord | null {
  const raw = useSyncExternalStore(noSubscribe, () => {
    const value = readRecord(key);
    return value ? JSON.stringify(value) : "";
  }, () => "");
  return raw ? (JSON.parse(raw) as BenchRecord) : null;
}

export function Notebook({ entries, showBench }: { entries: NotebookEntry[]; showBench: boolean }) {
  const teach = useRecord(BENCH_KEYS.teach);
  const teachOff = useRecord(BENCH_KEYS.teachOff);
  const bench = showBench ? [
    teach && { href: "/bench/teach/", title: "Teach the Model", line: `First test ${teach.first} of ${teach.total}, best ${teach.best} of ${teach.total}` },
    teachOff && { href: "/bench/teach-off/", title: "Teach-off", line: `Best model ${teachOff.best} of ${teachOff.total}` },
  ].filter((x): x is { href: string; title: string; line: string } => Boolean(x)) : [];

  return (
    <section className="pv-section" aria-labelledby="pv-notebook-title">
      <h2 id="pv-notebook-title" className="pv-h2">Notebook</h2>
      <div data-ui className="flex flex-col gap-6">
        {entries.length === 0 ? (
          <p className="text-muted-foreground">Each lesson ends with a finding. Finish one and it's written here.</p>
        ) : (
          <ol className="flex flex-col border-t border-border">
            {entries.map((e) => (
              <li key={e.id} className="flex flex-col gap-1 border-b border-border py-3">
                <a className="font-semibold text-foreground underline-offset-4 hover:underline" href={e.url}>{e.title}</a>
                <p className="max-w-[42rem] text-muted-foreground">{e.finding}</p>
              </li>
            ))}
          </ol>
        )}
        {showBench && (
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold text-foreground">On the Bench <span className="text-sm font-normal text-muted-foreground">· saved on this device</span></h3>
            {bench.length > 0 ? (
              <ul className="flex flex-col gap-1">{bench.map((b) => <li key={b.href} className="text-muted-foreground"><a className={textClass.link} href={b.href}>{b.title}</a> {b.line}</li>)}</ul>
            ) : (
              <p className="text-muted-foreground">Try <a className={textClass.link} href="/bench/teach/">Teach the Model</a> to save your first result here.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
