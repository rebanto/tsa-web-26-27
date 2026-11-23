/**
 * WP2.1 Real Site Chrome:
 * - Phone: compact top meter (tap: per-section counts in a bottom sheet) + fixed bottom tab bar
 *   (Learn, Progress, Cheat Sheet, References)
 * - Desktop (>=900px): one row: the three sections (counts for screen readers only), and
 *   Progress last with one course meter. Also
 *   Cheat Sheet. About and References live in the footer. Sub-questions show as tooltips.
 * - Sample Profile ribbon + Footer with Highlight AI Examples switch
 */
import { useState } from "react";
import { SITE } from "../../config/site";
import { SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { completion } from "../../core/selectors";
import { useHighlightAi, useProgressEvents } from "../../core/client-store";
import { Sheet } from "../ui/Sheet";

export interface ShippedLessonRef {
  id: string;
  section: Section;
}

export interface SiteHeaderProps {
  shipped: ShippedLessonRef[];
  currentPath: string;
  runningHead?: {
    full: string;
    short: string;
  };
}

/**
 * Line drawings for the three sections (after Teenage Engineering's nav):
 * an open manual, a workbench with a tool, and the scales of a casebook.
 */
const SECTION_ICONS: Record<Section, string> = {
  fundamentals: "M3 5.5c2.5-1 5-1 8 .5v11c-3-1.5-5.5-1.5-8-.5zM19 5.5c-2.5-1-5-1-8 .5v11c3-1.5 5.5-1.5 8-.5zM5.5 8.5h3M5.5 11h3M13.5 8.5h3M13.5 11h3",
  tools: "M3 17h16M5 17v3M17 17v3M4 13h14v4H4zM14 4l3 3-5 5-3-3zM8.5 9.5L6 12",
  ethics: "M11 3v15M7 20h8M5 6h12M5 6l-3 6a3 3 0 0 0 6 0zM17 6l-3 6a3 3 0 0 0 6 0z",
};

export function SectionIcon({ section }: { section: Section }) {
  return (
    <svg className="section-icon" viewBox="0 0 22 22" aria-hidden="true">
      <path d={SECTION_ICONS[section]} />
    </svg>
  );
}

/**
 * The name, set the way a tokenizer would split it: one tile per token.
 */
export function Wordmark() {
  return (
    <span className="wordmark">
      {SITE.name.split(/(?= )/).map((piece, i) => (
        <span key={i} className="wordmark__tile">
          {piece}
        </span>
      ))}
    </span>
  );
}

export function SiteHeader({ shipped, currentPath, runningHead }: SiteHeaderProps) {
  const { events, activeProfile, store } = useProgressEvents();
  const counts = completion(events, shipped);
  const done = SECTIONS.reduce((sum, s) => sum + counts[s].done, 0);
  const total = SECTIONS.reduce((sum, s) => sum + counts[s].total, 0);
  const [meterOpen, setMeterOpen] = useState(false);

  const isSectionActive = (section: Section) => currentPath.startsWith(`/${section}/`);

  return (
    <>
      <header className="site-header">
        <div className="page site-header__bar">
          <a className="site-name" href="/">
            <Wordmark />
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            {SECTIONS.map((section) => {
              const info = SECTION_INFO[section];
              const c = counts[section];
              return (
                <a
                  key={section}
                  className="desktop-nav__link"
                  data-section={section}
                  href={`/${section}/`}
                  aria-current={isSectionActive(section) ? "page" : undefined}
                  title={info.question}
                >
                  <span>{info.name}</span>
                  <span className="visually-hidden">
                    , {c.done} of {c.total} done
                  </span>
                </a>
              );
            })}
            <a
              className="desktop-nav__link"
              href="/cheat-sheet/"
              aria-current={currentPath === "/cheat-sheet/" ? "page" : undefined}
            >
              Cheat Sheet
            </a>
            <a
              className="desktop-nav__link"
              href="/references/"
              aria-current={currentPath === "/references/" ? "page" : undefined}
            >
              References
            </a>
            <a
              className="desktop-nav__link desktop-nav__progress"
              href="/progress/"
              aria-current={currentPath === "/progress/" ? "page" : undefined}
            >
              Progress
              <span className="desktop-nav__meter" aria-hidden="true">
                <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
              </span>
              <span className="desktop-nav__count">
                {done}/{total}
                <span className="visually-hidden"> lessons done</span>
              </span>
            </a>
          </nav>

          <button
            type="button"
            className="mobile-meter__summary"
            aria-haspopup="dialog"
            onClick={() => setMeterOpen(true)}
          >
            <span className="meter-segments" aria-hidden="true">
              {SECTIONS.map((section) => {
                const c = counts[section];
                const pct = c.total > 0 ? Math.round((c.done / c.total) * 100) : 0;
                return (
                  <span key={section} className="meter-segment">
                    <span className="meter-segment__fill" style={{ width: `${pct}%` }} />
                  </span>
                );
              })}
            </span>
            <span>
              {done}/{total}
              <span className="visually-hidden"> lessons done. Show progress by section</span>
            </span>
          </button>
          <Sheet open={meterOpen} onClose={() => setMeterOpen(false)} title="Your progress">
            <ul className="mobile-meter__list">
              {SECTIONS.map((section) => {
                const info = SECTION_INFO[section];
                const c = counts[section];
                return (
                  <li key={section} className="mobile-meter__row">
                    <a href={`/${section}/`}>
                      <span>{info.name}</span>
                      <span className="mobile-meter__q">{info.question}</span>
                    </a>
                    <span className="mono">
                      {c.done} of {c.total}
                    </span>
                  </li>
                );
              })}
            </ul>
            <a className="button" href="/progress/" style={{ width: "100%" }}>
              Open Progress
            </a>
          </Sheet>
        </div>
      </header>

      {activeProfile === "sample" && (
        <div className="sample-ribbon" role="status">
          <div className="page sample-ribbon__inner">
            <span>
              <strong>Sample Student Profile</strong> — preview data only; your own clicks stay separate.
            </span>
            <button type="button" className="button" onClick={() => store.setActive("mine")}>
              Switch back to yours
            </button>
          </div>
        </div>
      )}

      {runningHead && (
        <div className="running-head">
          <div className="page">
            <span className="running-head__full">{runningHead.full}</span>
            <span className="running-head__short">{runningHead.short}</span>
          </div>
        </div>
      )}
    </>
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
      <a className="tab-bar__link" href="/" aria-current={isLearn ? "page" : undefined}>
        Learn
      </a>
      <a
        className="tab-bar__link"
        href="/progress/"
        aria-current={currentPath === "/progress/" ? "page" : undefined}
      >
        Progress
      </a>
      <a
        className="tab-bar__link"
        href="/cheat-sheet/"
        aria-current={currentPath === "/cheat-sheet/" ? "page" : undefined}
      >
        Cheat Sheet
      </a>
      <a
        className="tab-bar__link"
        href="/references/"
        aria-current={currentPath === "/references/" ? "page" : undefined}
      >
        References
      </a>
    </nav>
  );
}

export function SiteFooterControls() {
  const [highlightAi, setHighlight] = useHighlightAi();

  return (
    <label className="toggle">
      <input
        type="checkbox"
        role="switch"
        checked={highlightAi}
        onChange={(e) => setHighlight(e.target.checked)}
      />
      <span>Highlight AI Examples</span>
    </label>
  );
}
