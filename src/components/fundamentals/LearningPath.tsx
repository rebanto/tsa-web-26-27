import { useId } from "react";
import type { atlasLearningPath } from "../../core/course-atlas";

type Path = ReturnType<typeof atlasLearningPath>;

export function LearningPath({ path, sample }: { path: Path; sample: boolean }) {
  const id = useId();
  const done = path.filter((item) => item.state === "done").length;

  return (
    <section className="atlas__path-section" aria-labelledby={id}>
      <header className="atlas__path-head">
        <h2 id={id}>Learning path</h2>
        <p>{sample && "Sample · "}{done} of {path.length} complete</p>
      </header>
      {path.length === 0 ? <p>Lessons will appear here when they’re published.</p> : (
        <ol className="atlas__path">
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
                {index < path.length - 1 && (
                  <svg className="atlas__trail" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M 0 0 C 50 0, 50 32, 100 32" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
                <span className="atlas__marker" aria-hidden="true">{index + 1}</span>
                <div className="atlas__step-copy">
                  <p className="atlas__step-state">{state === "done" ? "✓ Complete" : state === "next" ? "Up next" : "Available"}</p>
                  {course && <small>{course.title}</small>}
                  <h3>{state === "next" ? title : <a href={lesson.url}>{title}</a>}</h3>
                  {state === "next" && (
                    <>
                      {course && <p className="atlas__step-goal">{course.goal}</p>}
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
