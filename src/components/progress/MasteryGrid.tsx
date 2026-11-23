/**
 * Every check on this build as a square, grouped by lesson and section
 * (Khan Academy's mastery grid, adapted). A square's state comes only from the
 * learner's first answer, the same rule XP uses:
 *   right ✓ · missed ✗ · ruled (Ethics, never right or wrong) ● · not started
 * Color is always paired with a mark. The first lesson with an unanswered
 * check is marked "Up next".
 */
import type { ProgressEvent } from "../../core/contracts/events";
import { SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { firstAnswers } from "../../core/selectors";

export interface GridLesson {
  id: string;
  section: Section;
  title: string;
  url: string;
  checkIds: string[];
  status: "draft" | "shipped";
}

type State = "right" | "missed" | "ruled" | "empty";
const MARK: Record<State, string> = { right: "✓", missed: "✗", ruled: "●", empty: "" };
const LABEL: Record<State, string> = { right: "Right", missed: "Missed", ruled: "Ruling made", empty: "Not started" };

export function MasteryGrid({ lessons, events }: { lessons: GridLesson[]; events: readonly ProgressEvent[] }) {
  const answers = new Map(firstAnswers(events).map((a) => [a.checkId, a.correct]));
  const rulings = new Set(events.filter((e) => e.type === "ethics.ruling").map((e) => e.checkId));
  const completed = new Set(events.filter((e) => e.type === "lesson.completed").map((e) => e.lessonId));
  const stateOf = (checkId: string): State =>
    rulings.has(checkId) ? "ruled" : answers.has(checkId) ? (answers.get(checkId) ? "right" : "missed") : "empty";
  const upNext = lessons.find((l) => l.checkIds.some((id) => stateOf(id) === "empty"))?.id;

  if (lessons.length === 0) {
    return <p className="mastery__empty">Lessons appear here as they ship.</p>;
  }

  return (
    <div className="mastery">
      <ul className="mastery__legend" aria-label="Legend">
        {(["right", "missed", "ruled", "empty"] as State[]).map((s) => (
          <li key={s}>
            <span className={`sq sq--${s}`} aria-hidden="true">{MARK[s]}</span> {LABEL[s]}
          </li>
        ))}
        <li>
          <span className="sq sq--star" aria-hidden="true">★</span> Lesson complete
        </li>
      </ul>

      {SECTIONS.map((section) => {
        const list = lessons.filter((l) => l.section === section);
        if (list.length === 0) return null;
        return (
          <section key={section} className="mastery__section" aria-label={SECTION_INFO[section].name}>
            <h3 className="mastery__name">{SECTION_INFO[section].name}</h3>
            {list.map((lesson) => {
              const states = lesson.checkIds.map(stateOf);
              const done = completed.has(lesson.id);
              return (
                <div key={lesson.id} className="mastery__row" data-next={lesson.id === upNext || undefined}>
                  <a className="mastery__lesson" href={lesson.url}>
                    {lesson.title}
                    {lesson.status === "draft" && <span className="mastery__draft"> ~ Draft</span>}
                  </a>
                  {lesson.id === upNext && <span className="mastery__next">Up next for you</span>}
                  <ol className="mastery__squares" aria-label={`${lesson.title}: checks`}>
                    {states.map((s, i) => (
                      <li key={lesson.checkIds[i]} className={`sq sq--${s}`} title={`Check ${i + 1}: ${LABEL[s]}`}>
                        <span aria-hidden="true">{MARK[s]}</span>
                        <span className="visually-hidden">
                          Check {i + 1}: {LABEL[s]}
                        </span>
                      </li>
                    ))}
                    <li className={`sq sq--star${done ? " sq--star-on" : ""}`}>
                      <span aria-hidden="true">★</span>
                      <span className="visually-hidden">{done ? "Lesson complete" : "Lesson not complete yet"}</span>
                    </li>
                  </ol>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
