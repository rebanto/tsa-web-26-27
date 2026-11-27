import { describe, expect, it } from "vitest";
import {
  INITIAL_WEIGHTS, SAMPLE_LABELS, matchingCards, mean, perceptronOutput, perceptronScore, tallyLabels, teachPerceptron,
} from "../src/figures/foundations-models";
import {
  GRAY_IMAGE, PACKAGE_BOX, TEST_DIGITS, averageImage, boxOverlap, meanBrightness, pixelColor, scoreDigit, setPixel,
  shiftDigit, squaredDistance,
} from "../src/figures/vision-models";

describe("AI Foundations lesson figures", () => {
  it("updates active connections and bias on an error, changing an untrained example too", () => {
    expect(perceptronScore(INITIAL_WEIGHTS, [1, 0])).toBe(-1);
    const updated = teachPerceptron(INITIAL_WEIGHTS, [1, 0], 1);
    expect(updated).toEqual([0, 1, 1]);
    expect(perceptronOutput(updated, [1, 0])).toBe(1);
    expect(perceptronOutput(INITIAL_WEIGHTS, [0, 0])).toBe(0);
    expect(perceptronOutput(updated, [0, 0])).toBe(1);
    expect(teachPerceptron(updated, [1, 0], 1)).toEqual(updated);
  });

  it("changes the blue prediction after one flipped label and resolves ties as Keep", () => {
    const changed = SAMPLE_LABELS.map((row, index) => index === 0 ? { ...row, label: 0 as const } : row);
    expect(tallyLabels(SAMPLE_LABELS, "Blue")).toEqual({ yes: 2, total: 3, predictsYes: true });
    expect(tallyLabels(changed, "Blue")).toEqual({ yes: 1, total: 3, predictsYes: false });
    expect(tallyLabels(changed, "Orange")).toEqual(tallyLabels(SAMPLE_LABELS, "Orange"));
    expect(tallyLabels([{ color: "Orange", label: 0 }, { color: "Orange", label: 1 }], "Orange").predictsYes).toBe(false);
  });

  it("changes both the number of possible cards and the chance when given a clue", () => {
    expect(matchingCards("All")).toMatchObject({ total: 8, musicShare: 1 / 4 });
    expect(matchingCards("Guitar")).toMatchObject({ total: 2, musicShare: 1 / 2 });
    expect(matchingCards("Drum")).toMatchObject({ total: 6, musicShare: 1 / 6 });
  });

  it("computes the bus model from every supplied wait", () => {
    expect(mean([4, 8])).toBe(6);
    expect(mean([4, 8, 12])).toBe(8);
  });
});

describe("Computer Vision lesson figures", () => {
  it("edits one grayscale value and preserves the average when two values swap", () => {
    const changed = setPixel(GRAY_IMAGE, 4, 0);
    expect(changed).toEqual([0, 255, 0, 255, 0, 255, 0, 64, 0]);
    expect(GRAY_IMAGE[4]).toBe(255);
    expect(meanBrightness(changed)).toBeCloseTo(meanBrightness(GRAY_IMAGE) - 255 / 9);
    expect(meanBrightness(setPixel(changed, 0, 255))).toBe(meanBrightness(GRAY_IMAGE));
    expect(pixelColor(64)).toBe("rgb(64 64 64)");
  });

  it("averages and compares matching pixels, allowing a shift to change a prediction", () => {
    expect(averageImage([[1, 0], [0, 0]])).toEqual([0.5, 0]);
    expect(squaredDistance([0.5, 1], [1, 0])).toBe(1.25);
    expect(TEST_DIGITS.map(({ pixels }) => scoreDigit(pixels).label)).toEqual(["1", "7"]);
    expect(scoreDigit(shiftDigit(TEST_DIGITS[0].pixels, 1))).toEqual({
      label: "7",
      distances: [{ label: "1", distance: 10.75 }, { label: "7", distance: 7.5 }],
    });
    const edgePixel = Array<number>(64).fill(0);
    edgePixel[7] = 1;
    expect(shiftDigit(edgePixel, 1)).toEqual(Array<number>(64).fill(0));
  });

  it("counts overlapping and covered area for perfect, partial and touching boxes", () => {
    const partial = { ...PACKAGE_BOX, x: 3 };
    expect(boxOverlap(PACKAGE_BOX, PACKAGE_BOX)).toEqual({ shared: 16, combined: 16, iou: 1 });
    expect(boxOverlap(PACKAGE_BOX, partial)).toEqual({ shared: 12, combined: 20, iou: 0.6 });
    expect(boxOverlap(partial, PACKAGE_BOX)).toEqual(boxOverlap(PACKAGE_BOX, partial));
    expect(boxOverlap(PACKAGE_BOX, { ...PACKAGE_BOX, x: 6 })).toEqual({ shared: 0, combined: 32, iou: 0 });
  });
});
