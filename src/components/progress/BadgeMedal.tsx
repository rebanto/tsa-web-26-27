/**
 * A badge's medal: its own icon on a round plate in its part's color
 * (course-wide badges use the reward gold). Locked medals are grey with a
 * small lock, so you can still see what you're working toward.
 */
import {
  BadgeCheck, Cog, Flame, GraduationCap, Hammer, Hash, Hourglass, Landmark, Lightbulb, Lock, Puzzle, ScanSearch, Scale, Search, Wrench,
  type LucideIcon,
} from "lucide-react";
import type { BadgeId, BadgeSpec } from "../../core/badges";
import { cn } from "@/lib/utils";

const ICON: Record<BadgeId, LucideIcon> = {
  "time-traveler": Hourglass,
  "model-breaker": Hammer,
  "token-counter": Hash,
  "matchmaker": Puzzle,
  "citation-sleuth": Search,
  "model-detective": ScanSearch,
  "open-mind": Lightbulb,
  "policy-architect": Landmark,
  "hot-streak": Flame,
  "fundamentals-complete": Cog,
  "tools-complete": Wrench,
  "ethics-complete": Scale,
  "course-complete": GraduationCap,
};

export function BadgeMedal({ badge, earned, size = "md", className }: { badge: Pick<BadgeSpec, "id" | "part">; earned: boolean; size?: "sm" | "md" | "lg"; className?: string }) {
  const Icon = ICON[badge.id] ?? BadgeCheck;
  const box = { sm: "size-9", md: "size-12", lg: "size-16" }[size];
  const glyph = { sm: "size-4", md: "size-6", lg: "size-8" }[size];
  const course = badge.part === "any";
  return (
    <span
      data-section={course ? undefined : badge.part}
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full",
        box,
        earned
          ? course
            ? "bg-reward-wash text-reward-ink shadow-[inset_0_0_0_2px_var(--reward)]"
            : "bg-section-wash text-section-ink shadow-[inset_0_0_0_2px_var(--section)]"
          : "bg-muted text-muted-foreground/70",
        className,
      )}
      aria-hidden="true"
    >
      <Icon className={glyph} strokeWidth={1.75} />
      {!earned && (
        <span className="absolute -right-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full bg-card shadow-card">
          <Lock className="size-3" />
        </span>
      )}
    </span>
  );
}
