/**
 * Site chrome (WP2.1):
 * - Phone: compact top bar with running XP and a "Sections" meter (three
 *   segments, the current section marked; tap for per-section counts) +
 *   fixed bottom tab bar (Learn, Bench, Puzzles, Progress, More),
 *   safe-area aware.
 * - Desktop (≥ 900px): wordmark, the three sections with quiet done/total
 *   counts and running XP, then Progress, Cheat Sheet, References. The
 *   current page is marked with ink weight and an accent underline.
 * - Running head as a breadcrumb line, the sample-student ribbon, and the
 *   footer's "Outline AI-written examples" switch.
 */
import { useEffect, useRef, useState } from "react";
import { SITE } from "../../config/site";
import { SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { completion, totalXp } from "../../core/selectors";
import { useHighlightAi, useProgressEvents } from "../../core/client-store";
import { Sheet } from "../ui/Sheet";

export interface SiteLessonRef {
  id: string;
  section: Section;
}

export interface SiteHeaderProps {
  /** The lessons that count toward completion on this build. */
  siteLessons: SiteLessonRef[];
  currentPath: string;
  runningHead?: {
    full: string;
    short: string;
    /** Lesson pages: show the Details control that opens the lesson's Details sheet. */
    details?: boolean;
  };
}

/**
 * The name in type, with a small "therefore" mark (∴): the sign you write
 * before the answer when you show your work.
 */
export function Wordmark() {
  return (
    <span className="wordmark" aria-hidden="true">
      <svg className="wordmark__mark" viewBox="0 0 16 16" width="16" height="16" focusable="false">
        <circle cx="8" cy="3.5" r="2" />
        <circle cx="3" cy="12" r="2" />
        <circle cx="13" cy="12" r="2" />
      </svg>
      <span className="wordmark__name">{SITE.name}</span>
    </span>
  );
}

/**
 * Running XP, linking to Progress. When it goes up (an answer just counted)
 * the number briefly takes the accent, to confirm, then settles.
 */
function XpTally({ xp, className }: { xp: number; className: string }) {
  const previous = useRef(xp);
  const [bumped, setBumped] = useState(false);
  useEffect(() => {
    const rose = xp > previous.current;
    previous.current = xp;
    if (!rose) return;
    setBumped(true);
    const t = window.setTimeout(() => setBumped(false), 900);
    return () => window.clearTimeout(t);
  }, [xp]);
  return (
    <a className={className} href="/progress/" data-bumped={bumped || undefined}>
      <span className="xp-tally__num">{xp.toLocaleString("en-US")}</span> XP
      <span className="visually-hidden"> so far. Open Progress</span>
    </a>
  );
}

/** Bench gathers every hands-on experiment and game, Human or AI? (/play/) included. */
const UTILITY_LINKS = [
  { href: "/bench/", label: "Bench" },
  { href: "/puzzles/", label: "Puzzles" },
  { href: "/progress/", label: "Progress" },
  { href: "/cheat-sheet/", label: "Cheat sheet" },
  { href: "/references/", label: "References" },
] as const;

export function SiteHeader({ siteLessons, currentPath, runningHead }: SiteHeaderProps) {
  const { events, activeProfile, store } = useProgressEvents();
  const counts = completion(events, siteLessons);
  const totalDone = counts.fundamentals.done + counts.tools.done + counts.ethics.done;
  const totalAll = counts.fundamentals.total + counts.tools.total + counts.ethics.total;
  const xp = totalXp(events);
  const activeSection = SECTIONS.find((s) => currentPath.startsWith(`/${s}/`));

  // Escape closes the open Sections panel and returns focus to its toggle.
  const meterRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const meter = meterRef.current;
      if (event.key !== "Escape" || !meter?.open) return;
      meter.open = false;
      if (meter.contains(document.activeElement)) meter.querySelector("summary")?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const isSectionActive = (section: Section) => currentPath.startsWith(`/${section}/`);

  return (
    <>
      <header className="site-header">
        <div className="page site-header__bar">
          <a className="site-name" href="/" aria-label={`${SITE.name}, home`} aria-current={currentPath === "/" ? "page" : undefined}>
            <Wordmark />
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            <ul className="desktop-nav__group">
              {SECTIONS.map((section) => {
                const info = SECTION_INFO[section];
                const c = counts[section];
                return (
                  <li key={section}>
                    <a
                      className="desktop-nav__link"
                      href={`/${section}/`}
                      aria-current={isSectionActive(section) ? "page" : undefined}
                      title={info.question}
                    >
                      <span>{info.name}</span>
                      {c.total > 0 && (
                        <span className="desktop-nav__count" aria-label={`${c.done} of ${c.total} done`}>
                          {c.done}/{c.total}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
              <li className="desktop-nav__xp">
                {xp > 0 && <XpTally xp={xp} className="xp-tally" />}
              </li>
            </ul>
            <ul className="desktop-nav__group desktop-nav__group--utility">
              {UTILITY_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    className="desktop-nav__link"
                    href={link.href}
                    aria-current={currentPath.startsWith(link.href) || (link.href === "/bench/" && currentPath.startsWith("/play/")) ? "page" : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mobile-status">
            {xp > 0 && <XpTally xp={xp} className="xp-tally" />}
            <details className="mobile-meter" ref={meterRef}>
              <summary
                className="mobile-meter__summary"
                aria-label={`${totalDone}/${totalAll} lessons done. Show each section`}
              >
                <span className="meter-segments" aria-hidden="true">
                  {SECTIONS.map((section) => {
                    const c = counts[section];
                    const pct = c.total > 0 ? (c.done / c.total) * 100 : 0;
                    return (
                      <span key={section} className="meter-segment" data-current={isSectionActive(section) || undefined}>
                        <span className="meter-segment__fill" style={{ width: `${pct}%` }} />
                      </span>
                    );
                  })}
                </span>
                <span className="mobile-meter__label" aria-hidden="true">
                  {totalDone}/{totalAll}
                </span>
              </summary>
              <div className="mobile-meter__panel">
                <ul className="mobile-meter__list">
                  {SECTIONS.map((section) => {
                    const info = SECTION_INFO[section];
                    const c = counts[section];
                    const pct = c.total > 0 ? Math.round((c.done / c.total) * 100) : 0;
                    return (
                      <li key={section} className="mobile-meter__row" data-current={section === activeSection || undefined}>
                        <a href={`/${section}/`} aria-current={section === activeSection ? "page" : undefined}>
                          {info.name}
                          {section === activeSection && <span className="mobile-meter__here">You're here</span>}
                        </a>
                        <span className="mobile-meter__count">
                          {c.done} of {c.total}
                        </span>
                        <span className="mobile-meter__bar" aria-hidden="true">
                          <span style={{ width: `${pct}%` }} />
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <a className="button button--block" href="/progress/">
                  Open Progress
                </a>
              </div>
            </details>
          </div>
        </div>
      </header>

      {activeProfile === "sample" && (
        <div className="sample-ribbon" role="status">
          <div className="page sample-ribbon__inner">
            <span>
              <strong>Viewing a sample student.</strong> These numbers are sample data. Your own answers are kept
              separately.
            </span>
            <button type="button" className="button button--small" onClick={() => {
              store.setActive("mine");
              document.getElementById("main")?.focus();
            }}>
              Back to my progress
            </button>
          </div>
        </div>
      )}

      {runningHead && <RunningHead runningHead={runningHead} currentPath={currentPath} />}
    </>
  );
}

/**
 * The running head as a breadcrumb line: on a lesson, the section name links
 * back to the section index; the rest is plain metadata.
 *
 * It sits between the header and <main>, outside both, so it needs its own
 * landmark: a "Breadcrumb" nav on lessons. Elsewhere (About, Cheat sheet,
 * References, Play, 404) it has no link and only repeats the page's <title>
 * and h1, so screen readers skip it instead of reading the page name twice.
 * It stays in place rather than moving into <main>, because lesson and
 * section styles align it by its position and its `.page` wrapper.
 */
function RunningHead({
  runningHead,
  currentPath,
}: {
  runningHead: { full: string; short: string; details?: boolean };
  currentPath: string;
}) {
  const parent = SECTIONS.find((s) => currentPath.startsWith(`/${s}/`) && currentPath !== `/${s}/`);
  const render = (text: string) => {
    const [first = "", ...rest] = text.split(" · ");
    return (
      <>
        {parent && first === SECTION_INFO[parent].name ? (
          <a className="running-head__parent" href={`/${parent}/`}>
            {first}
          </a>
        ) : (
          <span className="running-head__current">{first}</span>
        )}
        {rest.map((part, i) => (
          <span key={i} className="running-head__part">
            <span className="running-head__sep" aria-hidden="true">
              {parent && i === 0 ? "/" : "·"}
            </span>
            {part}
          </span>
        ))}
      </>
    );
  };
  const line = (
    <p className="running-head__line">
      <span className="running-head__full">{render(runningHead.full)}</span>
      <span className="running-head__short">{render(runningHead.short)}</span>
    </p>
  );
  return (
    <div className="running-head">
      <div className="page">
        {parent ? <nav aria-label="Breadcrumb">{line}</nav> : <div aria-hidden="true">{line}</div>}
        {runningHead.details && (
          // Opens the lesson's Details sheet (src/components/lesson/LessonDetails.astro), whose
          // script handles the click. It stays hidden until that script is ready.
          <button type="button" className="running-head__details" data-details-open="" aria-haspopup="dialog" aria-controls="lesson-details">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
              <rect x="2.5" y="2.5" width="11" height="11" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
              <path d="M9.5 2.5v11" stroke="currentColor" strokeWidth="1.25" />
            </svg>
            Details
          </button>
        )}
      </div>
    </div>
  );
}

export function MobileTabBar({ currentPath }: { currentPath: string }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const isLearn =
    currentPath === "/" ||
    currentPath.startsWith("/fundamentals/") ||
    currentPath.startsWith("/tools/") ||
    currentPath.startsWith("/ethics/") || currentPath.startsWith("/practice/");
  const moreLinks = [
    { href: "/cheat-sheet/", label: "Cheat sheet" },
    { href: "/references/", label: "References" },
    { href: "/about/", label: "About" },
  ];
  const tabs = [
    { href: "/#sections", label: "Learn", active: isLearn, icon: "M12 6v14m0-14C9 4 5 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-2-1-6-1-9 1Z" },
    { href: "/bench/", label: "Bench", active: currentPath.startsWith("/bench/") || currentPath.startsWith("/play/"), icon: "M3 9h18M5 9v11M19 9v11M7 9V5h4v4m2 0V6h4v3" },
    { href: "/puzzles/", label: "Puzzles", active: currentPath.startsWith("/puzzles/"), icon: "M4 4h5a3 3 0 0 1 6 0h5v5a3 3 0 0 0 0 6v5H4v-5a3 3 0 0 0 0-6Z" },
    { href: "/progress/", label: "Progress", active: currentPath.startsWith("/progress/"), icon: "M4 4v16h16M8 15l4-5 4 2 4-6" },
  ];

  return (
    <nav className="tab-bar" aria-label="Phone navigation">
      {tabs.map((link) => (
        <a
          key={link.href}
          className="tab-bar__link"
          href={link.href}
          aria-current={link.active ? "page" : undefined}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={link.icon} /></svg>
          {link.label}
        </a>
      ))}
      <button type="button" className="tab-bar__link" aria-haspopup="dialog" aria-expanded={moreOpen}
        aria-current={moreLinks.some(({ href }) => currentPath.startsWith(href)) ? "location" : undefined}
        onClick={() => setMoreOpen(true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h1.5m4.75 0h1.5m4.75 0H19" /></svg>
        More
      </button>
      <Sheet open={moreOpen} onClose={() => setMoreOpen(false)} title="More" closeIcon>
        <ul className="tab-bar__more">
          {moreLinks.map(({ href, label }) => <li key={href}>
            <a href={href} aria-current={currentPath.startsWith(href) ? "page" : undefined}>{label}</a>
          </li>)}
        </ul>
      </Sheet>
    </nav>
  );
}

export function SiteFooterControls() {
  const [highlightAi, setHighlight] = useHighlightAi();

  return (
    <div className="ai-switch">
      <label className="toggle">
        <input
          type="checkbox"
          role="switch"
          checked={highlightAi}
          aria-describedby="ai-switch-note"
          onChange={(e) => setHighlight(e.target.checked)}
        />
        <span>Outline AI-written examples</span>
      </label>
      <p id="ai-switch-note" className="ai-switch__note">
        Outlines every recorded model output on the page.
      </p>
    </div>
  );
}
