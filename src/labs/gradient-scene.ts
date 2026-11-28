import type { DescentPoint, Landscape, Pair } from "./gradient-math";

const resolution = 24;
export const defaultAngle = -Math.PI / 6;

export function landscapeScene(surface: Landscape, angle: number) {
  const [aBounds, bBounds] = surface.bounds;
  const sample = (bounds: Pair, fraction: number) => bounds[0] + fraction * (bounds[1] - bounds[0]);
  const grid = Array.from({ length: resolution + 1 }, (_, i) => Array.from({ length: resolution + 1 }, (_, j) => {
    const a = sample(aBounds, i / resolution);
    const b = sample(bBounds, j / resolution);
    return { a, b, loss: surface.loss(a, b) };
  }));
  const max = Math.max(...grid.flat().map(({ loss }) => loss));
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const normalize = (value: number, bounds: Pair) => 2 * (value - bounds[0]) / (bounds[1] - bounds[0]) - 1;

  function project(a: number, b: number, loss: number) {
    const x = normalize(a, aBounds);
    const y = normalize(b, bBounds);
    const depth = x * sin + y * cos;
    return { x: 300 + 174 * (x * cos - y * sin), y: 230 + 60 * depth - 128 * loss / max, depth };
  }

  const xy = ({ x, y }: { x: number; y: number }) => `${x.toFixed(1)},${y.toFixed(1)}`;
  const cells = grid.slice(0, -1).flatMap((row, i) => row.slice(0, -1).map((point, j) => {
    const next = grid[i + 1]!;
    const corners = [point, next[j]!, next[j + 1]!, row[j + 1]!];
    const screen = corners.map(({ a, b, loss }) => project(a, b, loss));
    const depth = screen.reduce((sum, p) => sum + p.depth, 0);
    const height = corners.reduce((sum, p) => sum + p.loss, 0) / (4 * max);
    return { points: screen.map(xy).join(" "), depth, opacity: 0.07 + height * 0.62 };
  })).sort((left, right) => left.depth - right.depth);

  const floorCorners: Pair[] = [[aBounds[0], bBounds[0]], [aBounds[1], bBounds[0]], [aBounds[1], bBounds[1]], [aBounds[0], bBounds[1]]];
  const floor = floorCorners.map(([a, b]) => xy(project(a, b, 0))).join(" ");
  const aLabel = project(sample(aBounds, 0.65), bBounds[1], 0);
  const bLabel = project(aBounds[1], sample(bBounds, 0.55), 0);

  return {
    mesh: [
      `<polygon class="landscape-floor" points="${floor}"/>`,
      ...cells.map(({ points, opacity }) => `<polygon class="landscape-cell" points="${points}" fill-opacity="${opacity.toFixed(3)}"/>`),
      `<text class="landscape-axis" text-anchor="end" x="${aLabel.x - 10}" y="${aLabel.y + 22}">${surface.axes[0]}</text>`,
      `<text class="landscape-axis" x="${bLabel.x + 10}" y="${bLabel.y + 22}">${surface.axes[1]}</text>`,
    ].join(""),
    trail(points: readonly DescentPoint[]) {
      const path = points.map(({ position: [a, b], loss }) => project(a, b, loss));
      const start = path[0]!;
      const end = path.at(-1)!;
      return [
        `<polyline class="landscape-trail" points="${path.map(xy).join(" ")}"/>`,
        `<circle class="landscape-start" cx="${start.x}" cy="${start.y}" r="4"/>`,
        `<circle class="landscape-ball" cx="${end.x}" cy="${end.y - 6}" r="7"/>`,
        `<circle class="landscape-glint" cx="${end.x - 2}" cy="${end.y - 9}" r="2"/>`,
      ].join("");
    },
  };
}
