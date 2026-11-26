/**
 * The notebook on Progress: what you found in each finished lesson (its
 * takeaway, as written) and your Bench results on this device.
 */
import { useSyncExternalStore } from "react";
import { BENCH_KEYS, readRecord, type BenchRecord } from "./parts";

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
    <section className="pv-section nb" aria-labelledby="pv-notebook-title">
      <h2 id="pv-notebook-title" className="pv-h2">Notebook</h2>
      {entries.length === 0 ? (
        <p className="nb__empty">Each lesson ends with a finding. Finish one and it's written here.</p>
      ) : (
        <ol className="nb__list">
          {entries.map((e) => (
            <li key={e.id}>
              <a href={e.url}>{e.title}</a>
              <p>{e.finding}</p>
            </li>
          ))}
        </ol>
      )}
      {showBench && (
        <div className="nb__bench">
          <h3>On the Bench <span>· saved on this device</span></h3>
          {bench.length > 0 ? (
            <ul>{bench.map((b) => <li key={b.href}><a href={b.href}>{b.title}</a> {b.line}</li>)}</ul>
          ) : (
            <p className="nb__empty">No Bench runs yet. <a href="/bench/teach/">Teach the Model</a> takes two minutes.</p>
          )}
        </div>
      )}
    </section>
  );
}
