export function RatingChip({ rating }: { rating: number }) {
  return (
    <div data-ui className="flex flex-col gap-0.5">
      <span className="text-sm text-muted-foreground">Puzzle rating</span>
      <strong className="text-3xl font-bold tracking-[-0.02em] tabular-nums text-foreground">{rating.toLocaleString("en-US")}</strong>
    </div>
  );
}
