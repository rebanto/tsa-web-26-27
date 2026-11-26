import { nextLesson, planPath } from "../../core/onboarding";
import { useLearningPlan, type ResumeEntry } from "../lesson/CourseResume";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useProgressEvents } from "../../core/client-store";
import {
  ATLAS_ROOT, FUNDAMENTALS_COURSES, atlasBranchSummary, atlasLearningPath, featuredBranch,
  atlasProgress, courseAncestors, courseChildren, courseTree, searchCourses,
  type AtlasCourse, type AtlasLesson, type AtlasTreeNode,
} from "../../core/course-atlas";
import { learningRoute, routeSections, type RoutePuzzle } from "../../core/learning-route";
import { LearningPath } from "./LearningPath";
import "../../styles/course-atlas.css";

const BRANCHES = courseChildren(ATLAS_ROOT);
const BRANCH_COUNT = BRANCHES.length;
/** Wide screens show a branch's courses in at most this many columns. */
const PANEL_COLUMNS = 5;

/** The copy of a node that is on screen: the tree renders a phone copy and a wide copy of the open branch. */
function visible<T extends HTMLElement>(root: HTMLElement | null, selector: string) {
  return [...(root?.querySelectorAll<T>(selector) ?? [])].find((element) => element.getClientRects().length > 0);
}

export function CourseAtlas({ lessons, coursePath, puzzles = [] }: { lessons: AtlasLesson[]; coursePath: ResumeEntry[]; puzzles?: RoutePuzzle[] }) {
  const id = useId();
  const { events, activeProfile } = useProgressEvents();
  const [expanded, setExpanded] = useState(() => featuredBranch(lessons, true));
  const [selected, setSelected] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const map = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);

  const plan = useLearningPlan();
  const plannedPath = planPath(coursePath, activeProfile === "sample" ? "beginning" : plan?.start ?? "beginning");
  const resume = nextLesson(plannedPath, events, null);
  const path = atlasLearningPath(lessons, events, true, resume?.id ?? null);
  const courseRoute = learningRoute(plannedPath, puzzles, events, resume?.id ?? null);
  const route = routeSections(courseRoute, (lesson) => lesson.section).find((part) => part.part === "fundamentals")
    ?? learningRoute([], [], []);
  const nextStop = courseRoute.current;
  const published = new Map(path.map(({ lesson }) => [lesson.id, lesson]));
  const labNumber = new Map(path.map(({ lesson }, index) => [lesson.id, index + 1]));
  const doneIds = new Set(path.filter(({ state }) => state === "done").map(({ lesson }) => lesson.id));
  const selectedCourse = FUNDAMENTALS_COURSES.find((course) => course.id === selected);
  const openLessons = selectedCourse?.lessonIds.flatMap((lessonId) => published.get(lessonId) ?? []) ?? [];
  const completed = selectedCourse ? atlasProgress(selectedCourse.id, lessons, events, false, true).done : 0;
  const children = courseChildren(selected);
  const availableCount = new Set(path.flatMap(({ course }) => course?.id ?? [])).size;
  const plannedCount = FUNDAMENTALS_COURSES.length - availableCount;
  const matches = searchCourses(query).sort((left, right) => Number(isPublished(right)) - Number(isPublished(left)));
  const openBranch = BRANCHES.find((branch) => branch.id === expanded);
  const openIndex = BRANCHES.findIndex((branch) => branch.id === expanded);

  useEffect(() => {
    // Home links straight to a branch with #map-<branch>.
    function openFromHash() {
      const target = window.location.hash.match(/^#map-(.+)$/)?.[1];
      if (target && BRANCHES.some((branch) => branch.id === target)) setExpanded(target);
    }
    const frame = requestAnimationFrame(openFromHash);
    window.addEventListener("hashchange", openFromHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openFromHash);
    };
  }, []);

  useEffect(() => {
    if (!detailsOpen) return;
    function dismiss(event: KeyboardEvent) {
      if (event.defaultPrevented || event.key !== "Escape") return;
      setDetailsOpen(false);
      if (details.current?.contains(document.activeElement)) {
        (visible<HTMLButtonElement>(map.current, '[aria-current="true"]') ?? search.current)?.focus();
      }
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [detailsOpen]);

  useEffect(() => {
    if (!detailsOpen || !window.matchMedia("(width < 45rem)").matches) return;
    const currentNode = visible(map.current, '[aria-current="true"]');
    if (currentNode && details.current &&
        currentNode.getBoundingClientRect().bottom > details.current.getBoundingClientRect().top) {
      currentNode.scrollIntoView({ block: "center" });
    }
  }, [selected, detailsOpen]);

  function focusSelectedNode() {
    requestAnimationFrame(() => visible<HTMLButtonElement>(map.current, '[aria-current="true"]')?.focus());
  }

  function toggleBranch(branchId: string) {
    setDetailsOpen(false);
    setExpanded((current) => (current === branchId ? "" : branchId));
  }

  function showCourse(courseId: string) {
    setSelected(courseId);
    setDetailsOpen(true);
  }

  function locateCourse(courseId: string) {
    setExpanded(courseAncestors(courseId)[0]?.id ?? expanded);
    setQuery("");
    showCourse(courseId);
    requestAnimationFrame(() => closeButton.current?.focus());
  }

  function isPublished(course: AtlasCourse) {
    return course.lessonIds.some((lessonId) => published.has(lessonId));
  }

  /** One course in an open branch: a solid mark and its lab number if it has a lesson, a dashed mark if it is an outline. */
  function courseRow(course: AtlasCourse, intro = false) {
    const labs = course.lessonIds.flatMap((lessonId) => labNumber.get(lessonId) ?? []);
    const done = labs.length > 0 && course.lessonIds.every((lessonId) => !published.has(lessonId) || doneIds.has(lessonId));
    const current = detailsOpen && selected === course.id;
    return (
      <button
        type="button"
        className="atlas-tree__course"
        data-state={done ? "done" : labs.length ? "published" : "planned"}
        aria-current={current ? "true" : undefined}
        aria-expanded={current}
        aria-controls={current ? `${id}-details` : undefined}
        onClick={() => showCourse(course.id)}
      >
        <span className="atlas-tree__mark" aria-hidden="true" />
        <span className="atlas-tree__name">
          <strong>{course.title}</strong>
          {(intro || labs.length > 0) && (
            <small>
              {[intro ? "Branch introduction" : "", labs.length ? `Lab ${labs.join(", ")}` : ""].filter(Boolean).join(" · ")}
              {done && <span className="atlas-tree__done"> · ✓ Complete</span>}
            </small>
          )}
          {labs.length === 0 && <span className="visually-hidden">Planned</span>}
        </span>
      </button>
    );
  }

  function nested(nodes: AtlasTreeNode[]) {
    return (
      <ul className="atlas-tree__nested">
        {nodes.map((node) => (
          <li key={node.course.id}>
            {courseRow(node.course)}
            {node.children.length > 0 && nested(node.children)}
          </li>
        ))}
      </ul>
    );
  }

  function branchSummary(branch: AtlasCourse) {
    const { lessons: labs, done, planned } = atlasBranchSummary(branch.id, lessons, events, true);
    const labWord = labs === 1 ? "lab" : "labs";
    const first = labs ? (done ? `${done} of ${labs} done` : `${labs} ${labWord}`) : "Planned";
    const second = labs ? (planned ? `${planned} planned` : "") : `${planned} topics`;
    return (
      <span className="atlas-tree__meta">
        <span>{first}</span>
        {second && <><span className="atlas-tree__sep"> · </span><span>{second}</span></>}
      </span>
    );
  }

  /** The open branch, drawn twice: inline under its node on phones, and as a full-width fan on wide maps. */
  function branchCourses(branch: AtlasCourse, layout: "inline" | "panel") {
    const tree = courseTree(branch.id);
    const columns = Math.min(tree.length, PANEL_COLUMNS);
    const about = (
      <div className="atlas-tree__about">
        {courseRow(branch, true)}
        <p>{branch.goal}</p>
      </div>
    );
    return (
      <div
        className={`atlas-tree__${layout}`}
        id={`${id}-${layout}`}
        role="group"
        aria-label={`${branch.title} courses`}
      >
        {layout === "inline" && about}
        {layout === "panel" && tree.length > 0 && (
          <svg className="atlas-tree__fan" viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true">
            {tree.slice(0, columns).map((node, index) => {
              const start = ((openIndex + 0.5) / BRANCH_COUNT) * 1000;
              const end = ((index + 0.5) / columns) * 1000;
              return <path key={node.course.id} d={`M ${start} 0 C ${start} 32, ${end} 32, ${end} 64`} vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
        )}
        {tree.length > 0 && (
          <ul className="atlas-tree__columns" style={{ "--columns": columns } as CSSProperties}>
            {tree.map((node) => (
              <li key={node.course.id}>
                {courseRow(node.course)}
                {node.children.length > 0 && nested(node.children)}
              </li>
            ))}
          </ul>
        )}
        {layout === "panel" && about}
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

      {nextStop && nextStop.lesson.section !== "fundamentals" && (
        <a className="pz-link" href={nextStop.href}>
          {nextStop.kind === "practice" ? "Next stop: Practice" : "Next lesson:"} {nextStop.lesson.title} <span aria-hidden="true">→</span>
        </a>
      )}

      <section className="atlas__feature" id="course-map" aria-labelledby={`${id}-map-title`}>
        <header className="atlas__feature-head">
          <div>
            <h2 id={`${id}-map-title`}>Course map</h2>
            <p>{path.length} {path.length === 1 ? "lab" : "labs"} so far in {BRANCH_COUNT} branches · {plannedCount} planned topics. Open a branch to see every course in it.</p>
          </div>
          <input ref={search}
            className="atlas__search"
            type="search"
            aria-label="Find a course"
            placeholder="Find a course"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setDetailsOpen(false); }}
            onKeyDown={(event) => { if (event.key === "Escape" && query) { event.preventDefault(); setQuery(""); } }}
          />
        </header>
        <p className="atlas__legend">
          <span><span className="atlas-tree__mark" data-state="published" aria-hidden="true" /> Has a hands-on lab</span>
          <span><span className="atlas-tree__mark" data-state="planned" aria-hidden="true" /> Planned outline, no lesson yet</span>
        </p>
        {query.trim() ? (
          <div className="atlas__results">
            <p role="status">{matches.length ? `${matches.length} matching course${matches.length === 1 ? "" : "s"}` : "No courses found. Try another search."}</p>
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
        ) : (
          <div className="atlas__map atlas-tree" data-overview ref={map} data-open={expanded || undefined}>
            <div className="atlas__map-top">
              <p className="atlas__map-root">{BRANCH_COUNT} curriculum branches</p>
            </div>
            <svg className="atlas__fan" viewBox={`0 0 ${BRANCH_COUNT * 100} 64`} preserveAspectRatio="none" aria-hidden="true">
              {BRANCHES.map((branch, index) => {
                const start = BRANCH_COUNT * 50;
                const end = index * 100 + 50;
                return <path key={branch.id} data-open={branch.id === expanded || undefined} d={`M ${start} 0 C ${start} 32, ${end} 32, ${end} 64`} vectorEffect="non-scaling-stroke" />;
              })}
            </svg>
            <ul className="atlas__branches" aria-label="Curriculum branches">
              {BRANCHES.map((branch) => {
                const open = branch.id === expanded;
                const summary = atlasBranchSummary(branch.id, lessons, events, true);
                return (
                  <li key={branch.id} id={`map-${branch.id}`} data-open={open || undefined}>
                    <div className="atlas__node" data-published={summary.lessons > 0} data-current={open}>
                      <button
                        type="button"
                        className="atlas__node-label atlas-tree__branch"
                        aria-expanded={open}
                        aria-controls={open ? `${id}-inline ${id}-panel` : undefined}
                        onClick={() => toggleBranch(branch.id)}
                      >
                        <strong>{branch.title}</strong>
                        {branchSummary(branch)}
                      </button>
                    </div>
                    {open && branchCourses(branch, "inline")}
                  </li>
                );
              })}
            </ul>
            {openBranch && branchCourses(openBranch, "panel")}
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
          </aside>
        )}
      </section>

      <LearningPath path={path} route={route} sample={activeProfile === "sample"} />
    </div>
  );
}
