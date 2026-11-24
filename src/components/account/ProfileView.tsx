import { useState, type FormEvent } from "react";
import { AVATARS, LearningProfile } from "../../core/account-data";
import { addGuestProgress, saveLearningProfile, sendSignInLink, signOut, syncAccount, type AccountState } from "../../core/accounts";
import { useProgressEvents } from "../../core/client-store";
import { completion, totalXp } from "../../core/selectors";
import { badges } from "../../core/badges";
import { SECTIONS, SECTION_INFO } from "../../core/contracts/vocab";
import { BadgeArt } from "../progress/BadgeArt";
import type { ProgressLesson } from "../progress/ProgressView";
import { Avatar } from "./Avatar";
import { useAccount } from "./use-account";

export function ProfileView({ lessons }: { lessons: ProgressLesson[] }) {
  const account = useAccount();
  const { events, activeProfile } = useProgressEvents();
  const counts = completion(events, lessons);
  const done = new Set(events.flatMap((event) => event.type === "lesson.completed" ? [event.lessonId] : []));
  const started = new Set(events.flatMap((event) => event.type === "check.answered" || event.type === "ethics.ruling" ? [event.lessonId] : []));
  const next = lessons.find((lesson) => started.has(lesson.id) && !done.has(lesson.id)) ?? lessons.find((lesson) => !done.has(lesson.id));
  const awards = badges(events, { lessonIds: lessons.map((lesson) => lesson.id) }).filter((badge) => badge.earned);
  const isSample = activeProfile === "sample";
  const signedIn = account.phase === "signed-in";
  const completed = SECTIONS.reduce((sum, section) => sum + counts[section].done, 0);

  return <div className="learner-profile">
    <header className="learner-profile__identity">
      <Avatar variant={isSample ? "spark" : account.profile.avatar} />
      <div>
        <p className="learner-profile__eyebrow">{isSample ? "Sample learning profile" : signedIn ? "Your private learning profile" : "Your learning profile"}</p>
        <h1>{isSample ? "Sample student" : signedIn ? account.profile.displayName : "Make your next discovery."}</h1>
        <p className="muted">{isSample ? "Example progress. Your own work is kept separately." : signedIn ? "Your work, wherever you learn." : "Start learning now. Sign in when you want to keep your progress across devices."}</p>
      </div>
    </header>

    <section className="learner-profile__overview" aria-label="Learning overview">
      <dl><div><dt>Lessons completed</dt><dd>{completed}<span> / {lessons.length}</span></dd></div><div><dt>Total XP</dt><dd>{totalXp(events).toLocaleString("en-US")}</dd></div><div><dt>Badges earned</dt><dd>{awards.length}</dd></div></dl>
      {next ? <a className="button button--primary" href={next.url}>{started.size > 0 ? "Continue learning" : "Explore your first lesson"}<span aria-hidden="true"> →</span></a> : <a className="button button--primary" href="/fundamentals/">Explore the course map →</a>}
    </section>

    <div className="learner-profile__columns">
      <div>
        <section className="learner-profile__section" aria-labelledby="profile-learning-title">
          <h2 id="profile-learning-title">Your learning</h2>
          <ul className="learner-profile__courses">{SECTIONS.map((section) => <li key={section}><a href={`/${section}/`}><span>{SECTION_INFO[section].name}</span><span>{counts[section].done} / {counts[section].total}<span className="visually-hidden"> lessons complete</span></span></a></li>)}</ul>
          <a href="/progress/">See detailed progress and reviews →</a>
        </section>
        <section className="learner-profile__section" aria-labelledby="profile-badges-title">
          <h2 id="profile-badges-title">Earned badges</h2>
          {awards.length > 0 ? <ul className="learner-profile__badges">{awards.map((badge) => <li key={badge.id}><BadgeArt id={badge.id} /><div><strong>{badge.name}</strong><p>{badge.criteria}</p></div></li>)}</ul> : <p className="muted">Your first badge starts with a discovery. <a href="/progress/">See what you can earn.</a></p>}
        </section>
      </div>
      <section className="learner-profile__section learner-profile__account" aria-labelledby="profile-account-title">
        <h2 id="profile-account-title">{signedIn ? "Your account" : "Keep your progress"}</h2>
        {account.phase === "loading" ? <p role="status">Connecting your account…</p> : signedIn ? <SignedInAccount account={account} /> : account.phase === "unconfigured" ? <>
          <p>Account sign-in is being connected. You can already learn as a guest and save a backup of your work.</p>
          <a href="/progress/#backup">Back up guest progress →</a>
        </> : <SignInForm />}
        {account.message && <p className="learner-profile__message" role="status">{account.message}</p>}
        <p className="learner-profile__privacy">Profiles are private. We don’t publish your email, progress or ethical decisions.</p>
      </section>
    </div>
  </div>;
}

function SignInForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [sentAt, setSentAt] = useState(0);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    if (Date.now() - sentAt < 60000) { setError("Wait a minute before requesting another link."); return; }
    setError(""); setStatus("sending");
    try { await sendSignInLink(email); setStatus("sent"); setSentAt(Date.now()); }
    catch (error) { setError(error instanceof Error ? error.message : "Sign-in couldn’t start."); setStatus("idle"); }
  }
  return <form onSubmit={submit} className="learner-profile__form">
    <p>Use an email link to sign in or create your account. No password to remember.</p>
    <label htmlFor="account-email">Email address</label>
    <input className="input" type="email" id="account-email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} disabled={status === "sending"} />
    <button className="button" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : status === "sent" ? "Send another link" : "Email me a sign-in link"}</button>
    {status === "sent" && <p role="status">Check your inbox, including spam. Open the link in this browser. You can keep learning while you wait.</p>}
    {error && <p role="alert">{error}</p>}
    <a href="/fundamentals/">Continue as a guest →</a>
  </form>;
}

function SignedInAccount({ account }: { account: AccountState }) {
  const { store } = useProgressEvents();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const guestCount = store.guestEvents().length;
  async function run(action: () => Promise<void>, success = "") {
    setBusy(true); setMessage("");
    try { await action(); setMessage(success); } catch (error) { setMessage(error instanceof Error ? error.message : "That action couldn’t finish."); }
    finally { setBusy(false); }
  }
  return <>
    <p className="learner-profile__email">{account.user?.email}</p>
    <p role="status">{account.sync === "synced" ? "Progress synced" : account.sync === "syncing" ? "Syncing progress…" : account.sync === "error" ? "Sync needs attention" : "Connecting progress…"}</p>
    {account.sync === "error" && <button className="button button--small" disabled={busy} onClick={() => { void run(syncAccount); }}>Retry sync</button>}
    {editing ? <ProfileEditor key={account.user?.id} initial={account.profile} onClose={() => setEditing(false)} /> : <button className="button" disabled={busy} onClick={() => setEditing(true)}>Edit profile</button>}
    {guestCount > 0 && <details className="learner-profile__guest-import">
      <summary>Add work from this device</summary>
      <p>This browser has guest progress. Add it only if that work is yours. Other students may have used this device.</p>
      <button className="button" disabled={busy} onClick={() => { void run(addGuestProgress, "Guest work added to this account. Check the sync status above."); }}>Add guest progress to my account</button>
    </details>}
    <a href="/progress/#backup">Export or import your progress →</a>
    <button className="button button--quiet" disabled={busy} onClick={() => { void run(signOut); }}>Sign out on this device</button>
    {message && <p role="status">{message}</p>}
  </>;
}

function ProfileEditor({ initial, onClose }: { initial: LearningProfile; onClose: () => void }) {
  const [name, setName] = useState(initial.displayName);
  const [avatar, setAvatar] = useState(initial.avatar);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(event: FormEvent) {
    event.preventDefault(); setError("");
    const valid = LearningProfile.safeParse({ displayName: name, avatar });
    if (!valid.success) { setError(valid.error.issues[0]?.message ?? "Check the profile details."); return; }
    setBusy(true);
    try { await saveLearningProfile(valid.data); onClose(); }
    catch (error) { setError(error instanceof Error ? error.message : "Your profile couldn’t save."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={save} className="learner-profile__form">
    <label htmlFor="profile-name">Display name</label>
    <input className="input" id="profile-name" autoComplete="nickname" required maxLength={32} value={name} onChange={(event) => setName(event.target.value)} disabled={busy} />
    <p className="small muted">A nickname is fine. You don’t need to use your full name.</p>
    <fieldset disabled={busy} className="learner-profile__avatars"><legend>Choose an avatar</legend>{AVATARS.map((variant) => <label key={variant}><input type="radio" name="profile-avatar" value={variant} checked={avatar === variant} onChange={() => setAvatar(variant)} /><Avatar variant={variant} /><span>{variant}</span></label>)}</fieldset>
    <div className="learner-profile__actions"><button className="button" type="submit" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button><button className="button button--quiet" type="button" disabled={busy} onClick={onClose}>Cancel</button></div>
    {error && <p role="alert">{error}</p>}
  </form>;
}
