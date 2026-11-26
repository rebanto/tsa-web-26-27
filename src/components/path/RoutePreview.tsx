/**
 * Home's route preview: the stop before where you are, the next stop and the
 * one after, drawn with the same LearningRoute as /fundamentals/ and
 * /progress/. "Next" is the lesson Home's Continue names (same plan, same
 * events), so the two never disagree.
 */
import type { RoutePuzzle } from "../../core/learning-route";
import { useMineProgressEvents } from "../../core/client-store";
import { lessonNoun } from "../../core/lesson-numbers";
import { routePreview, type PreviewLesson } from "../../core/route-preview";
import { useLearningPlan } from "../lesson/CourseResume";
import { LearningRoute } from "./LearningRoute";
import "../../styles/route-preview.css";

export function RoutePreview({ path, puzzles }: { path: PreviewLesson[]; puzzles: RoutePuzzle[] }) {
  const events = useMineProgressEvents();
  const plan = useLearningPlan();
  const { stops, current, lessons } = routePreview(path, puzzles, events, plan);
  if (!stops.length) return null;
  // /fundamentals/ draws only the Fundamentals part of the route; a next stop elsewhere is on Progress.
  const full = current && current.lesson.section !== "fundamentals" ? "/progress/" : "/fundamentals/";

  return (
    <section className="home-route" aria-labelledby="home-route-title">
      <header className="home-route__head">
        <h2 id="home-route-title">Your route</h2>
        <p><strong>{lessons.done} of {lessons.total}</strong> lessons finished</p>
        <a className="home-route__all" href={full}>See the full route <span aria-hidden="true">→</span></a>
      </header>
      <LearningRoute route={{ stops }} noun={(stop) => lessonNoun(stop.lesson.section)} label="Your nearest stops on the route" layout="wide" columns={3} />
    </section>
  );
}
