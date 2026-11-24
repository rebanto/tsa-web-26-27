import { nextLesson } from "../../core/onboarding";
import { CourseResume, useLearningPlan, type ResumeEntry } from "../lesson/CourseResume";
import { useEffect, useId, useRef, useState } from "react";
import { useProgressEvents } from "../../core/client-store";
import {
  ATLAS_ROOT, FUNDAMENTALS_COURSES, atlasBranch, atlasLearningPath,
  atlasProgress, courseAncestors, courseChildren, searchCourses,
  type AtlasCourse, type AtlasLesson,
} from "../../core/course-atlas";
import { LearningPath } from "./LearningPath";
import "../../styles/course-atlas.css";

const BRANCH_COUNT = courseChildren(ATLAS_ROOT).length;

export function CourseAtlas({ lessons, coursePath }: { lessons: AtlasLesson[]; coursePath: ResumeEntry[] }) {
  const id = useId();
  const { events, activeProfile } = useProgressEvents();
  const [focus, setFocus] = useState(ATLAS_ROOT);
  const [selected, setSelected] = useState("");
  const [showPlanned, setShowPlanned] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const map = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);

  const plan = useLearningPlan();
  const resume = nextLesson(coursePath, events, plan);
  const path = atlasLearningPath(lessons, events, true, resume?.id ?? null);
  const published = new Map(path.map(({ lesson }) => [lesson.id, lesson]));
  const branch = atlasBranch(focus);
  const selectedCourse = FUNDAMENTALS_COURSES.find((course) => course.id === selected);
  const openLessons = selectedCourse?.lessonIds.flatMap((lessonId) => published.get(lessonId) ?? []) ?? [];
  const completed = selectedCourse ? atlasProgress(selectedCourse.id, lessons, events, false, true).done : 0;
  const children = courseChildren(selected);
  const available = [...new Set(path.flatMap(({ course }) => course ?? []))];
  const plannedCount = FUNDAMENTALS_COURSES.length - available.length;
  const matches = searchCourses(query).filter((course) => showPlanned || isPublished(course))
    .sort((left, right) => Number(isPublished(right)) - Number(isPublished(left)));

  useEffect(() => {
    if (!detailsOpen) return;
    function dismiss(event: KeyboardEvent) {
      if (event.defaultPrevented || event.key !== "Escape") return;
      setDetailsOpen(false);
      if (details.current?.contains(document.activeElement)) {
        (map.current?.querySelector<HTMLButtonElement>('[aria-current="true"]') ?? search.current)?.focus();
      }
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [detailsOpen]);

  useEffect(() => {
    if (!detailsOpen || !window.matchMedia("(width < 45rem)").matches) return;
    const currentNode = map.current?.querySelector('[aria-current="true"]');
    if (currentNode && details.current &&
        currentNode.getBoundingClientRect().bottom > details.current.getBoundingClientRect().top) {
      currentNode.scrollIntoView({ block: "center" });
    }
  }, [selected, detailsOpen]);

  function focusSelectedNode() {
    requestAnimationFrame(() => map.current?.querySelector<HTMLButtonElement>('[aria-current="true"]')?.focus());
  }

  function goToBranch(courseId: string) {
    setDetailsOpen(false);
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
    requestAnimationFrame(() => closeButton.current?.focus());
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
          aria-controls={detailsOpen ? `${id}-details` : undefined}
          aria-expanded={current && detailsOpen}
          onClick={() => showCourse(course.id)}
        >
          <strong>{course.title}</strong>
          <span>{isPublished(course) ? "Lesson available" : "Planned"}</span>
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
        <p className="atlas__kicker">The lab · how it works</p>
        <h1>Fundamentals</h1>
        <p className="atlas__lede">How does AI learn from examples and make predictions? Take the machines apart and find out.</p>
        <ul className="atlas__spec">
          <li><strong>{lessons.length}</strong> hands-on {lessons.length === 1 ? "lab" : "labs"}</li>
          <li>Real code in your browser, or labeled recordings</li>
          <li>No live AI</li>
        </ul>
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
          <small>{path.length} {path.length === 1 ? "lesson" : "lessons"} available · {plannedCount} planned topics</small>
        </summary>
        <div className="atlas__explore-body">
          <div className="atlas__toolbar">
            {showPlanned && focus !== ATLAS_ROOT && (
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
            <label className="atlas__planned">
              <input type="checkbox" checked={showPlanned} onChange={(event) => {
                setShowPlanned(event.target.checked);
                setFocus(ATLAS_ROOT);
                setSelected("");
                setDetailsOpen(false);
              }} />
              Show planned topics
            </label>
            <input ref={search}
              className="atlas__search"
              type="search"
              aria-label="Find a course"
              placeholder="Find a course"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setDetailsOpen(false); }}
              onKeyDown={(event) => { if (event.key === "Escape" && query) { event.preventDefault(); setQuery(""); } }}
            />
          </div>
          {query.trim() ? (
            <div className="atlas__results">
              <p role="status">{matches.length ? `${matches.length} matching course${matches.length === 1 ? "" : "s"}` : showPlanned ? "No courses found. Try another search." : "No courses found. Try showing planned topics."}</p>
              {matches.length > 0 && (
                <ul>
                  {matches.map((course) => (
                    <li key={course.id}>
                      <button type="button" onClick={() => locateCourse(course.id)}>
                        <strong>{course.title}</strong>
                        <span>{isPublished(course) ? "Lesson available" : "Planned"} · {courseAncestors(course.id).slice(0, -1).map((parent) => parent.title).join(" / ") || "All branches"}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : !showPlanned ? (
            <div className="atlas__map" ref={map} role="group" aria-label="Published courses">
              <ul className="atlas__available">
                {available.map((course) => <li key={course.id}>{courseNode(course, false)}</li>)}
              </ul>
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
          {detailsOpen && selectedCourse && (
            <aside ref={details} className="atlas__details" id={`${id}-details`} aria-labelledby={`${id}-detail-title`}>
              <div className="atlas__detail-head">
                <h2 id={`${id}-detail-title`}>{selectedCourse.title}</h2>
                <button ref={closeButton} type="button" className="button" aria-label="Close course details" onClick={() => {
                  setDetailsOpen(false);
                  focusSelectedNode();
                }}><span aria-hidden="true">×</span></button>
              </div>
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
              {showPlanned && children.length > 0 && (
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
            </aside>
          )}
        </div>
      </details>
    </div>
  );
}
