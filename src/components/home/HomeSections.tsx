import type { Section } from "../../core/contracts/vocab";
import { completion } from "../../core/selectors";
import { useProgressEvents } from "../../core/client-store";

export interface HomeSectionEntry {
  section: Section;
  name: string;
  question: string;
  lessons: string[];
}

const sectionArtLabel: Record<Section, string> = {
  fundamentals: "Next-token prediction",
  tools: "Prompt and response",
  ethics: "Weigh the evidence",
};

function SectionArt({ section }: { section: Section }) {
  return (
    <svg viewBox="0 0 320 136" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {section === "fundamentals" ? (
          <>
            <path d="M128 69h25c25 0 20-38 48-38h13m-86 38h86m-86 0h25c25 0 20 38 48 38h13" />
            <rect x="24" y="53" width="104" height="32" rx="7" fill="var(--tile-paper)" />
            <rect x="214" y="17" width="81" height="28" rx="6" fill="var(--tile-paper)" />
            <rect x="214" y="55" width="81" height="28" rx="6" fill="var(--tile-ink)" />
            <rect x="214" y="93" width="81" height="28" rx="6" fill="var(--tile-paper)" />
            <circle cx="153" cy="69" r="4" fill="currentColor" />
          </>
        ) : section === "tools" ? (
          <>
            <path d="M121 60h36l-6-6m6 6-6 6m18 17h-32l6-6m-6 6 6 6" />
            <rect x="22" y="33" width="101" height="64" rx="8" fill="var(--tile-paper)" />
            <rect x="174" y="20" width="123" height="97" rx="8" fill="var(--tile-paper)" />
            <path d="M22 53h101m51-13h123M37 66l5 4-5 4m12 0h29m-41 12h59m152-32h32m-76 41h66m-66-17h45" />
            <path d="m187 78 3 3 6-6m-9 20 3 3 6-6" strokeWidth="2.2" />
            <path d="M34 43h5m6 0h4m137-13h5m6 0h4" strokeWidth="2.5" />
          </>
        ) : (
          <>
            <path d="M143 110h38m-19 0V36m-71 18 145-13M93 54l-31 45m31-45 31 45m112-58-31 49m31-49 31 49" />
            <path d="M57 99h72c-5 13-18 19-36 19S62 112 57 99Zm143-9h72c-5 13-18 19-36 19s-31-6-36-19Z" fill="var(--tile-paper)" />
            <rect x="75" y="73" width="35" height="25" rx="4" transform="rotate(-9 75 73)" fill="var(--tile-paper)" />
            <path d="m82 80 16-3m-15 9 12-2" />
            <rect x="222" y="67" width="30" height="19" rx="4" transform="rotate(7 222 67)" fill="var(--tile-ink)" />
            <circle cx="162" cy="48" r="6" fill="var(--tile-paper)" />
          </>
        )}
      </g>
      {section === "fundamentals" && (
        <g className="course-tile__art-text" fill="currentColor" textAnchor="middle">
          <text x="76" y="74">the sky</text><text x="255" y="36">looks</text>
          <text x="255" y="74" fill="var(--tile-highlight)">is</text><text x="255" y="112">turns</text>
        </g>
      )}
    </svg>
  );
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
                <span>{sectionArtLabel[section]}</span>
                <SectionArt section={section} />
              </div>
              <div className="course-tile__body">
                <h3>{name} <span className="course-tile__arrow" aria-hidden="true">↗</span></h3>
                <p>{question}</p>
                {total > 0 ? (
                  <div className="course-tile__progress">
                    <progress value={done} max={total} aria-hidden="true" />
                    <span>{done} / {total}<span className="visually-hidden"> lessons complete</span></span>
                  </div>
                ) : <p className="course-tile__review">Lessons in review</p>}
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
