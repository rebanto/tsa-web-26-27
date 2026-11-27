import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { weave, type LearningRoute as Route, type RouteLesson, type RouteStop } from "../../core/learning-route";
import "../../styles/learning-route.css";

/** Wide routes run in rows of this many stops (≥ 64rem). Changing it needs no CSS change. */
const COLUMNS = 4;

export interface LearningRouteProps<L extends RouteLesson> {
  route: Pick<Route<L>, "stops">;
  /** What a lesson is called here: "Lab" on the Fundamentals index, "Lesson" or "Case" elsewhere. */
  noun: string | ((stop: RouteStop<L>) => string);
  /** Accessible name of the list. */
  label: string;
  /** "wide" lays the route out in winding rows on large screens; "column" keeps one weaving column everywhere. */
  layout?: "wide" | "column";
  /** Stops per row in the wide layout. Defaults to COLUMNS. */
  columns?: number;
  /** The current stop's action is the page's one filled button. Off where the page already has one. */
  primary?: boolean;
  /** Extra lines under a stop's title, and a decorative drawing (rendered aria-hidden). */
  detail?: (stop: RouteStop<L>) => { lines?: ReactNode; sketch?: ReactNode } | undefined;
}

const nounOf = <L extends RouteLesson>(noun: LearningRouteProps<L>["noun"], stop: RouteStop<L>) =>
  typeof noun === "function" ? noun(stop) : noun;

function stateText<L extends RouteLesson>(stop: RouteStop<L>) {
  if (stop.state === "done") return "Done";
  if (stop.state === "next") return "Next";
  if (stop.kind === "practice" && stop.open) return stop.solved > 0 ? "In progress · optional" : "Ready to practice · optional";
  const started = stop.kind === "practice" ? stop.solved > 0 : stop.started;
  return started ? "In progress" : "Not started";
}

function action<L extends RouteLesson>(stop: RouteStop<L>) {
  if (stop.kind === "practice") return stop.solved > 0 ? "Continue practice" : "Start practice";
  return stop.started ? "Continue lesson" : "Start lesson";
}

/**
 * A learning route: lessons in order with a practice stop after each lesson
 * that has puzzles. An ordered list; each stop is one link with its state in
 * text. The joining line is decoration.
 */
export function LearningRoute<L extends RouteLesson>({ route, noun, label, layout = "column", columns = COLUMNS, primary = false, detail }: LearningRouteProps<L>) {
  const { stops } = route;
  return (
    // eslint-disable-next-line jsx-a11y-x/no-redundant-roles -- Preserve the list in Safari when CSS hides the markers.
    <ol className="route-map" data-layout={layout} role="list" aria-label={label} style={{ "--route-columns": columns } as CSSProperties}>
      {stops.map((stop, position) => {
        const next = stops[position + 1];
        const rowEnd = (position + 1) % columns === 0;
        const name = nounOf(noun, stop);
        const title = stop.kind === "lesson" ? stop.lesson.title : `${stop.solved} of ${stop.total} ${stop.total === 1 ? "puzzle" : "puzzles"} solved`;
        const extra = detail?.(stop);
        const from = weave(position) * 100;
        const to = weave(position + 1) * 100;
        return (
          <li
            key={stop.key}
            id={stop.key}
            className="route-map__stop"
            data-kind={stop.kind}
            data-state={stop.state}
            aria-current={stop.state === "next" ? "step" : undefined}
            style={{ "--weave": weave(position) } as CSSProperties}
          >
            <a className="route-map__link" href={stop.href}>
              <span className="route-map__slot" aria-hidden="true">
                <span className="route-map__node">{stop.state === "done" ? <Check /> : stop.kind === "practice" ? <Boards /> : stop.number}</span>
              </span>
              <span className="route-map__text">
                <span className="route-map__state">
                  {name} {stop.number}{stop.kind === "practice" && " practice"}<span className="route-map__sep"> · </span>
                  {stateText(stop)}
                  <span className="visually-hidden">: </span>
                </span>
                <span className="route-map__title">
                  {title}
                  <span className="visually-hidden">{/[.!?]$/.test(title) ? " " : ". "}</span>
                </span>
                {extra?.lines}
                {stop.state === "next" && (
                  <span className={primary ? "button route-map__go" : "route-map__go"} data-variant={primary ? "primary" : undefined}>
                    {action(stop)} <span aria-hidden="true">→</span>
                  </span>
                )}
              </span>
              {extra?.sketch && <span className="route-map__sketch" aria-hidden="true">{extra.sketch}</span>}
            </a>
            {next && (
              <span className="route-map__line" data-return={rowEnd || undefined} data-traveled={stop.traveled || undefined} aria-hidden="true">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
                  <path d={`M${from} 0C${from} 50 ${to} 50 ${to} 100`} vectorEffect="non-scaling-stroke" />
                </svg>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** "Jump to where you are": scrolls the current stop into view and moves focus to it. A plain anchor without JavaScript. */
export function JumpToCurrent({ target, children = "Jump to where you are" }: { target: string; children?: ReactNode }) {
  function jump(event: MouseEvent<HTMLAnchorElement>) {
    const stop = document.getElementById(target);
    const link = stop?.querySelector<HTMLAnchorElement>("a");
    if (!stop || !link) return;
    event.preventDefault();
    // The stop may sit in folded parts (Progress): open every one around it first.
    for (let part = stop.closest("details"); part; part = part.parentElement?.closest("details") ?? null) part.open = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stop.scrollIntoView({ block: "center", behavior: still || event.detail === 0 ? "instant" : "smooth" });
    link.focus({ preventScroll: true });
  }
  return (
    <a className="route-jump" href={`#${target}`} onClick={jump}>
      <span aria-hidden="true">↓</span> {children}
    </a>
  );
}

function Check() {
  return <svg viewBox="0 0 24 24" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
}

/** Two stacked boards: the puzzles' mark. */
function Boards() {
  return <svg viewBox="0 0 24 24" focusable="false"><path d="M8 4h11v11M5 8h11v11H5z" /></svg>;
}
