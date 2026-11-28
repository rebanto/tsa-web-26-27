// cspell:ignore metalness
import {
  BufferGeometry, CurvePath, DoubleSide, Float32BufferAttribute, Group, LineBasicMaterial, LineCurve3, LineSegments, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TubeGeometry, Vector3,
} from "three";
import type { DescentPoint, Landscape, Pair } from "./gradient-math";
import { disposeGeometry, labPalette, sceneLabel, sceneWebGL } from "./scene-webgl";

const size = 5.6;
const subdivisions = 48;
const ballRadius = 0.16;
/** The path sits just above the surface so it never sinks into a steep slope. */
const lift = 0.035;

export function gradientWebGL(host: HTMLElement, lost: () => void) {
  let surface: Landscape | undefined;
  let location: (position: Pair) => Vector3;
  let height: (loss: number) => number;
  let currentStep: DescentPoint | undefined;
  let rollStarted = -Infinity;
  let palette = labPalette(host);
  // Ball and path take the text color, tinted: dark on the light surface, bright on the dark one.
  const marker = () => palette.ink.clone().lerp(palette.accent, 0.3);
  const from = new Vector3();
  const to = new Vector3();
  const axis = new Vector3();
  const upright = new Vector3(0, 1, 0);
  const terrain = new Group();
  const terrainMaterial = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.58, metalness: 0.13 });
  const ballMaterial = new MeshStandardMaterial({ color: marker(), roughness: 0.3, metalness: 0.2 });
  const ball = new Mesh(new SphereGeometry(ballRadius, 24, 16), ballMaterial);
  const highlight = new Mesh(new SphereGeometry(0.05, 12, 8), new MeshBasicMaterial({ color: palette.paper }));
  highlight.position.set(0, 0.125, 0.065);
  ball.add(highlight);
  const pathMaterial = new MeshStandardMaterial({ color: marker(), roughness: 0.5 });
  const trail = new Mesh(new BufferGeometry(), pathMaterial);
  const start = new Mesh(new SphereGeometry(0.07, 16, 12), pathMaterial);

  function animate(now: number) {
    const fraction = Math.max(0, Math.min(1, (now - rollStarted) / 90));
    if (!currentStep) return false;
    const previous = ball.position.clone();
    ball.position.lerpVectors(from, to, fraction);
    if (fraction < 1) ball.position.y = height(surface!.loss(
      surface!.bounds[0][0] + (ball.position.x / size + 0.5) * (surface!.bounds[0][1] - surface!.bounds[0][0]),
      surface!.bounds[1][0] + (ball.position.z / size + 0.5) * (surface!.bounds[1][1] - surface!.bounds[1][0]),
    )) + ballRadius;
    const distance = previous.distanceTo(ball.position);
    if (distance > 0.001) {
      axis.crossVectors(upright, previous.sub(ball.position));
      if (axis.lengthSq() > 0) ball.rotateOnWorldAxis(axis.normalize(), distance / ballRadius);
    }
    return fraction < 1;
  }

  const view = sceneWebGL(host, {
    from: new Vector3(4.9, 7.35, 6.5),
    target: new Vector3(0, 0.62, 0),
    width: 8.5,
    lost, animate,
    theme() {
      palette = labPalette(host);
      ballMaterial.color.copy(marker());
      highlight.material.color.copy(palette.paper);
      pathMaterial.color.copy(marker());
      if (surface) build(surface);
    },
  });
  view.content.add(terrain, trail, start, ball);

  function build(next: Landscape) {
    for (const child of [...terrain.children]) {
      if (child instanceof Mesh) child.geometry.dispose();
      else disposeGeometry(child);
      terrain.remove(child);
    }
    surface = next;
    const [[a0, a1], [b0, b1]] = next.bounds;
    const sample = (i: number, min: number, max: number) => min + i * (max - min) / subdivisions;
    const loss = Array.from({ length: subdivisions + 1 }, (_, row) => (
      Array.from({ length: subdivisions + 1 }, (_, col) => next.loss(sample(col, a0, a1), sample(row, b0, b1)))
    ));
    const maximum = Math.max(...loss.flat());
    height = (value) => 2.08 * value / maximum;
    location = ([a, b]) => new Vector3(size * ((a - a0) / (a1 - a0) - 0.5), height(next.loss(a, b)), size * ((b - b0) / (b1 - b0) - 0.5));
    const geometry = new PlaneGeometry(size, size, subdivisions, subdivisions);
    geometry.rotateX(-Math.PI / 2);
    const coords = geometry.getAttribute("position");
    const colors: number[] = [];
    const base = palette.paper.clone().lerp(palette.accent, 0.26);
    const peak = palette.accent.clone().lerp(palette.ink, 0.20);
    let i = 0;
    loss.forEach((row) => row.forEach((value) => {
      coords.setY(i++, height(value));
      const color = base.clone().lerp(peak, Math.sqrt(value / maximum));
      colors.push(color.r, color.g, color.b);
    }));
    geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    terrain.add(new Mesh(geometry, terrainMaterial));

    const lines: Vector3[] = [];
    for (let row = 0; row <= subdivisions; row += 1) {
      for (let col = 0; col < subdivisions; col += 1) {
        if (row % 4 !== 0) continue;
        const a = sample(row, a0, a1);
        const b = sample(row, b0, b1);
        lines.push(
          location([a, sample(col, b0, b1)]), location([a, sample(col + 1, b0, b1)]),
          location([sample(col, a0, a1), b]), location([sample(col + 1, a0, a1), b]),
        );
      }
    }
    lines.forEach((point) => { point.y += 0.006; });
    terrain.add(new LineSegments(new BufferGeometry().setFromPoints(lines),
      new LineBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.25 })));
    const floor: Vector3[] = [];
    for (let index = 0; index <= 6; index += 1) {
      const at = size * (index / 6 - 0.5);
      const edge = size / 2;
      floor.push(new Vector3(at, -0.12, -edge), new Vector3(at, -0.12, edge),
        new Vector3(-edge, -0.12, at), new Vector3(edge, -0.12, at));
    }
    terrain.add(new LineSegments(new BufferGeometry().setFromPoints(floor),
      new LineBasicMaterial({ color: palette.line, transparent: true, opacity: 0.26 })));
    sceneLabel(terrain, next.axes[0], 0.45, 0.02, size / 2 + 0.45);
    sceneLabel(terrain, next.axes[1], size / 2 + 0.43, 0.02, 0.45);
    view.invalidate();
  }

  function update(next: Landscape, points: readonly DescentPoint[]) {
    const surfaceChanged = surface !== next;
    if (surfaceChanged) build(next);
    const last = points.at(-1)!;
    if (last === currentStep && !surfaceChanged) return;
    currentStep = last;
    const at = location(last.position);
    to.copy(at).y += ballRadius;
    if (surfaceChanged || points.length === 1) {
      ball.position.copy(to);
      ball.rotation.set(0, 0, 0);
      rollStarted = -Infinity;
      from.copy(to);
    } else {
      from.copy(ball.position);
      rollStarted = performance.now();
    }
    const stops = points.map(({ position }) => {
      const point = location(position);
      point.y += lift;
      return point;
    });
    start.position.copy(stops[0]!);
    trail.geometry.dispose();
    if (stops.length > 1) {
      const route = new CurvePath<Vector3>();
      stops.slice(1).forEach((point, index) => route.add(new LineCurve3(stops[index]!, point)));
      trail.geometry = new TubeGeometry(route, stops.length * 3, 0.026, 8, false);
    } else {
      trail.geometry = new BufferGeometry();
    }
    view.invalidate();
  }

  return { update, render: view.render, dispose: view.dispose };
}
