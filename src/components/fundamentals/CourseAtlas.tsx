import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { useProgressEvents } from "../../core/client-store";
import {
  ATLAS_ROOT, ATLAS_NODE_WIDTH, ATLAS_NODE_HEIGHT, FUNDAMENTALS_COURSES,
  atlasProgress, courseAncestors, courseChildren, courseDescendants, layoutCourses, searchCourses,
  type AtlasLesson,
} from "../../core/course-atlas";
import "../../styles/course-atlas.css";

const BRANCHES = courseChildren(ATLAS_ROOT);
const MARKS = ["AI", "ML", "NN", "Aa", "CV", "↗", "EV"];
const subscribeToPhone = (callback: () => void) => {
  const media = window.matchMedia("(max-width: 640px)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};

export function CourseAtlas({ lessons }: { lessons: AtlasLesson[] }) {
  const id = useId();
  const { events, activeProfile } = useProgressEvents();
  const phone = useSyncExternalStore(subscribeToPhone, () => window.matchMedia("(max-width: 640px)").matches, () => false);
  const [view, setView] = useState<"auto" | "map" | "list">("auto");
  const listView = view === "list" || (view === "auto" && phone);
  const [focus, setFocus] = useState("machine-learning");
  const [selected, setSelected] = useState("classification");
  const [expanded, setExpanded] = useState(() => new Set([ATLAS_ROOT, "machine-learning", "supervised"]));
  const [query, setQuery] = useState("");
  const [zoomOverride, setZoomOverride] = useState<number | null>(null);
  const [frame, setFrame] = useState({ width: 820, height: 560, left: 0, top: 0 });
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const layout = useMemo(() => layoutCourses(focus, expanded), [focus, expanded]);
  const positions = new Map(layout.positions.map((position) => [position.id, position]));
  const zoom = zoomOverride ?? Math.max(0.75, Math.min(1, (frame.width - 32) / layout.width));
  const selectedCourse = FUNDAMENTALS_COURSES.find((item) => item.id === selected);
  const focusedCourse = FUNDAMENTALS_COURSES.find((item) => item.id === focus);
  const results = searchCourses(query);
  const published = lessons.filter((lesson) => lesson.status === "shipped");
  const overall = atlasProgress(ATLAS_ROOT, lessons, events, true);
  const readyLessons = selectedCourse ? lessons.filter((lesson) => selectedCourse.lessonIds.includes(lesson.id)) : [];
  const children = courseChildren(selected);
  const percent = overall.total ? Math.round(overall.done / overall.total * 100) : 0;

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const measure = () => setFrame({ width: element.clientWidth, height: element.clientHeight, left: element.scrollLeft, top: element.scrollTop });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [listView]);

  useEffect(() => { viewport.current?.scrollTo({ left: 0, top: 0 }); }, [focus]);

  function focusBranch(courseId: string) {
    setFocus(courseId);
    setExpanded((current) => new Set([...current, courseId]));
    setSelected(courseId === ATLAS_ROOT ? "foundations" : courseId);
    setZoomOverride(null);
    setQuery("");
  }

  function toggleBranch(courseId: string) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(courseId)) next.delete(courseId);
      else next.add(courseId);
      return next;
    });
    setZoomOverride(null);
  }

  function findCourse(courseId: string) {
    const path = courseAncestors(courseId);
    const parent = path.at(-2)?.id ?? courseId;
    setFocus(parent);
    setExpanded((current) => new Set([...current, ...path.map((item) => item.id)]));
    setSelected(courseId);
    setQuery("");
    setZoomOverride(null);
  }

  function selectCourse(courseId: string) {
    setSelected(courseId);
    if (phone) requestAnimationFrame(() => document.getElementById(`${id}-detail`)?.scrollIntoView({ block: "center" }));
  }

  function ownStatus(courseId: string): string {
    const item = FUNDAMENTALS_COURSES.find((entry) => entry.id === courseId);
    const available = lessons.filter((lesson) => item?.lessonIds.includes(lesson.id));
    const progress = atlasProgress(courseId, lessons, events);
    if (progress.total && progress.done === progress.total) return "✓ Lesson completed";
    if (available.some((lesson) => lesson.status === "shipped")) return `${progress.done}/${progress.total} lessons complete`;
    if (available.length) return "Draft lesson";
    return "Planned course";
  }

  function startPan(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0 || (event.target as Element).closest("button, a")) return;
    drag.current = { x: event.clientX, y: event.clientY, left: event.currentTarget.scrollLeft, top: event.currentTarget.scrollTop };
  }
  function pan(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    if (Math.abs(dx) + Math.abs(dy) < 4) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.scrollLeft = drag.current.left - dx;
    event.currentTarget.scrollTop = drag.current.top - dy;
  }

  function courseList(parent: string, depth = 0): ReactNode {
    return <ul className="atlas__course-list">{courseChildren(parent).map((item) => {
      const nested = courseChildren(item.id).length > 0;
      const entry = <div className="atlas__list-entry">
        <button type="button" onClick={() => selectCourse(item.id)} aria-pressed={selected === item.id}>{item.title}</button>
        <small>{ownStatus(item.id)}</small>
        {lessons.filter((lesson) => item.lessonIds.includes(lesson.id)).map((lesson) => <a key={lesson.id} href={lesson.url}>Open {lesson.status === "draft" ? "draft " : ""}lesson →</a>)}
      </div>;
      const count = courseDescendants(item.id).length;
      return <li key={item.id}>{nested ? <details open={depth === 0}><summary>{item.title}<span>{count} more course{count === 1 ? "" : "s"}</span></summary>{entry}{courseList(item.id, depth + 1)}</details> : entry}</li>;
    })}</ul>;
  }

  return <div className="atlas" data-view={view}>
    <header className="atlas__heading">
      <div><p className="atlas__eyebrow">Fundamentals / Your learning map</p><h1>AI mastery</h1><p>Follow a branch. Open a course. Go deeper.</p></div>
      <div className="atlas__progress">
        <p>{activeProfile === "sample" ? "Sample profile · fictional progress" : "Your lesson progress"}</p>
        <strong>{overall.done} <span>of {overall.total} published lessons complete</span></strong>
        <progress value={overall.done} max={Math.max(1, overall.total)} aria-label={`${percent}% of published Fundamentals lessons completed`} />
        <small>Completion records practice, not a mastery assessment.</small>
      </div>
    </header>

    <nav className="atlas__overview" aria-label="Fundamentals branches">
      <label className="atlas__phone-branch">Explore a branch<select value={courseAncestors(focus)[0]?.id ?? ATLAS_ROOT} onChange={(event) => focusBranch(event.target.value)}><option value={ATLAS_ROOT}>All branches</option>{BRANCHES.map((branch) => <option key={branch.id} value={branch.id}>{branch.title}</option>)}</select></label>
      <div className="atlas__root"><span className="atlas__root-mark" aria-hidden="true">✳</span><strong>AI mastery</strong><small>{BRANCHES.length} branches · {FUNDAMENTALS_COURSES.length} course outlines</small></div>
      <svg className="atlas__overview-lines" viewBox="0 0 1400 48" preserveAspectRatio="none" aria-hidden="true">{BRANCHES.map((branch, index) => <path key={branch.id} d={`M700 0 C700 20, ${100 + index * 200} 20, ${100 + index * 200} 48`} />)}</svg>
      <div className="atlas__branches">{BRANCHES.map((branch, index) => {
        const progress = atlasProgress(branch.id, lessons, events, true);
        const active = courseAncestors(focus).some((item) => item.id === branch.id);
        return <button type="button" key={branch.id} onClick={() => focusBranch(branch.id)} aria-pressed={active}>
          <span className="atlas__branch-mark" aria-hidden="true">{MARKS[index]}</span><span><strong>{branch.title}</strong><small>{courseDescendants(branch.id).length + 1} courses · {progress.total ? `${progress.total} lesson${progress.total === 1 ? "" : "s"} ready` : "Planned"}</small></span>
        </button>;
      })}</div>
    </nav>

    <p className="atlas__availability">{published.length} published lessons are ready to open. The other courses are planned; their outlines are here to explore.</p>

    <div className="atlas__toolbar">
      <div className="atlas__search"><label htmlFor={`${id}-search`}>Find a course</label><input id={`${id}-search`} type="search" value={query} placeholder="Try classification or attention" onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") setQuery(""); }} /></div>
      <div className="atlas__view" role="group" aria-label="Course view"><button type="button" aria-pressed={!listView} onClick={() => setView("map")}>Map</button><button type="button" aria-pressed={listView} onClick={() => setView("list")}>List</button></div>
    </div>

    {query.trim() && <section className="atlas__results" aria-label="Course search results"><p role="status">{results.length} matching course{results.length === 1 ? "" : "s"}</p>
      {results.length ? <ul>{results.map((item) => <li key={item.id}><button type="button" onClick={() => findCourse(item.id)}><strong>{item.title}</strong><span>{courseAncestors(item.id).slice(0, -1).map((ancestor) => ancestor.title).join(" / ") || "Fundamentals"}</span><small>{ownStatus(item.id)}</small></button></li>)}</ul> : <p>No courses match. Try a broader topic, or <button type="button" onClick={() => setQuery("")}>clear the search</button>.</p>}
    </section>}

    <div className="atlas__workspace">
      <div className="atlas__explorer">
        <nav className="atlas__breadcrumbs" aria-label="Course path"><button type="button" onClick={() => focusBranch(ATLAS_ROOT)}>Full map</button>{courseAncestors(focus).map((item) => <span key={item.id}><span aria-hidden="true"> / </span><button type="button" onClick={() => focusBranch(item.id)} aria-current={focus === item.id ? "location" : undefined}>{item.title}</button></span>)}</nav>
        <div className="atlas__map" hidden={listView}>
          <div className="atlas__map-tools"><p>{focusedCourse?.title ?? "All branches"}<span> · drag or scroll to pan</span></p><div role="group" aria-label="Map zoom"><button type="button" aria-label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoomOverride(Math.max(0.5, zoom - 0.15))}>−</button><output aria-label="Map zoom level">{Math.round(zoom * 100)}%</output><button type="button" aria-label="Zoom in" disabled={zoom >= 1.5} onClick={() => setZoomOverride(Math.min(1.5, zoom + 0.15))}>+</button><button type="button" onClick={() => { setZoomOverride(Math.max(0.1, Math.min(1, (frame.width - 32) / layout.width))); viewport.current?.scrollTo({ left: 0, top: 0 }); }}>Fit map</button></div></div>
          <div className="atlas__viewport" ref={viewport} onPointerDown={startPan} onPointerMove={pan} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }} onScroll={(event) => { const element = event.currentTarget; setFrame({ width: element.clientWidth, height: element.clientHeight, left: element.scrollLeft, top: element.scrollTop }); }}>
            <div className="atlas__scaled" style={{ width: layout.width * zoom, height: layout.height * zoom }}>
              <div className="atlas__canvas" style={{ width: layout.width, height: layout.height, transform: `scale(${zoom})` }}>
                <svg className="atlas__connections" width={layout.width} height={layout.height} aria-hidden="true">{layout.edges.map((edge) => {
                  const from = positions.get(edge.from)!;
                  const to = positions.get(edge.to)!;
                  const x1 = from.x + ATLAS_NODE_WIDTH / 2;
                  const y1 = from.y + ATLAS_NODE_HEIGHT;
                  const x2 = to.x + ATLAS_NODE_WIDTH / 2;
                  return <g key={`${edge.from}-${edge.to}`}><path d={`M${x1} ${y1} C${x1} ${y1 + 32}, ${x2} ${to.y - 32}, ${x2} ${to.y}`} /><circle cx={x2} cy={to.y} r="4" /></g>;
                })}</svg>
                {layout.positions.map((position) => {
                  const item = FUNDAMENTALS_COURSES.find((entry) => entry.id === position.id);
                  const descendants = courseChildren(position.id);
                  const open = expanded.has(position.id);
                  return <div key={position.id} className="atlas__node" data-selected={selected === position.id || undefined} data-planned={item && !lessons.some((lesson) => item.lessonIds.includes(lesson.id)) || undefined} style={{ left: position.x, top: position.y, width: ATLAS_NODE_WIDTH, height: ATLAS_NODE_HEIGHT }}>
                    <button type="button" className="atlas__select" aria-pressed={selected === position.id} onClick={() => position.id === ATLAS_ROOT ? focusBranch(ATLAS_ROOT) : selectCourse(position.id)}><small>{position.id === ATLAS_ROOT ? "Fundamentals" : "Course"}</small><strong>{item?.title ?? "AI mastery"}</strong><span>{item ? ownStatus(item.id) : `${BRANCHES.length} branches`}</span></button>
                    {descendants.length > 0 && <button type="button" className="atlas__expand" aria-label={`${open ? "Collapse" : "Expand"} ${item?.title ?? "AI mastery"}`} aria-expanded={open} onClick={() => toggleBranch(position.id)}>{open ? "−" : "+"}<span className="visually-hidden">{descendants.length} child courses</span></button>}
                  </div>;
                })}
              </div>
            </div>
          </div>
          <div className="atlas__map-footer"><button type="button" className="atlas__mini" aria-label="Reposition map using the overview" onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            viewport.current?.scrollTo({ left: (event.clientX ? (event.clientX - rect.left) / rect.width : 0.5) * layout.width * zoom - frame.width / 2, top: (event.clientY ? (event.clientY - rect.top) / rect.height : 0.5) * layout.height * zoom - frame.height / 2 });
          }}><svg viewBox={`0 0 ${layout.width} ${layout.height}`} preserveAspectRatio="none" aria-hidden="true">{layout.edges.map((edge) => { const from = positions.get(edge.from)!; const to = positions.get(edge.to)!; return <line key={`${edge.from}-${edge.to}`} x1={from.x + 104} y1={from.y + 104} x2={to.x + 104} y2={to.y} />; })}{layout.positions.map((position) => <rect key={position.id} x={position.x} y={position.y} width={ATLAS_NODE_WIDTH} height={ATLAS_NODE_HEIGHT} />)}<rect className="atlas__mini-window" x={frame.left / zoom} y={frame.top / zoom} width={Math.min(layout.width, frame.width / zoom)} height={Math.min(layout.height, frame.height / zoom)} /></svg><span>Map overview</span></button><p>✓ Lesson completed <span>○ Planned or not started</span><br />Select a course to inspect it. Use + to reveal its courses.</p></div>
        </div>
        <section className="atlas__list" hidden={!listView} aria-label="Fundamentals course list"><h2>{focusedCourse?.title ?? "Courses by branch"}</h2>{focusedCourse && <div className="atlas__list-entry"><button type="button" onClick={() => selectCourse(focusedCourse.id)} aria-pressed={selected === focusedCourse.id}>{focusedCourse.title} · Introduction</button><small>{ownStatus(focusedCourse.id)}</small>{lessons.filter((lesson) => focusedCourse.lessonIds.includes(lesson.id)).map((lesson) => <a key={lesson.id} href={lesson.url}>Open lesson →</a>)}</div>}{courseList(focus)}</section>
      </div>

      <aside className="atlas__detail" aria-labelledby={`${id}-detail`}>
        <p className="atlas__eyebrow">Course / {readyLessons.length ? "Lesson available" : "Planned"}</p>
        <h2 id={`${id}-detail`} aria-live="polite">{selectedCourse?.title}</h2>
        <p>{selectedCourse?.goal}</p>
        <p className="atlas__course-state" role="status">{ownStatus(selected)}</p>
        {readyLessons.length ? <><h3>Inside this course</h3><ul className="atlas__lesson-links">{readyLessons.map((lesson) => <li key={lesson.id}><a href={lesson.url}>{lesson.title} →</a><small>{lesson.status === "draft" ? "Draft · " : ""}{lesson.checks} checks</small></li>)}</ul><a className="button button--primary" href={readyLessons[0]!.url}>Open {readyLessons[0]!.status === "draft" ? "draft " : ""}lesson →</a></> : <p className="atlas__planned-note">The course content is planned. Explore its outline while the lessons are being developed.</p>}
        {children.length > 0 && <><h3>Go deeper</h3><ul className="atlas__related">{children.map((child) => <li key={child.id}><button type="button" onClick={() => findCourse(child.id)}>{child.title}<span aria-hidden="true">↗</span></button></li>)}</ul><button type="button" className="button" onClick={() => { focusBranch(selected); setView("map"); }}>Focus this branch</button></>}
        {selectedCourse && courseAncestors(selected).length > 1 && <p className="atlas__parent">In <button type="button" onClick={() => focusBranch(selectedCourse.parentId)}>{FUNDAMENTALS_COURSES.find((item) => item.id === selectedCourse.parentId)?.title}</button></p>}
      </aside>
    </div>
    <details className="atlas__how disclosure"><summary>How this map works</summary><p>Each topic is a separate course outline. Branches organize the curriculum; they are not an exclusive classification of AI methods or a requirement to finish every parent first. Only published lessons contribute to completion. Opening a node, expanding a branch or viewing planned content earns no XP and records no completion.</p></details>
  </div>;
}
