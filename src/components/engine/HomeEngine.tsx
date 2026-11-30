/**
 * Home's look at your path: who it's built for, the next few stops with the
 * reason for each, and what the engine changed lately. The same engine as
 * the My path strip, so answering anywhere changes it here.
 */
import { ArrowRight } from "lucide-react";
import { useEngine } from "../../core/engine/client";
import { PATHWAY_INFO } from "../../core/engine/catalog";
import { stopTitle } from "../../core/engine/stop-title";
import { buttonVariants } from "../ui/button";
import { ChangeFeed } from "./EngineParts";
import { cn } from "@/lib/utils";

const KIND_LABEL = { lesson: "Lesson", practice: "Practice", repair: "Repair", review: "Review" } as const;

export function HomeEngine() {
  const engine = useEngine();
  if (!engine) return <div className="min-h-[22rem]" aria-hidden="true" />;
  const upcoming = engine.final.stops.filter((s) => s.state === "next" || s.state === "ahead").slice(0, 3);
  const profile = engine.tracer.currentProfile();
  return (
    <div className="grid gap-8 rounded-2xl border border-border border-t-[3px] border-t-primary bg-card p-5 shadow-card sm:p-7 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-12" data-ui>
      <section aria-labelledby="home-path-title" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h3 id="home-path-title" className="font-display text-xl font-bold">{profile ? "Your path, built for you" : "Your path starts here"}</h3>
          <p className="text-sm text-muted-foreground">
            {profile
              ? `Grade ${profile.grade} · ${PATHWAY_INFO[profile.pathway].label} · changes with every answer`
              : "This is the plain course order. Answer a few questions and it becomes yours."}
          </p>
        </div>
        <ol className="flex flex-col gap-2.5">
          {upcoming.map((stop, i) => (
            <li key={stop.key}>
              <a className="path-stop" href={stop.href} data-kind={stop.kind} aria-current={i === 0 ? "step" : undefined}>
                <span className="path-stop__n" aria-hidden="true">{i + 1}</span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="path-stop__kind">{KIND_LABEL[stop.kind]}</span>
                  <span className="font-semibold leading-snug">{stopTitle(stop, engine.catalog)}</span>
                  <span className="text-sm text-muted-foreground">{stop.reason.text}</span>
                </span>
                <ArrowRight className="path-stop__go size-5 shrink-0" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
        <a className={cn(buttonVariants(), "group self-start")} href={profile ? "/path/" : "/start/"}>
          {profile ? "Open my path" : "Build my path"}
          <ArrowRight className="transition-transform duration-[120ms] ease-out group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      </section>
      <section aria-labelledby="home-changes-title" className="flex flex-col gap-4">
        <h3 id="home-changes-title" className="font-semibold">What it changed, and why</h3>
        <ChangeFeed engine={engine} limit={3} />
      </section>
    </div>
  );
}
