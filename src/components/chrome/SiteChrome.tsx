/**
 * Site chrome (WP2.1):
 * - Phone: compact top bar with running XP and a "Sections" meter (three
 *   segments, the current section marked; tap for per-section counts) +
 *   fixed bottom tab bar (Learn, Progress, Cheat Sheet, References),
 *   safe-area aware.
 * - Desktop (≥ 900px): wordmark and the three sections with quiet done/total
 *   counts on the left; running XP, Progress, Cheat Sheet, References on the
 *   right. The current page is marked with ink weight and an accent underline.
 * - XP appears once there is some: a new visitor's header has no "0 XP".
 * - The sample-student ribbon, the running head (a breadcrumb line, rendered
 *   statically inside <main> by Base.astro), and the footer's "Outline
 *   AI-written examples" switch.
 */
import { useEffect, useRef, useState } from "react";
import { SITE } from "../../config/site";
import { SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { completion, totalXp } from "../../core/selectors";
import { useHighlightAi, useProgressEvents } from "../../core/client-store";

export interface SiteLessonRef {
  id: string;
  section: Section;
}

export interface SiteHeaderProps {
  /** The lessons that count toward completion on this build. */
  siteLessons: SiteLessonRef[];
  currentPath: string;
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
  // Nothing to count yet: say nothing rather than "0 XP".
  if (xp <= 0) return null;
  return (
    <a className={className} href="/progress/" data-bumped={bumped || undefined}>
      <span className="xp-tally__num">{xp.toLocaleString("en-US")}</span> XP
      <span className="visually-hidden"> so far. Open Progress</span>
    </a>
  );
}

const UTILITY_LINKS = [
  { href: "/progress/", label: "Progress" },
  { href: "/cheat-sheet/", label: "Cheat Sheet" },
  { href: "/references/", label: "References" },
] as const;

export function SiteHeader({ siteLessons, currentPath }: SiteHeaderProps) {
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
          <a className="site-name" href="/" aria-label={`${SITE.name}, home`}>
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
            </ul>
            <ul className="desktop-nav__group desktop-nav__group--utility">
              {xp > 0 && (
                <li className="desktop-nav__xp">
                  <XpTally xp={xp} className="xp-tally" />
                </li>
              )}
              {UTILITY_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    className="desktop-nav__link"
                    href={link.href}
                    aria-current={currentPath === link.href ? "page" : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mobile-status">
            <XpTally xp={xp} className="xp-tally" />
            <details className="mobile-meter" ref={meterRef}>
              {/* The visible "3/14" is part of the name (WCAG 2.5.3, label in name). */}
              <summary className="mobile-meter__summary">
                <span className="visually-hidden">Sections: </span>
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
                <span className="mobile-meter__label">
                  {totalDone}/{totalAll}
                </span>
                <span className="visually-hidden"> lessons done</span>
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
                          {section === activeSection && <span className="mobile-meter__here">You’re here</span>}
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
    </>
  );
}

/**
 * The running head as a breadcrumb line: on a lesson, the section name links
 * back to the section index; the rest is plain metadata. Static (no client
 * directive) and the first thing in <main>, so it sits inside a landmark. On a
 * lesson it is a breadcrumb navigation; elsewhere a plain line.
 */
export function RunningHead({
  runningHead,
  currentPath,
}: {
  runningHead: { full: string; short: string };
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
  return parent ? (
    <nav className="running-head" aria-label="Breadcrumb">
      {line}
    </nav>
  ) : (
    <div className="running-head">{line}</div>
  );
}

export function MobileTabBar({ currentPath }: { currentPath: string }) {
  const isLearn =
    currentPath === "/" ||
    currentPath.startsWith("/fundamentals/") ||
    currentPath.startsWith("/tools/") ||
    currentPath.startsWith("/ethics/");

  return (
    <nav className="tab-bar" aria-label="Phone navigation">
      <a className="tab-bar__link" href="/#sections" aria-current={isLearn ? "page" : undefined}>
        Learn
      </a>
      {UTILITY_LINKS.map((link) => (
        <a
          key={link.href}
          className="tab-bar__link"
          href={link.href}
          aria-current={currentPath === link.href ? "page" : undefined}
        >
          {link.label}
        </a>
      ))}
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
