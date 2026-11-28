/** shadcn/ui Badge. Status words and counts, never a sentence. In .astro use `badgeVariants()`. */
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5 [&_svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "bg-primary-wash text-primary",
        secondary: "bg-secondary text-muted-foreground",
        outline: "border border-border text-muted-foreground",
        /** Earned progress only: done, XP, badges. */
        reward: "bg-reward-wash text-reward-ink",
        /** The part this badge sits in (inherits [data-section]). */
        section: "bg-section-wash text-section-ink",
      },
    },
    defaultVariants: { variant: "secondary" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}
