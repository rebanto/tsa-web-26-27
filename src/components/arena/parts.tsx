/**
 * Shared pieces of the Arena islands: the recorded-reply label, the two player marks
 * (a filled circle and an outlined square, so they never rely on color), and the
 * sources link.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { RecLabel } from "../../core/arena/shared";
import type { Section } from "../../core/contracts/vocab";
import { aiOutline } from "../puzzles/fields";

/** "Recorded from <model> on <date>": every model reply carries it. The page lists the full ProvenanceCards under #recordings. */
export function RecordedTag({ rec, className }: { rec: RecLabel; className?: string }) {
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>
      Recorded from <span className="font-mono">{rec.model}</span> on <time dateTime={rec.date}>{rec.date}</time>
      {" · "}
      <a className="font-semibold text-primary no-underline underline-offset-4 hover:underline" href={`#rec-${rec.id}`}>Details</a>
    </p>
  );
}

/** Recorded model text, outlined when the footer's "Outline AI-written examples" switch is on (only once it's no secret). */
export function ModelText({ children, reveal = true, className }: { children: ReactNode; reveal?: boolean; className?: string }) {
  return (
    <div
      className={cn("whitespace-pre-wrap font-mono text-[0.9375rem] leading-relaxed text-foreground", reveal && aiOutline, className)}
      data-ai-example={reveal ? "" : undefined}
    >
      {children}
    </div>
  );
}

export const PLAYER_SHAPE = ["rounded-full", "rounded-[0.35rem]"] as const;

/** Player 1 is a filled blue circle, player 2 an outlined square, each with its letter. */
export function PlayerMark({ who, size = "md", className }: { who: 0 | 1; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = size === "sm" ? "size-5 text-[0.6875rem]" : size === "lg" ? "size-12 text-xl" : "size-8 text-sm";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-bold",
        box,
        PLAYER_SHAPE[who],
        who === 0 ? "bg-primary text-primary-foreground" : "border-2 border-foreground bg-card text-foreground",
        className,
      )}
    >
      {who === 0 ? "A" : "B"}
    </span>
  );
}

export function SourceLink({ id, children = "Source" }: { id: string; children?: ReactNode }) {
  return <a className="font-semibold text-primary no-underline underline-offset-4 hover:underline" href={`/references/#${id}`}>{children}</a>;
}

/** A small uppercase-free kicker chip with an icon: the round or card kind. */
export function KindChip({ icon, children, section }: { icon: ReactNode; children: ReactNode; section?: Section }) {
  return (
    <span data-section={section} className="inline-flex w-fit items-center gap-1.5 rounded-full bg-section-wash px-3 py-1 text-sm font-semibold text-section-ink [&_svg]:size-4">
      {icon}
      {children}
    </span>
  );
}
