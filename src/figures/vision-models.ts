export const GRAY_IMAGE = [0, 255, 0, 255, 255, 255, 0, 64, 0] as const;

export function pixelColor(value: number): string {
  return `rgb(${value} ${value} ${value})`;
}

export function setPixel(pixels: readonly number[], index: number, value: number): number[] {
  return pixels.map((pixel, i) => i === index ? value : pixel);
}

export function meanBrightness(pixels: readonly number[]): number {
  return pixels.reduce((sum, pixel) => sum + pixel, 0) / pixels.length;
}

export const DIGIT_WIDTH = 8;
const digitPixels = (rows: readonly string[]) => rows.join("").split("").map(Number);

const TRAINING_DIGITS = [
  {
    label: "1",
    images: [
      digitPixels(["00000000", "00010000", "00110000", "00010000", "00010000", "00010000", "00111000", "00000000"]),
      digitPixels(["00000000", "00010000", "00010000", "00010000", "00010000", "00010000", "00010000", "00000000"]),
    ],
  },
  {
    label: "7",
    images: [
      digitPixels(["00000000", "00111100", "00000100", "00001000", "00001000", "00010000", "00010000", "00000000"]),
      digitPixels(["00000000", "00111100", "00001000", "00001000", "00010000", "00010000", "00100000", "00000000"]),
    ],
  },
];

export function averageImage(images: readonly number[][]): number[] {
  return images[0]!.map((_, i) => images.reduce((sum, pixels) => sum + pixels[i]!, 0) / images.length);
}

export function squaredDistance(left: readonly number[], right: readonly number[]): number {
  return left.reduce((sum, pixel, i) => sum + (pixel - right[i]!) ** 2, 0);
}

export const DIGIT_AVERAGES = TRAINING_DIGITS.map(({ label, images }) => ({ label, pixels: averageImage(images) }));

export const TEST_DIGITS = [
  { label: "1", pixels: digitPixels(["00000000", "00110000", "00010000", "00010000", "00010000", "00010000", "00111000", "00000000"]) },
  { label: "7", pixels: digitPixels(["00000000", "00111100", "00000100", "00001000", "00010000", "00010000", "00100000", "00000000"]) },
] as const;

export function shiftDigit(pixels: readonly number[], shift: number): number[] {
  return pixels.map((_, i) => {
    const column = i % DIGIT_WIDTH;
    const source = column - shift;
    return source >= 0 && source < DIGIT_WIDTH ? pixels[i - shift]! : 0;
  });
}

export function scoreDigit(pixels: readonly number[]) {
  const distances = DIGIT_AVERAGES.map(({ label, pixels: average }) => ({
    label,
    distance: squaredDistance(pixels, average),
  }));
  const [one, seven] = distances;
  const label = one!.distance === seven!.distance ? null : one!.distance < seven!.distance ? one!.label : seven!.label;
  return { distances, label };
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const PACKAGE_BOX: Box = { x: 2, y: 3, width: 4, height: 4 };

export function boxOverlap(a: Box, b: Box) {
  const width = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const height = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  const shared = width * height;
  const combined = a.width * a.height + b.width * b.height - shared;
  return { shared, combined, iou: combined ? shared / combined : 0 };
}
