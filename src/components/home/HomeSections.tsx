import type { Section } from "../../core/contracts/vocab";
import { completion } from "../../core/selectors";
import { useProgressEvents } from "../../core/client-store";

export interface HomeSectionEntry {
  section: Section;
  name: string;
  question: string;
  lessons: string[];
}

export function HomeSections({ entries }: { entries: HomeSectionEntry[] }) {
  const { events } = useProgressEvents();
  const counts = completion(events, entries.flatMap(({ section, lessons }) => lessons.map((id) => ({ id, section }))));

  return (
    <ul className="course-tiles">
      {entries.map(({ section, name, question }) => {
        const { done, total } = counts[section];
        return (
          <li key={section}>
            <a className="course-tile" href={`/${section}/`}>
              <div className="course-tile__art" data-art={section} aria-hidden="true">
                {section === "fundamentals" ? (
                  <div className="course-tile__tokens"><span>think</span><span>ing</span><span>?</span></div>
                ) : section === "tools" ? (
                  <div className="course-tile__prompt"><span /><b>→</b><span><i /><i /><i /></span></div>
                ) : (
                  <div className="course-tile__case"><i /><i /><i /></div>
                )}
              </div>
              <div className="course-tile__body">
                <h3>{name}</h3>
                <p>{question}</p>
                {total > 0 ? (
                  <div className="course-tile__progress">
                    <progress value={done} max={total} aria-hidden="true" />
                    <span>{done} / {total}<span className="visually-hidden"> lessons complete</span></span>
                  </div>
                ) : <p className="course-tile__review">Lessons in review</p>}
                <span className="course-tile__arrow" aria-hidden="true">↗</span>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
