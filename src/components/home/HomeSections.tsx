/**
 * Home: the three sections as entry points, each with its sub-question, its
 * lessons and live `done of N` progress. On phones each section is one
 * full-width tap target (lesson titles hide); from 900px the lessons show.
 */
import type { Section } from "../../core/contracts/vocab";
import { completion } from "../../core/selectors";
import { useProgressEvents } from "../../core/client-store";

export interface HomeSectionEntry {
  section: Section;
  name: string;
  question: string;
  lessons: { id: string; title: string; url: string }[];
}

export function HomeSections({ entries }: { entries: HomeSectionEntry[] }) {
  const { events } = useProgressEvents();
  const counts = completion(
    events,
    entries.flatMap((e) => e.lessons.map((l) => ({ id: l.id, section: e.section }))),
  );

  return (
    <ol className="syllabus" aria-label="The three sections">
      {entries.map((entry, index) => {
        const c = counts[entry.section];
        const pct = c.total > 0 ? Math.round((c.done / c.total) * 100) : 0;
        return (
          <li key={entry.section} className="syllabus__item" data-section={entry.section}>
            <span className="syllabus__num" aria-hidden="true">
              {index + 1}
            </span>
            <div className="syllabus__head">
              <h2 className="syllabus__name">
                <a className="syllabus__link" href={`/${entry.section}/`}>
                  {entry.name}
                </a>
              </h2>
              <p className="syllabus__question">{entry.question}</p>
            </div>
            {entry.lessons.length > 0 && (
              <ol className="syllabus__lessons" aria-label={`Lessons in ${entry.name}`}>
                {entry.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <a href={lesson.url}>{lesson.title}</a>
                  </li>
                ))}
              </ol>
            )}
            <p className="syllabus__progress">
              <span className="syllabus__count">
                {c.total > 0 ? (
                  <>
                    {c.done} of {c.total}
                    <span className="visually-hidden"> lessons done</span>
                  </>
                ) : (
                  "Lessons in review"
                )}
              </span>
              {c.total > 0 && (
                <span className="syllabus__bar" aria-hidden="true">
                  <span style={{ width: `${pct}%` }} />
                </span>
              )}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
