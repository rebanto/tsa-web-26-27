import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, BookOpen, Check, Flag, Lock, RotateCcw } from "lucide-react";
import { getClientStore, useMineProgressEvents } from "../../core/client-store";
import { completedLessons } from "../../core/selectors";
import { chapters, nextQuestChapter, type QuestChoices } from "../../core/quest";
import { readQuestChoices, subscribeToQuestChoices, writeQuestChoices } from "../../core/quest-storage";
import { Button, buttonVariants } from "../ui/button";
import { HowToPlay, RulesButton } from "../ui/game-rules";
import { questRules } from "../../core/game-rules";
import { QuestScene } from "./QuestArt";
import "./quest.css";

const RULES = questRules(chapters.length);
const empty = () => "{}";

function parseChoices(saved: string): QuestChoices {
  try {
    const stored: QuestChoices = JSON.parse(saved) ?? {};
    const valid: QuestChoices = {};
    for (const { id } of chapters) {
      if (stored[id] === 0 || stored[id] === 1) valid[id] = stored[id];
    }
    return valid;
  } catch {
    return {};
  }
}

interface TaskLink { url: string; title: string }

export function QuestStory({ tasks }: { tasks: TaskLink[] }) {
  const events = useMineProgressEvents();
  const completed = completedLessons(events);
  const saved = useSyncExternalStore(subscribeToQuestChoices, readQuestChoices, empty);
  const [selected, setSelected] = useState<number | null>(null);
  const [storageError, setStorageError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const choices = parseChoices(saved);
  const unlocked = nextQuestChapter(events, choices);
  const finale = unlocked === chapters.length;
  const active = selected === null ? unlocked : Math.min(selected, unlocked);
  const chapter = chapters[active];
  const task = tasks[active];
  const choice = chapter && choices[chapter.id];
  const lessonDone = Boolean(chapter && completed.has(chapter.lessonId));

  useEffect(() => {
    const refresh = (event: PageTransitionEvent) => {
      if (event.persisted) {
        getClientStore().refresh();
        setSelected(null);
      }
    };
    window.addEventListener("pageshow", refresh);
    return () => window.removeEventListener("pageshow", refresh);
  }, []);

  function show(index: number) {
    setSelected(index);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function save(next: QuestChoices) {
    setStorageError(!writeQuestChoices(JSON.stringify(next)));
  }

  function choose(index: 0 | 1) {
    if (!chapter) return;
    setSelected(active);
    save({ ...parseChoices(readQuestChoices()), [chapter.id]: index });
  }

  function replay() {
    setSelected(null);
    save({});
    requestAnimationFrame(() => heading.current?.focus());
  }

  return (
    <div className="quest-story" data-ui>
      {unlocked === 0 && Object.keys(choices).length === 0 ? <HowToPlay rules={RULES} /> : <div className="-mb-4 flex justify-end"><RulesButton rules={RULES} /></div>}
      <nav id="quest-chapters" className="quest-map" aria-label="Story chapters">
        <p className="quest-map__progress"><span className="tabular-nums">{unlocked}</span> of {chapters.length} chapters done</p>
        <ol className="quest-map__list">
          {chapters.map((entry, index) => {
            const done = index < unlocked;
            const locked = index > unlocked;
            return (
              <li key={entry.id} data-linked={done}>
                <button type="button" className="quest-stop" aria-current={index === active ? "step" : undefined}
                  disabled={locked} onClick={() => show(index)}>
                  <span className="quest-stop__point" data-done={done} aria-hidden="true">
                    {done ? <Check size={16} strokeWidth={2.5} /> : locked ? <Lock size={14} /> : index + 1}
                  </span>
                  <span className="quest-stop__label">{entry.short}</span>
                  <span className="sr-only">{`. ${entry.title}${done ? ", done" : locked ? ", locked" : ""}`}</span>
                </button>
              </li>
            );
          })}
          <li>
            <button type="button" className="quest-stop" aria-current={chapter ? undefined : "step"} disabled={!finale} onClick={() => show(chapters.length)}>
              <span className="quest-stop__point" data-done={finale} aria-hidden="true">
                {finale ? <Flag size={15} /> : <Lock size={14} />}
              </span>
              <span className="quest-stop__label">Finale</span>
              <span className="sr-only">{finale ? ". Trial report" : ". Finale, locked"}</span>
            </button>
          </li>
        </ol>
      </nav>

      {chapter && task ? (
        <section className="quest-scene" key={chapter.id} aria-labelledby="quest-scene-title">
          <div className="quest-stage">
            <QuestScene id={chapter.id} />
            <span className="quest-stage__tag">Chapter {active + 1} of {chapters.length}</span>
          </div>
          <div className="quest-body">
            <h2 id="quest-scene-title" tabIndex={-1} ref={heading}>{chapter.title}</h2>
            <p className="quest-scene__text">{chapter.scene}</p>
            <fieldset className="quest-decisions">
              <legend>{chapter.question}</legend>
              {chapter.options.map((option, index) => (
                <label key={option.label} className="quest-decision">
                  <input type="radio" name="quest-decision" checked={choice === index} onChange={() => choose(index === 0 ? 0 : 1)} />
                  <span className="quest-decision__mark" aria-hidden="true" />
                  <span>{option.label}</span>
                </label>
              ))}
            </fieldset>
            {choice !== undefined && (
              <div className="quest-task">
                <p role="status" className="quest-task__result">{chapter.options[choice].note}</p>
                <div className="quest-task__lesson">
                  <BookOpen className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{task.title}</p>
                    <p className="text-sm text-muted-foreground">{lessonDone ? "Lesson done. Visit it again any time." : chapter.task}</p>
                  </div>
                  {lessonDone && <span className="quest-done"><Check aria-hidden="true" size={14} strokeWidth={2.5} /> Done</span>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {lessonDone && (
                    <Button onClick={() => show(active + 1)}>
                      {active + 1 === chapters.length ? "Read the finale" : "Next chapter"}<ArrowRight aria-hidden="true" />
                    </Button>
                  )}
                  <a href={`${task.url}?from=quest`} className={buttonVariants({ variant: lessonDone ? "ghost" : "default" })}>
                    {lessonDone ? "Revisit lesson" : "Open lesson"}
                    {!lessonDone && <ArrowRight aria-hidden="true" />}
                  </a>
                </div>
                {!lessonDone && <p className="text-sm text-muted-foreground">Answer its checks, then choose Return to Quest. The next chapter opens.</p>}
                {storageError && <p role="status" className="text-sm text-muted-foreground">This browser blocks saving, so your choices will be lost when you leave.</p>}
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="quest-scene" aria-labelledby="quest-scene-title">
          <div className="quest-stage">
            <QuestScene id="finale" />
            <span className="quest-stage__tag quest-stage__tag--reward animate-pop"><Check aria-hidden="true" size={14} strokeWidth={2.5} /> Quest complete</span>
          </div>
          <div className="quest-body">
            <h2 id="quest-scene-title" tabIndex={-1} ref={heading}>Ready for the trial</h2>
            <p className="quest-scene__text">The librarian agrees to try your plan with staff. It starts with a fresh batch of photos, and the old shelf stays open as a backup.</p>
            <ol className="quest-recap">
              {chapters.map((entry, index) => (
                <li key={entry.id}>
                  <span className="quest-recap__n" aria-hidden="true"><Check size={14} strokeWidth={2.5} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-muted-foreground">{entry.title}</p>
                    <p className="font-semibold">{entry.options[choices[entry.id] ?? 0].label}</p>
                  </div>
                  <a href={`${tasks[index]?.url}?from=quest`} className="quest-recap__link">Revisit<span className="sr-only"> {tasks[index]?.title}</span></a>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center gap-2">
              <a href="/practice/" className={buttonVariants()}>Keep practicing<ArrowRight aria-hidden="true" /></a>
              <Button variant="ghost" onClick={replay}><RotateCcw aria-hidden="true" />Try other choices</Button>
            </div>
            <p className="text-sm text-muted-foreground">Your choices shape the trial. Try a different plan and compare what staff would do.</p>
          </div>
        </section>
      )}
    </div>
  );
}
