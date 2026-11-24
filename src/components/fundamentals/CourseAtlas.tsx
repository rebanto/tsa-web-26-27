import { nextLesson } from "../../core/onboarding";
import { CourseResume, useLearningPlan, type ResumeEntry } from "../lesson/CourseResume";
import { useId, useRef, useState } from "react";
import { useProgressEvents } from "../../core/client-store";
import {
  ATLAS_ROOT, ATLAS_START, FUNDAMENTALS_COURSES, atlasBranch, atlasLearningPath,
  atlasProgress, courseAncestors, courseChildren, searchCourses,
  type AtlasCourse, type AtlasLesson,
} from "../../core/course-atlas";
import { Sheet } from "../ui/Sheet";
import { LearningPath } from "./LearningPath";
import "../../styles/course-atlas.css";

const BRANCH_COUNT = courseChildren(ATLAS_ROOT).length;

export function CourseAtlas({ lessons, coursePath }: { lessons: AtlasLesson[]; coursePath: ResumeEntry[] }) {
  const id = useId();
  const { events, activeProfile } = useProgressEvents();
  const [focus, setFocus] = useState(ATLAS_START);
  const [selected, setSelected] = useState(ATLAS_START);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const map = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  const plan = useLearningPlan();
  const resume = nextLesson(coursePath, events, plan);
  const path = atlasLearningPath(lessons, events, true, resume?.id ?? null);
  const published = new Map(path.map(({ lesson }) => [lesson.id, lesson]));
  const branch = atlasBranch(focus);
  const selectedCourse = FUNDAMENTALS_COURSES.find((course) => course.id === selected);
  const openLessons = selectedCourse?.lessonIds.flatMap((lessonId) => published.get(lessonId) ?? []) ?? [];
  const completed = selectedCourse ? atlasProgress(selectedCourse.id, lessons, events, false, true).done : 0;
  const children = courseChildren(selected);
  const matches = searchCourses(query);

  function focusSelectedNode() {
    requestAnimationFrame(() => map.current?.querySelector<HTMLButtonElement>('[aria-current="true"]')?.focus());
  }

  function goToBranch(courseId: string) {
    setFocus(courseId);
    setSelected(courseId);
    if (courseId === ATLAS_ROOT) {
      requestAnimationFrame(() => map.current?.querySelector<HTMLElement>(".atlas__map-root")?.focus());
    } else {
      focusSelectedNode();
    }
  }

  function showCourse(courseId: string) {
    setSelected(courseId);
    setDetailsOpen(true);
  }

  function locateCourse(courseId: string) {
    const parents = courseAncestors(courseId);
    setFocus(parents.at(-2)?.id ?? courseId);
    setQuery("");
    showCourse(courseId);
    // The same sheet stays open when following a child course.
    if (detailsOpen) sheet.current?.querySelector("button")?.focus();
  }

  function isPublished(course: AtlasCourse) {
    return course.lessonIds.some((lessonId) => published.has(lessonId));
  }

  function courseNode(course: AtlasCourse, canDrill: boolean) {
    const current = selected === course.id;
    return (
      <div className="atlas__node" data-published={isPublished(course)} data-current={current}>
        <button
          type="button"
          className="atlas__node-label"
          aria-current={current ? "true" : undefined}
          aria-haspopup="dialog"
          aria-expanded={current && detailsOpen}
          onClick={() => showCourse(course.id)}
        >
          <strong>{course.title}</strong>
          <span>{isPublished(course) ? "Published" : "Planned"}</span>
        </button>
        {canDrill && courseChildren(course.id).length > 0 && (
          <button
            type="button"
            className="atlas__drill"
            aria-label={`Show subtopics of ${course.title}`}
            onClick={() => goToBranch(course.id)}
          >
            <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="atlas">
      <header className="atlas__heading">
        <h1>Fundamentals</h1>
        <p>How does AI learn from examples and make predictions?</p>
      </header>

      {resume && resume.section !== "fundamentals" && <CourseResume path={coursePath} />}
      <LearningPath path={path} sample={activeProfile === "sample"} />

      <details
        className="atlas__explore disclosure"
        onToggle={(event) => {
          const disclosure = event.currentTarget;
          if (disclosure.open && disclosure.getBoundingClientRect().bottom > window.innerHeight) {
            disclosure.scrollIntoView({ block: "start" });
          }
        }}
      >
        <summary>
          <span>Explore the full map</span>
          <small>{FUNDAMENTALS_COURSES.length} courses</small>
        </summary>
        <div className="atlas__explore-body">
          <div className="atlas__toolbar">
            {focus !== ATLAS_ROOT && (
              <nav className="atlas__breadcrumbs" aria-label="Parent branches">
                <button type="button" onClick={() => { setQuery(""); goToBranch(ATLAS_ROOT); }}>All branches</button>
                {branch.parents.map((parent) => (
                  <span key={parent.id}>
                    <span aria-hidden="true">/</span>
                    <button type="button" onClick={() => { setQuery(""); goToBranch(parent.id); }}>{parent.title}</button>
                  </span>
                ))}
              </nav>
            )}
            <input
              className="atlas__search"
              type="search"
              aria-label="Find a course"
              placeholder="Find a course"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Escape") setQuery(""); }}
            />
          </div>
          {query.trim() ? (
            <div className="atlas__results">
              <p role="status">{matches.length ? `${matches.length} matching course${matches.length === 1 ? "" : "s"}` : "No courses found. Try another search."}</p>
              {matches.length > 0 && (
                <ul>
                  {matches.map((course) => (
                    <li key={course.id}>
                      <button type="button" aria-haspopup="dialog" onClick={() => locateCourse(course.id)}>
                        <strong>{course.title}</strong>
                        <span>{courseAncestors(course.id).slice(0, -1).map((parent) => parent.title).join(" / ") || "All branches"}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div
              className="atlas__map"
              data-overview={focus === ATLAS_ROOT || undefined}
              ref={map}
              role="group"
              aria-label={branch.course?.title ?? "All branches"}
            >
              <div className="atlas__map-top">
                {branch.course ? courseNode(branch.course, false) : (
                  <p className="atlas__map-root" tabIndex={-1}>{BRANCH_COUNT} curriculum branches</p>
                )}
              </div>
              {branch.children.length > 0 && (
                <>
                  <svg
                    className="atlas__fan"
                    viewBox={`0 0 ${branch.children.length * 100} 64`}
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {branch.children.map((child, index) => {
                      const start = branch.children.length * 50;
                      const end = index * 100 + 50;
                      return <path key={child.id} d={`M ${start} 0 C ${start} 32, ${end} 32, ${end} 64`} vectorEffect="non-scaling-stroke" />;
                    })}
                  </svg>
                  <ul className="atlas__branches" aria-label="Subtopics">
                    {branch.children.map((child) => <li key={child.id}>{courseNode(child, true)}</li>)}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      </details>

      <div className="atlas__details" ref={sheet}>
        <Sheet
          open={detailsOpen}
          onClose={() => { setDetailsOpen(false); focusSelectedNode(); }}
          title={selectedCourse?.title ?? "Course details"}
          closeIcon
        >
          {selectedCourse && (
            <>
              <div aria-live="polite">
                <p className="atlas__detail-status">
                  {openLessons.length ? (completed === openLessons.length ? "✓ Complete" : "Published lesson") : "Planned — outline only"}
                </p>
                <p className="atlas__detail-goal">{selectedCourse.goal}</p>
              </div>
              {openLessons.map((lesson) => (
                <a key={lesson.id} className="button" href={lesson.url}>
                  {openLessons.length === 1 ? "Open lesson" : lesson.title} <span aria-hidden="true">→</span>
                </a>
              ))}
              {children.length > 0 && (
                <section className="atlas__subtopics" aria-labelledby={`${id}-subtopics`}>
                  <h3 id={`${id}-subtopics`}>Subtopics</h3>
                  <ul>
                    {children.map((child) => (
                      <li key={child.id}>
                        <button type="button" onClick={() => locateCourse(child.id)}>
                          {child.title} <span aria-hidden="true">→</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </Sheet>
      </div>
    </div>
  );
}
