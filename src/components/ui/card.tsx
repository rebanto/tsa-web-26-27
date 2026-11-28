/**
 * shadcn/ui Card. One level only: never a card inside a card.
 * In .astro use the `cardClass` strings.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export const cardClass = {
  root: "flex flex-col gap-4 rounded-xl bg-card p-5 text-card-foreground shadow-card sm:p-6",
  /** A whole card that is one link (stretch the link with `after:absolute after:inset-0`). */
  link: "group relative flex flex-col gap-3 rounded-xl bg-card p-5 text-card-foreground shadow-card transition-[box-shadow,translate] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-card-hover has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring sm:p-6",
  /** The stretched link inside a link card. */
  stretched: "text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']",
  title: "font-display text-lg font-bold leading-snug tracking-[-0.015em] text-foreground",
  description: "text-sm leading-relaxed text-muted-foreground",
};

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card" className={cn(cardClass.root, className)} {...props} />;
}
export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-header" className={cn("flex flex-col gap-1", className)} {...props} />;
}
export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 data-slot="card-title" className={cn(cardClass.title, className)} {...props}>{children}</h3>;
}
export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p data-slot="card-description" className={cn(cardClass.description, className)} {...props} />;
}
export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-content" className={cn("flex flex-col gap-3", className)} {...props} />;
}
export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-footer" className={cn("mt-auto flex items-center gap-3", className)} {...props} />;
}
