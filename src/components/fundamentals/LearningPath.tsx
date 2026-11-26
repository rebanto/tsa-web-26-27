import { useId } from "react";
import type { atlasLearningPath } from "../../core/course-atlas";
import type { LearningRoute as Route, RouteStop } from "../../core/learning-route";
import { JumpToCurrent, LearningRoute } from "../path/LearningRoute";

type Path = ReturnType<typeof atlasLearningPath>;
type Lesson = Path[number]["lesson"];

/** Show "Jump to where you are" once the current stop is this far down the route. */
const JUMP_AFTER = 3;

/**
 * The Fundamentals learning path as a winding route: each lab, then a
 * practice stop when the lab has puzzles. Each lab keeps a small drawing of
 * what you take apart in it (decorative; the title and status carry the
 * meaning).
 */
export function LearningPath({ path, route, sample }: { path: Path; route: Route<Lesson>; sample: boolean }) {
  const id = useId();
  const courses = new Map(path.map(({ lesson, course }) => [lesson.id, course]));
  const { lessons, practice, current } = route;

  function detail(stop: RouteStop<Lesson>) {
    if (stop.kind !== "lesson") return undefined;
    const course = courses.get(stop.lesson.id);
    return {
      lines: course && <>
        <span className="route-map__more">{course.title}</span>
        {stop.state === "next" && <span className="route-map__more route-map__goal">{course.goal}</span>}
      </>,
      sketch: <LessonSketch id={stop.lesson.id} />,
    };
  }

  return (
    <section className="atlas__path-section" aria-labelledby={id}>
      <header className="route-head">
        <div className="route-head__top">
          <h2 id={id}>Learning path</h2>
          {current && current.index >= JUMP_AFTER && <JumpToCurrent target={current.key} />}
        </div>
        <p className="route-head__counts">
          {sample && "Sample · "}<strong>{lessons.done} of {lessons.total}</strong> labs complete
          {practice.total > 0 && <> · {practice.solved} of {practice.puzzles} practice puzzles solved</>}
        </p>
        {lessons.total > 0 && <progress className="route-meter" aria-label="Labs complete" value={lessons.done} max={lessons.total} />}
      </header>
      {route.stops.length === 0 ? <p>Lessons will appear here after publication.</p> : (
        <LearningRoute route={route} noun="Lab" label="Fundamentals labs and practice" layout="wide" primary detail={detail} />
      )}
    </section>
  );
}

/** A line drawing of each lesson's apparatus. Unknown lessons get a plain bench. */
function LessonSketch({ id }: { id: string }) {
  if (id.startsWith("f1-")) {
    // A timeline with three stops.
    return (
      <svg viewBox="0 0 160 64">
        <line x1="20" y1="32" x2="140" y2="32" className="sk-line sk-heavy" />
        <circle cx="20" cy="32" r="7" className="sk-fill" />
        <circle cx="80" cy="32" r="7" className="sk-paper" />
        <circle cx="140" cy="32" r="7" className="sk-paper" />
        <rect x="8" y="46" width="24" height="5" rx="2" className="sk-soft" />
        <rect x="68" y="46" width="24" height="5" rx="2" className="sk-soft" />
        <rect x="128" y="46" width="24" height="5" rx="2" className="sk-soft" />
      </svg>
    );
  }
  if (id.startsWith("f2-")) {
    // Labeled dots split by a fence.
    return (
      <svg viewBox="0 0 160 64">
        <polygon points="56,4 156,4 156,60 104,60" className="sk-wash" />
        <line x1="56" y1="4" x2="104" y2="60" className="sk-line sk-accent" />
        {[[22, 18], [36, 40], [48, 24], [66, 50], [30, 54]].map(([x, y]) => <rect key={`${x}-${y}`} x={x! - 4} y={y! - 4} width="8" height="8" className="sk-paper" />)}
        {[[100, 16], [122, 30], [138, 14], [114, 48], [140, 46], [84, 18]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" className="sk-fill" />)}
      </svg>
    );
  }
  if (id.startsWith("f9-")) {
    // A pixel grid with a 3 × 3 window on it, then the map it makes.
    return (
      <svg viewBox="0 0 160 64">
        {Array.from({ length: 25 }, (_, i) => <rect key={i} x={14 + (i % 5) * 10} y={7 + Math.floor(i / 5) * 10} width="10" height="10" className={i % 5 === 2 ? "sk-fill" : "sk-paper"} />)}
        <rect x="22" y="15" width="34" height="34" rx="2" className="sk-frame" />
        <path d="M78 32h18m-6-6 6 6-6 6" className="sk-line" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={110 + (i % 3) * 12} y={14 + Math.floor(i / 3) * 12} width="12" height="12" className={i % 3 === 1 ? "sk-paper" : "sk-wash sk-accent-stroke"} />)}
      </svg>
    );
  }
  if (id.startsWith("f3-")) {
    // Text split into tiles, then one predicted tile.
    return (
      <svg viewBox="0 0 160 64">
        {[[6, 22], [32, 14], [50, 28], [82, 18]].map(([x, w]) => <rect key={x} x={x} y="20" width={w} height="24" rx="3" className="sk-paper" />)}
        <path d="M106 32h18m-6-6 6 6-6 6" className="sk-line" />
        <rect x="130" y="20" width="24" height="24" rx="3" className="sk-wash sk-accent-stroke" />
      </svg>
    );
  }
  if (id.startsWith("f4-")) {
    // A row of tokens; the window covers only the newest.
    return (
      <svg viewBox="0 0 160 64">
        {[6, 26, 46].map((x) => <rect key={x} x={x} y="22" width="16" height="20" rx="3" className="sk-gone" />)}
        <line x1="4" y1="32" x2="64" y2="32" className="sk-line sk-thin" />
        {[70, 90, 110, 130].map((x) => <rect key={x} x={x} y="22" width="16" height="20" rx="3" className="sk-paper" />)}
        <rect x="64" y="14" width="90" height="36" rx="6" className="sk-frame" />
      </svg>
    );
  }
  if (id.startsWith("f5-")) {
    // The same five chances, steep on the left and flattened on the right.
    return (
      <svg viewBox="0 0 160 64">
        {[46, 14, 8, 5, 3].map((h, i) => <rect key={i} x={10 + i * 13} y={58 - h} width="9" height={h} rx="1.5" className="sk-fill" />)}
        {[24, 20, 17, 15, 13].map((h, i) => <rect key={i} x={92 + i * 13} y={58 - h} width="9" height={h} rx="1.5" className="sk-wash sk-accent-stroke" />)}
      </svg>
    );
  }
  if (id.startsWith("f10-")) {
    return (
      <svg viewBox="0 0 160 64">
        <path d="M48 8h64v48H48z M64 8v48 M80 8v48 M96 8v48 M48 24h64 M48 40h64" className="sk-line sk-thin" />
        <path d="M64 24h16v16H64z M80 40h16v16H80z" className="sk-fill" />
        <path d="M56 48V16h48v16" className="sk-line sk-accent" />
        <circle cx="56" cy="48" r="3" className="sk-fill" />
        <circle cx="104" cy="32" r="4" className="sk-paper" />
      </svg>
    );
  }
  if (id === "f6-k-means") {
    // Three centers and the points around them.
    return (
      <svg viewBox="0 0 160 64">
        {[[33, 20], [76, 45], [126, 24]].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="6" className="sk-wash sk-accent-stroke" />
            {[[-16, -5], [-8, 11], [10, 10], [14, -7]].map(([dx, dy]) => (
              <circle key={dx} cx={x! + dx!} cy={y! + dy!} r="2.5" className="sk-fill" />
            ))}
          </g>
        ))}
      </svg>
    );
  }
  if (id.startsWith("f11-")) {
    // The four boxes: two right, two dashed mistakes.
    return (
      <svg viewBox="0 0 160 64">
        <rect x="48" y="6" width="30" height="24" rx="3" className="sk-fill" />
        <rect x="82" y="6" width="30" height="24" rx="3" className="sk-wash sk-accent-stroke" />
        <rect x="48" y="34" width="30" height="24" rx="3" className="sk-wash sk-accent-stroke" />
        <rect x="82" y="34" width="30" height="24" rx="3" className="sk-paper" />
      </svg>
    );
  }
  if (id.startsWith("f7-")) {
    // Three inputs weighted into one neuron; one weight drawn heavier.
    return (
      <svg viewBox="0 0 160 64">
        {[12, 32, 52].map((y) => <line key={y} x1="40" y1={y} x2="112" y2="32" className={y === 12 ? "sk-line sk-accent" : "sk-line"} />)}
        {[12, 32, 52].map((y) => <circle key={y} cx="40" cy={y} r="6" className="sk-paper" />)}
        <circle cx="112" cy="32" r="11" className="sk-wash sk-accent-stroke" />
        <path d="M128 32h18m-6-6 6 6-6 6" className="sk-line" />
      </svg>
    );
  }
  if (id === "f8-embeddings") {
    return (
      <svg viewBox="0 0 160 64">
        <path d="M25 8v45h110M25 23h110M25 38h110M60 8v45M97 8v45" className="sk-line sk-thin" />
        <circle cx="46" cy="18" r="5" className="sk-paper" />
        <circle cx="79" cy="34" r="5" className="sk-paper" />
        <circle cx="119" cy="45" r="5" className="sk-wash sk-accent-stroke" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 64">
      <rect x="10" y="20" width="140" height="24" rx="4" className="sk-paper" />
    </svg>
  );
}
