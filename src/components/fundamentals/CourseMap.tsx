/**
 * The Fundamentals course map (design-system.md, "Section index"): the seven
 * curriculum branches as tabs. Each tab lists its courses in outline order.
 * A course with a lesson links to it and shows its state; a planned course is
 * marked Planned and links nowhere (no invented lessons, times or progress).
 *
 * Server-rendered with the busiest branch open, so it reads without JS.
 */
import { Check, Circle, CircleDashed } from "lucide-react";
import { useProgressEvents } from "../../core/client-store";
import {
  ATLAS_ROOT, FUNDAMENTALS_COURSES, atlasBranchSummary, courseChildren, courseTree, featuredBranch,
  type AtlasLesson, type AtlasTreeNode,
} from "../../core/course-atlas";
import { completedLessons } from "../../core/selectors";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { cn } from "@/lib/utils";

const BRANCHES = courseChildren(ATLAS_ROOT);

export function CourseMap({ lessons, staticMap = false }: { lessons: AtlasLesson[]; staticMap?: boolean }) {
  const { events } = useProgressEvents();
  const done = completedLessons(events);
  const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const number = new Map([...lessons].sort((a, b) => a.order - b.order).map((lesson, i) => [lesson.id, i + 1]));
  const planned = FUNDAMENTALS_COURSES.filter((course) => !course.lessonIds.some((id) => byId.has(id))).length;
  const featured = featuredBranch(lessons, true) || BRANCHES[0]?.id;

  function row(node: AtlasTreeNode, depth: number) {
    const { course } = node;
    const linked = course.lessonIds.flatMap((id) => byId.get(id) ?? []);
    const finished = linked.length > 0 && linked.every((lesson) => done.has(lesson.id));
    const state = finished ? "done" : linked.length ? "available" : "planned";
    const Icon = finished ? Check : linked.length ? Circle : CircleDashed;
    return (
      <li key={course.id} className="flex flex-col">
        <div
          className={cn("flex min-h-11 items-start gap-3 border-t border-border py-2.5", depth > 0 && "ml-4 sm:ml-6")}
          data-course={course.id}
          data-state={state}
        >
          <Icon
            aria-hidden="true"
            className={cn("mt-0.5 size-4 shrink-0", finished ? "text-reward" : linked.length ? "text-primary" : "text-muted-foreground")}
            strokeWidth={finished ? 3 : 2}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {linked.length > 0 ? (
              linked.map((lesson) => (
                <a key={lesson.id} href={lesson.url} className="font-semibold text-foreground no-underline underline-offset-4 hover:underline">
                  {course.title}
                  <span className="ml-2 text-sm font-normal text-muted-foreground">Lesson {number.get(lesson.id)}{lesson.status === "draft" ? " · Draft" : ""}</span>
                </a>
              ))
            ) : (
              <span className="font-semibold text-muted-foreground">{course.title}</span>
            )}
            <span className="text-sm leading-snug text-muted-foreground">{course.goal}</span>
          </div>
          <span className="shrink-0 pt-0.5 text-xs font-semibold text-muted-foreground">
            {finished ? <span className="text-reward-ink">Done</span> : linked.length ? null : "Planned"}
          </span>
        </div>
        {node.children.length > 0 && <ul className="flex flex-col">{node.children.map((child) => row(child, depth + 1))}</ul>}
      </li>
    );
  }

  function branchTopics(branch: (typeof BRANCHES)[number]) {
    return (
      <>
        <p className="pb-3 text-sm text-muted-foreground">{branch.goal}</p>
        <ul className="flex flex-col">{[{ course: branch, children: [] }, ...courseTree(branch.id)].map((node) => row(node, 0))}</ul>
      </>
    );
  }

  const sectionId = staticMap ? "course-map-static" : "course-map";
  return (
    <section className="flex flex-col gap-4" aria-labelledby={`${sectionId}-title`} id={sectionId} data-ui>
      <div className="flex flex-col gap-1">
        <h2 id={`${sectionId}-title`} className="text-xl font-bold tracking-[-0.015em] text-foreground">
          Course map
        </h2>
        <p className="text-sm text-muted-foreground">
          Where each lesson fits. {FUNDAMENTALS_COURSES.length - planned} of {FUNDAMENTALS_COURSES.length} topics have a lesson so far.
        </p>
      </div>
      {staticMap ? (
        <ul aria-label="Curriculum branches" className="flex flex-col gap-2">
          {BRANCHES.map((branch) => (
            <li key={branch.id}>
              <details open={branch.id === featured} className="rounded-xl bg-card px-4 shadow-card sm:px-6">
                <summary className="cursor-pointer py-3 font-semibold">{branch.title}</summary>
                {branchTopics(branch)}
              </details>
            </li>
          ))}
        </ul>
      ) : (
        <Tabs defaultValue={featured}>
          <TabsList aria-label="Curriculum branches">
            {BRANCHES.map((branch) => {
              const summary = atlasBranchSummary(branch.id, lessons, events, true);
              return (
                <TabsTrigger key={branch.id} value={branch.id}>
                  {branch.title}
                  <span className="tabular-nums opacity-70">{summary.lessons}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
          {BRANCHES.map((branch) => (
            <TabsContent key={branch.id} value={branch.id} className="rounded-xl bg-card px-4 pb-2 pt-4 shadow-card sm:px-6">
              {branchTopics(branch)}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </section>
  );
}
