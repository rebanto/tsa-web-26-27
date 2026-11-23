/**
 * Site chrome (WP2.1):
 * - Phone: compact top bar with a three-segment progress meter (tap for a
 *   per-section breakdown) + fixed bottom tab bar (Learn, Progress, Cheat
 *   Sheet, References), safe-area aware.
 * - Desktop (≥ 900px): wordmark, the three sections with quiet done/total
 *   counts, then Progress, Cheat Sheet, References. The current page is
 *   marked with ink weight and an accent underline.
 * - Running head as a breadcrumb line, the Sample Profile ribbon, and the
 *   footer's Highlight AI Examples switch.
 */
import { SITE } from "../../config/site";
import { SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { completion } from "../../core/selectors";
import { useHighlightAi, useProgressEvents } from "../../core/client-store";

export interface ShippedLessonRef {
  id: string;
  section: Section;
}

export interface SiteHeaderProps {
  /** The lessons that count toward completion on this build. */
  shipped: ShippedLessonRef[];
  currentPath: string;
  runningHead?: {
    full: string;
    short: string;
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

const UTILITY_LINKS = [
  { href: "/progress/", label: "Progress" },
  { href: "/cheat-sheet/", label: "Cheat Sheet" },
  { href: "/references/", label: "References" },
] as const;

export function SiteHeader({ shipped, currentPath, runningHead }: SiteHeaderProps) {
  const { events, activeProfile, store } = useProgressEvents();
  const counts = completion(events, shipped);
  const totalDone = counts.fundamentals.done + counts.tools.done + counts.ethics.done;
  const totalAll = counts.fundamentals.total + counts.tools.total + counts.ethics.total;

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

          {totalAll > 0 && (
            <details className="mobile-meter">
              <summary className="mobile-meter__summary" aria-label={`Progress: ${totalDone} of ${totalAll} lessons done. Show by section`}>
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
                <span className="mobile-meter__total" aria-hidden="true">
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
                      <li key={section} className="mobile-meter__row">
                        <a href={`/${section}/`}>{info.name}</a>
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
          )}
        </div>
      </header>

      {activeProfile === "sample" && (
        <div className="sample-ribbon" role="status">
          <div className="page sample-ribbon__inner">
            <span>
              <strong>Viewing the sample student.</strong> These numbers are sample data. Your own answers are kept
              separately.
            </span>
            <button type="button" className="button button--small" onClick={() => store.setActive("mine")}>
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
 */
function RunningHead({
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
  return (
    <div className="running-head">
      <div className="page">
        <p className="running-head__line">
          <span className="running-head__full">{render(runningHead.full)}</span>
          <span className="running-head__short">{render(runningHead.short)}</span>
        </p>
      </div>
    </div>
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
        <span>Highlight AI Examples</span>
      </label>
      <p id="ai-switch-note" className="ai-switch__note">
        Outlines every recorded model output on the page.
      </p>
    </div>
  );
}
