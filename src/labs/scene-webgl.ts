// cspell:ignore WebGL viewports webglcontextlost
import {
  Color, DirectionalLight, Group, HemisphereLight, PerspectiveCamera, Scene, Spherical,
  Vector3, WebGLRenderer, type BufferGeometry, type Material, type Object3D,
} from "three";
import { CSS2DObject, CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function labPalette(host: HTMLElement) {
  const css = getComputedStyle(host);
  return {
    accent: new Color(css.getPropertyValue("--primary").trim()),
    paper: new Color(css.getPropertyValue("--background").trim()),
    ink: new Color(css.getPropertyValue("--foreground").trim()),
    line: new Color(css.getPropertyValue("--input").trim()),
  };
}

export function sceneLabel(parent: Object3D, text: string, x: number, y: number, z: number) {
  const element = document.createElement("span");
  element.className = "lab-scene-label";
  element.textContent = text;
  const label = new CSS2DObject(element);
  label.position.set(x, y, z);
  parent.add(label);
  return label;
}

export function disposeGeometry(root: Object3D) {
  const materials = new Set<Material>();
  const geometries = new Set<BufferGeometry>();
  root.traverse((object) => {
    const { geometry, material } = object as Object3D & { geometry?: BufferGeometry; material?: Material | Material[] };
    if (geometry) geometries.add(geometry);
    if (material) for (const entry of Array.isArray(material) ? material : [material]) materials.add(entry);
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}

interface ViewOptions {
  from: Vector3;
  target: Vector3;
  /** Diameter used to fit the object in narrow viewports. */
  width: number;
  lost: () => void;
  animate?: (time: number) => boolean;
  theme?: () => void;
}

export function sceneWebGL(host: HTMLElement, options: ViewOptions) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) throw new Error("WebGL unavailable");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const labels = new CSS2DRenderer();
  labels.domElement.className = "lab-scene-labels";
  host.append(canvas, labels.domElement);
  const scene = new Scene();
  const content = new Group();
  scene.add(content, new HemisphereLight(0xffffff, 0x8f97b0, 1.65));
  const key = new DirectionalLight(0xffffff, 2.8);
  key.position.set(-3, 6, 5);
  const fill = new DirectionalLight(0xdce5ff, 1.7);
  fill.position.set(1, 2, -4);
  scene.add(key, fill);

  const camera = new PerspectiveCamera(36, 1, 0.1, 150);
  camera.position.copy(options.from);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(options.target);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.dampingFactor = 0.15;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.8;
  controls.maxPolarAngle = Math.PI * 0.53;
  controls.minDistance = 3;
  controls.maxDistance = 25;
  const media = matchMedia("(prefers-color-scheme: dark)");
  const toolbar = host.closest("figure")!.querySelector<HTMLElement>("[data-camera]")!;
  let frame = 0;
  let disposed = false;
  let fitDistance = 0;

  function invalidate() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }

  function draw(time: number) {
    frame = 0;
    if (disposed) return;
    const moving = controls.update();
    const animating = options.animate?.(time);
    renderer.render(scene, camera);
    labels.render(scene, camera);
    if (moving || animating) invalidate();
  }

  function resetCamera() {
    camera.position.copy(options.from).sub(options.target).setLength(fitDistance).add(options.target);
    controls.target.copy(options.target);
    controls.update();
    invalidate();
  }

  function resize() {
    // Measure the frame, which has the same dimensions while the canvas is hidden.
    const { clientWidth: width, clientHeight: height } = host.parentElement!;
    if (!width || !height) return;
    camera.aspect = width / height;
    const vertical = Math.tan(camera.fov * Math.PI / 360);
    fitDistance = Math.max(options.from.distanceTo(options.target), options.width / (2 * vertical * camera.aspect));
    if (camera.position.distanceTo(controls.target) < fitDistance) resetCamera();
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    labels.setSize(width, height);
    invalidate();
  }

  function adjust(event: MouseEvent) {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-camera-action]");
    if (!target) return;
    const action = target.dataset.cameraAction;
    if (action === "reset") {
      resetCamera();
      return;
    }
    const offset = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    if (action === "left" || action === "right") offset.theta += (action === "left" ? -1 : 1) * Math.PI / 8;
    else offset.radius *= action === "in" ? 1 / 1.22 : 1.22;
    camera.position.setFromSpherical(offset).add(controls.target);
    controls.update();
    invalidate();
  }

  function onTheme() {
    options.theme?.();
    invalidate();
  }

  function onLost(event: Event) {
    event.preventDefault();
    options.lost();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host.parentElement!);
  controls.addEventListener("change", invalidate);
  media.addEventListener("change", onTheme);
  toolbar.addEventListener("click", adjust);
  canvas.addEventListener("webglcontextlost", onLost);
  resize();
  resetCamera();

  return {
    content, invalidate,
    render() {
      // Install the canvas only after successfully rendering the first frame.
      renderer.render(scene, camera);
      labels.render(scene, camera);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      toolbar.removeEventListener("click", adjust);
      canvas.removeEventListener("webglcontextlost", onLost);
      media.removeEventListener("change", onTheme);
      controls.dispose();
      disposeGeometry(content);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      labels.domElement.remove();
    },
  };
}
