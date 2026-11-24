import { useProgressEvents } from "../../core/client-store";
import {
  ETHICS_LEARNING_OUTCOMES,
  ETHICS_REVIEW_QUESTIONS,
  ethicsLearningState,
  type EthicsLessonRef,
} from "../../core/ethics-learning";
import "../../styles/ethics-learning.css";

export function EthicsLearning({ lessons }: { lessons: EthicsLessonRef[] }) {
  const { events, activeProfile } = useProgressEvents();
  const state = ethicsLearningState(lessons, events);
  const review = state.published.find((lesson) => lesson.id === "e4-class-ai-policy") ?? state.published.at(-1);
  const target = state.next ?? review;

  return (
    <div className="ethics-learning">
      <header className="ethics-learning__head">
        <p className="ethics-learning__eyebrow">Part 3 · Responsible AI use</p>
        <h1>Ethics</h1>
        <p className="ethics-learning__intro">When should you use AI, and what remains your responsibility?</p>
        <p>Explore evidence, consent and learning. Weigh what happened, make a decision and reconsider it when the facts change.</p>
        {state.total > 0 && <>
          <p className="ethics-learning__progress" role="status">
            {state.done} of {state.total} lessons complete{activeProfile === "sample" ? " · Sample profile" : ""}
          </p>
          {target && <a className="button button--primary" href={target.url}>
            {state.allComplete ? review?.id === "e4-class-ai-policy" ? "Review your class policy" : "Review a lesson" : state.startedIds.size > 0 ? "Continue learning" : "Start learning"}
            <span aria-hidden="true"> →</span>
          </a>}
        </>}
      </header>

      {state.total > 0 ? <section aria-labelledby="ethics-lessons-title">
        <div className="ethics-learning__list-head">
          <h2 id="ethics-lessons-title">What you’ll learn</h2>
          <p>Start anywhere.</p>
        </div>
        <ol className="ethics-learning__list">
          {state.published.map((lesson, index) => {
            const copy = ETHICS_LEARNING_OUTCOMES[lesson.id];
            const done = state.completedIds.has(lesson.id);
            const status = done ? "Complete" : state.startedIds.has(lesson.id) ? "In progress" : "Not started";
            return <li key={lesson.id}>
              <a className="ethics-learning__lesson" href={lesson.url}>
                <span className="ethics-learning__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div className="ethics-learning__lesson-copy">
                  <h3>{copy?.question ?? lesson.title}</h3>
                  {copy && <p>{copy.outcome}</p>}
                  <span className="ethics-learning__status" data-complete={done}>{done && <span aria-hidden="true">✓ </span>}{status}</span>
                </div>
                <span className="ethics-learning__arrow" aria-hidden="true">→</span>
              </a>
            </li>;
          })}
        </ol>
        <p className="ethics-learning__note">Your reasoning matters. Ethical decisions aren’t ranked against other students.</p>
      </section> : <p>These lessons are being reviewed. <a href="/">Return home</a>.</p>}

      {state.total > 0 && <details className="ethics-learning__questions disclosure">
        <summary>Five questions to ask about AI use</summary>
        <ul>
          {ETHICS_REVIEW_QUESTIONS.map((item) => {
            const related = item.lessonIds.flatMap((id) => {
              const lesson = state.published.find((entry) => entry.id === id);
              return lesson ? [lesson] : [];
            });
            return <li key={item.id}>
              <p className="ethics-learning__lens-question">{item.question}</p>
              <p>{item.detail}</p>
              {related.length > 0 && <p className="ethics-learning__related">Explore in {related.map((lesson, index) => <span key={lesson.id}>
                {index > 0 && " · "}<a href={lesson.url}>{lesson.title}</a>
              </span>)}</p>}
            </li>;
          })}
        </ul>
      </details>}
      <p className="ethics-learning__review"><a href="/progress/">Review your progress and how your decisions changed →</a></p>
      <noscript><p>Lesson links and the five questions work without JavaScript. Enable it to save and display your progress.</p></noscript>
    </div>
  );
}
