export function RatingChip({ rating }: { rating: number }) {
  return (
    <div className="pz-rating">
      <span>Puzzle rating</span>
      <strong>{rating.toLocaleString("en-US")}</strong>
    </div>
  );
}
