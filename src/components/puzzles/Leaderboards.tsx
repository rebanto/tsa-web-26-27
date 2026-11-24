import { useEffect, useId, useMemo, useState } from "react";
import { useProgressEvents } from "../../core/client-store";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import { leaderboardProvider, localLeaderboard, type OnlineBoard } from "../../core/puzzles/leaderboard";
import { formatTime } from "../../core/puzzles/labels";
import { puzzleAttempts } from "../../core/puzzles/rating";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { reviewUrl } from "./MatchArchive";

const tabs = ["Local", "Friends", "Global"] as const;
type Tab = typeof tabs[number];

function Records({ rows, titles }: { rows: PuzzleAttemptedEvent[]; titles: Map<string, string> }) {
  return <ol className="pz-board-rows">{rows.map((row, i) => <li key={row.attemptId}>
    <span className="pz-rank" aria-label={"Rank " + (i + 1)}>{i + 1}</span>
    {titles.has(row.puzzleId) ? <a href={reviewUrl(row)}>{titles.get(row.puzzleId)}</a> : <span>{row.puzzleId}</span>}
    <strong>{formatTime(row.ms)}</strong>
  </li>)}</ol>;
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
  if (!data) return <p role="status">Loading scores…</p>;
  if (data === "error") return <div role="status"><p>Scores couldn’t be loaded.</p><button className="button" onClick={() => { setData(null); setRetry(retry + 1); }}>Try again</button></div>;
  if (data.status !== "ready") return <div className="pz-board-empty">
    <h2>{data.status === "sign-in-required" ? "Sign in to compete" : tab === "Friends" ? "Friends leaderboard coming soon" : "Global leaderboard coming soon"}</h2>
    <p>{tab === "Friends" ? "Your friends’ scores will appear here when accounts are connected." : "Online rankings will appear here when competition opens."}</p>
    <a className="pz-link" href="/puzzles/">Play a puzzle →</a>
  </div>;
  return data.rows.length ? <ol className="pz-board-rows">{data.rows.map((row, i) => <li key={i}>
    <span>{i + 1}</span><span>{row.player}</span><strong>{data.metric === "rating" ? row.value : formatTime(row.value)}</strong>
  </li>)}</ol> : <p>No scores on this board yet.</p>;
}

export function Leaderboards({ catalog }: { catalog: PuzzleSummary[] }) {
  const { events } = useProgressEvents();
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const [tab, setTab] = useState<Tab>("Local");
  const [scope, setScope] = useState("");
  const id = useId();
  const titles = useMemo(() => new Map(catalog.map((p) => [p.id, p.title])), [catalog]);
  const local = useMemo(() => localLeaderboard(scope ? attempts.filter((a) => a.puzzleId === scope) : attempts), [scope, attempts]);
  return <div className="pz-boards">
    <div className="pz-board-tools">
      <div role="tablist" aria-label="Leaderboard audience" className="segment-group pz-tabs">
        {tabs.map((name, i) => <button type="button" role="tab" key={name} id={id + name} aria-selected={tab === name}
          aria-controls={id + "-panel"} tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)}
          onKeyDown={(e) => {
            const next = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
            if (next === undefined) return;
            e.preventDefault();
            setTab(tabs[next]!);
            document.getElementById(id + tabs[next])?.focus();
          }}>{name === "Local" ? "Personal bests" : <>{name}<small>Coming soon</small></>}</button>)}
      </div>
      <label className="pz-scope">Puzzle <select value={scope} onChange={(e) => setScope(e.target.value)}>
        <option value="">Overall</option>{catalog.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
      </select></label>
    </div>
    <div role="tabpanel" id={id + "-panel"} aria-labelledby={id + tab}>
      {tab !== "Local" ? <OnlineResults key={tab + scope} tab={tab} scope={scope} /> :
        local.fastest.length ? <>
          <p className="pz-note">Correct solves without a hint, ranked by time on this device. Replays count.</p>
          <div className="pz-dashboard-grid"><section><h2>Personal bests</h2><Records rows={local.personalBests} titles={titles} /></section>
          <section><h2>Fastest solves</h2><Records rows={local.fastest} titles={titles} /></section></div>
        </> : <div className="pz-board-empty"><h2>{scope ? "No record for this puzzle yet" : "Set your first personal best"}</h2>
          <p>Solve a puzzle without a hint to place your time on this device’s board.</p>
          <a className="button button--primary" href={scope ? "/puzzles/" + scope + "/" : "/puzzles/"}>Play a puzzle →</a></div>}
    </div>
  </div>;
}
