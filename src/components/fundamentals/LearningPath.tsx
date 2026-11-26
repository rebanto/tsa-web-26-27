import { useId, type CSSProperties } from "react";
import type { atlasLearningPath } from "../../core/course-atlas";

type Path = ReturnType<typeof atlasLearningPath>;

/**
 * The Fundamentals learning path as a row of lab benches. Each bench carries
 * a small drawing of what you take apart in that lesson (decorative; the
 * title and status carry the meaning).
 */
export function LearningPath({ path, sample }: { path: Path; sample: boolean }) {
  const id = useId();
  const done = path.filter((item) => item.state === "done").length;

  return (
    <section className="atlas__path-section" aria-labelledby={id}>
      <header className="atlas__path-head">
        <h2 id={id}>Learning path</h2>
        <p>{sample && "Sample · "}{done} of {path.length} complete</p>
      </header>
      {path.length === 0 ? <p>Lessons will appear here after publication.</p> : (
        <ol className="atlas__path" style={{ "--labs": Math.min(path.length, 5) } as CSSProperties}>
          {path.map(({ lesson, course, state }, index) => {
            const title = lesson.title;
            return (
              <li
                key={lesson.id}
                className="atlas__step"
                data-state={state}
                data-later={state === "ahead" || path[index + 1]?.state === "ahead" || undefined}
                aria-current={state === "next" ? "step" : undefined}
              >
                <div className="atlas__sketch" aria-hidden="true"><LessonSketch id={lesson.id} /></div>
                <div className="atlas__step-copy">
                  <p className="atlas__step-state">
                    <span className="atlas__marker">Lab {index + 1}</span>
                    {state === "done" ? "✓ Complete" : state === "next" ? "Up next" : "Available"}
                  </p>
                  {course && <small>{course.title}</small>}
                  <h3>{state === "next" ? title : <a href={lesson.url}>{title}</a>}</h3>
                  {course && <p className="atlas__step-goal">{course.goal}</p>}
                  {state !== "next" && (
                    <p className="atlas__step-open" aria-hidden="true">{state === "done" ? "Review lesson" : "Open lesson"} →</p>
                  )}
                  {state === "next" && (
                    <>
                      <a className="button" data-variant="primary" href={lesson.url} aria-label={`Start lesson ${index + 1}: ${title}`}>
                        Start lesson <span aria-hidden="true">→</span>
                      </a>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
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
