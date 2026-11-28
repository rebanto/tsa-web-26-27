import { useEffect, useId, useMemo, useState, type SubmitEvent } from "react";
import { useProgressEvents } from "../../core/client-store";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import { leaderboardProvider, localLeaderboard, ONLINE_BOARDS, type OnlineBoard } from "../../core/puzzles/leaderboard";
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

  return <div>
    <p>Your friend code is <strong>{friendCode}</strong>. Share it with people you want to compete with.</p>
    <form className="pz-board-tools" onSubmit={submit}>
      <label className="pz-scope">Friend code <input value={code} onChange={(event) => setCode(event.target.value)}
        autoComplete="off" spellCheck={false} required pattern="[A-Fa-f0-9]{10}" title="Ten characters. Use letters A through F or digits." /></label>
      <button type="submit" className="button" disabled={pending}>{pending ? "Adding friend…" : "Add friend"}</button>
    </form>
    {message && <p role="status">{message}</p>}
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
  if (!data) return <p role="status">Loading scores…</p>;
  if (data === "error") return <div role="status"><p>Scores couldn't be loaded.</p><button className="button" onClick={() => { setData(null); setRetry(retry + 1); }}>Try again</button></div>;
  if (data.status === "sign-in-required") return <div className="pz-board-empty">
    <h2>Choose a nickname to compete</h2>
    <button type="button" className="button" onClick={() => { setData(null); setRetry(retry + 1); }}>Choose nickname</button>
  </div>;
  if (data.status !== "ready") return <div className="pz-board-empty">
    <h2>This board isn't available</h2>
    <p>Your personal bests on this device still count.</p>
    <a className="pz-link" href="/puzzles/">Play a puzzle →</a>
  </div>;
  return <>
    {data.friendCode && <AddFriend friendCode={data.friendCode} onAdded={() => setRetry((current) => current + 1)} />}
    {data.rows.length ? <ol className="pz-board-rows">{data.rows.map((row, i) => <li key={row.player}>
      <span>{i + 1}</span><span>{row.player}</span><strong>{data.metric === "rating" ? row.value.toLocaleString("en-US") : formatTime(row.value)}</strong>
    </li>)}</ol> : <p>No scores on this board yet.</p>}
  </>;
}

export function Leaderboards({ catalog }: { catalog: PuzzleSummary[] }) {
  const { events } = useProgressEvents();
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const [tab, setTab] = useState<Tab>("Local");
  const [scope, setScope] = useState("");
  const id = useId();
  const titles = useMemo(() => new Map(catalog.map((p) => [p.id, p.title])), [catalog]);
  const local = useMemo(() => localLeaderboard(scope ? attempts.filter((a) => a.puzzleId === scope) : attempts), [scope, attempts]);
  const fastestDiffers = useMemo(
    () =>
      local.fastest.length !== local.personalBests.length ||
      local.fastest.some((row, i) => row.attemptId !== local.personalBests[i]?.attemptId),
    [local],
  );
  return <div className="pz-boards">
    <div className="pz-board-tools">
      {ONLINE_BOARDS ? <div role="tablist" aria-label="Leaderboard audience" className="segment-group pz-tabs">
        {tabs.map((name, i) => <button type="button" role="tab" key={name} id={id + name} aria-selected={tab === name}
          aria-controls={id + "-panel"} tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)}
          onKeyDown={(e) => {
            const next = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
            if (next === undefined) return;
            e.preventDefault();
            setTab(tabs[next]!);
            document.getElementById(id + tabs[next])?.focus();
          }}>{name === "Local" ? "Personal bests" : name}</button>)}
      </div> : <h2 id={id + "Local"}>Personal bests</h2>}
      <label className="pz-scope">Puzzle <select value={scope} onChange={(e) => setScope(e.target.value)}>
        <option value="">Overall</option>{catalog.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
      </select></label>
    </div>
    <div role={ONLINE_BOARDS ? "tabpanel" : "region"} id={id + "-panel"} aria-labelledby={id + tab}>
      {tab !== "Local" ? <OnlineResults key={tab + scope} tab={tab} scope={scope} /> :
        local.fastest.length ? <>
          <p className="pz-note">Correct solves without a hint, ranked by time on this device. Replays count.</p>
          <div className={fastestDiffers ? "pz-dashboard-grid" : undefined}>
            <section><h2>Personal bests</h2><Records rows={local.personalBests} titles={titles} /></section>
            {fastestDiffers && <section><h2>Fastest solves</h2><Records rows={local.fastest} titles={titles} /></section>}
          </div>
        </> : <div className="pz-board-empty"><h2>{scope ? "No record for this puzzle yet" : "Set your first personal best"}</h2>
          <p>Solve a puzzle without a hint to place your time on this device's board.</p>
          <a className="button button--primary" href={scope ? "/puzzles/" + scope + "/" : "/puzzles/"}>Play a puzzle →</a></div>}
    </div>
  </div>;
}
