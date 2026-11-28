/** Links from a Labs page to lessons, kept only when the lesson is on this build. */
import { lessons } from "../core/content";

export interface RelatedLesson {
  href: string;
  title: string;
}

export function relatedLessons(ids: string[]): RelatedLesson[] {
  const all = lessons();
  return ids.flatMap((id) => {
    const l = all.find((x) => x.data.id === id);
    return l ? [{ href: l.url, title: l.data.title }] : [];
  });
}
