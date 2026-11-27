import { useEffect, useId, useMemo, useState, type ReactNode, type SubmitEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useProgressEvents } from "../../core/client-store";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import { leaderboardProvider, localLeaderboard, ONLINE_BOARDS, type OnlineBoard } from "../../core/puzzles/leaderboard";
import { formatTime } from "../../core/puzzles/labels";
import { puzzleAttempts } from "../../core/puzzles/rating";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { reviewUrl } from "./MatchArchive";
import { Button, buttonVariants } from "../ui/button";
import { cardClass } from "../ui/card";
import { fieldClass, textClass } from "./fields";
import { cn } from "@/lib/utils";

const tabs = ["Local", "Friends", "Global"] as const;
type Tab = typeof tabs[number];

const ROW = "flex min-h-12 items-center gap-3 border-b border-border py-2 last:border-b-0";
const RANK = "inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold tabular-nums text-foreground";

function Records({ rows, titles }: { rows: PuzzleAttemptedEvent[]; titles: Map<string, string> }) {
  return <ol className="flex flex-col">{rows.map((row, i) => <li key={row.attemptId} className={ROW}>
    <span className={RANK} aria-label={"Rank " + (i + 1)}>{i + 1}</span>
    {titles.has(row.puzzleId)
      ? <a className="min-w-0 flex-1 font-semibold text-foreground underline-offset-4 hover:underline" href={reviewUrl(row)}>{titles.get(row.puzzleId)}</a>
      : <span className="min-w-0 flex-1 text-foreground">{row.puzzleId}</span>}
    <strong className="font-mono font-semibold tabular-nums text-foreground">{formatTime(row.ms)}</strong>
  </li>)}</ol>;
}

function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="flex flex-col items-start gap-3 rounded-xl bg-muted p-5">
    <h2 className="text-lg font-semibold text-foreground">{title}</h2>
    {children}
  </div>;
}

function AddFriend({ friendCode, onAdded }: { friendCode: string; onAdded: () => void }) {
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage("");
    try {
      const nickname = await leaderboardProvider.addFriendByCode(code);
      if (!nickname) {
        setMessage("Choose a nickname to add friends.");
        return;
      }
      setCode("");
      setMessage(`Added ${nickname}.`);
      onAdded();
    } catch (error) {
      setMessage(error && typeof error === "object" && "code" in error && error.code === "22023"
        ? "That code doesn't match another player."
        : "Couldn't add your friend. Try again.");
    } finally {
      setPending(false);
    }
  }

  return <div className="flex flex-col gap-3">
    <p className="text-muted-foreground">Your friend code is <strong className="font-mono text-foreground">{friendCode}</strong>. Share it to compete.</p>
    <form className="flex flex-wrap items-end gap-2" onSubmit={submit}>
      <label className="flex min-w-0 flex-1 flex-col gap-1"><span className={fieldClass.label}>Friend code</span>
        <input className={fieldClass.input} value={code} onChange={(event) => setCode(event.target.value)}
          autoComplete="off" spellCheck={false} required pattern="[A-Fa-f0-9]{10}" title="Ten characters. Use letters A through F or digits." /></label>
      <Button type="submit" variant="outline" disabled={pending}>{pending ? "Adding friend…" : "Add friend"}</Button>
    </form>
    {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
  </div>;
}

function OnlineResults({ tab, scope }: { tab: "Friends" | "Global"; scope: string }) {
  const [data, setData] = useState<OnlineBoard | "error" | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    const query = scope ? { puzzleId: scope } : "overall";
    const read = tab === "Friends" ? leaderboardProvider.getFriends(query) : leaderboardProvider.getGlobal(query);
    read.then((board) => { if (current) setData(board); }, () => { if (current) setData("error"); });
    return () => { current = false; };
  }, [scope, tab, retry]);
  if (!data) return <p role="status" className="text-muted-foreground">Loading scores…</p>;
  if (data === "error") return <div role="status"><Empty title="Scores couldn't load"><Button variant="outline" onClick={() => { setData(null); setRetry(retry + 1); }}>Try again</Button></Empty></div>;
  if (data.status === "sign-in-required") return <Empty title="Choose a nickname to compete">
    <Button onClick={() => { setData(null); setRetry(retry + 1); }}>Choose nickname</Button>
  </Empty>;
  if (data.status !== "ready") return <Empty title="This board isn't available">
    <p className="text-muted-foreground">Your personal bests on this device still count.</p>
    <a className={textClass.link} href="/puzzles/">Play a puzzle</a>
  </Empty>;
  return <div className="flex flex-col gap-4">
    {data.friendCode && <AddFriend friendCode={data.friendCode} onAdded={() => setRetry((current) => current + 1)} />}
    {data.rows.length ? <ol className={cardClass.root + " gap-0 py-2 sm:py-2"}>{data.rows.map((row, i) => <li key={row.player} className={ROW}>
      <span className={RANK}>{i + 1}</span><span className="min-w-0 flex-1 text-foreground">{row.player}</span>
      <strong className="font-semibold tabular-nums text-foreground">{data.metric === "rating" ? row.value : formatTime(row.value)}</strong>
    </li>)}</ol> : <p className="text-muted-foreground">No scores on this board yet.</p>}
  </div>;
}

export function Leaderboards({ catalog }: { catalog: PuzzleSummary[] }) {
  const { events } = useProgressEvents();
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const [tab, setTab] = useState<Tab>("Local");
  const [scope, setScope] = useState("");
  const id = useId();
  const titles = useMemo(() => new Map(catalog.map((p) => [p.id, p.title])), [catalog]);
  const local = useMemo(() => localLeaderboard(scope ? attempts.filter((a) => a.puzzleId === scope) : attempts), [scope, attempts]);
  return <div data-ui className="flex flex-col gap-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      {ONLINE_BOARDS ? <div role="tablist" aria-label="Leaderboard audience" className="flex gap-2">
        {tabs.map((name, i) => <button type="button" role="tab" key={name} id={id + name} aria-selected={tab === name}
          aria-controls={id + "-panel"} tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)}
          className={cn(textClass.chip, "aria-selected:border-foreground aria-selected:bg-foreground aria-selected:text-background")}
          onKeyDown={(e) => {
            const next = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
            if (next === undefined) return;
            e.preventDefault();
            setTab(tabs[next]!);
            document.getElementById(id + tabs[next])?.focus();
          }}>{name === "Local" ? "Personal bests" : name}</button>)}
      </div> : <h2 id={id + "Local"} className={textClass.block}>Personal bests</h2>}
      <label className="flex items-center gap-2"><span className="text-sm text-muted-foreground">Puzzle</span>
        <select className={cn(fieldClass.select, "max-w-[14rem]")} value={scope} onChange={(e) => setScope(e.target.value)}>
          <option value="">Overall</option>{catalog.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select></label>
    </div>
    <div role={ONLINE_BOARDS ? "tabpanel" : "region"} id={id + "-panel"} aria-labelledby={id + tab}>
      {tab !== "Local" ? <OnlineResults key={tab + scope} tab={tab} scope={scope} /> :
        local.fastest.length ? <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">Right answers without a hint, ranked by time on this device. Replays count.</p>
          <div className="grid gap-4 lg:grid-cols-2">
            <section className={cardClass.root}><h3 className={cardClass.title}>Personal bests</h3><Records rows={local.personalBests} titles={titles} /></section>
            <section className={cardClass.root}><h3 className={cardClass.title}>Fastest solves</h3><Records rows={local.fastest} titles={titles} /></section>
          </div>
        </div> : <Empty title={scope ? "No record for this puzzle yet" : "Set your first personal best"}>
          <p className="text-muted-foreground">Solve a puzzle without a hint to put your time on this device's board.</p>
          <a className={buttonVariants()} href={scope ? "/puzzles/" + scope + "/" : "/puzzles/"}>Play a puzzle <ArrowRight aria-hidden="true" /></a>
        </Empty>}
    </div>
  </div>;
}
