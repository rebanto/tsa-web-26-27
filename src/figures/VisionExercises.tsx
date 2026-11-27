// cspell:ignore grayscale
import { useState, type CSSProperties } from "react";
import {
  DIGIT_AVERAGES, DIGIT_WIDTH, GRAY_IMAGE, PACKAGE_BOX, TEST_DIGITS, boxOverlap, meanBrightness,
  pixelColor, scoreDigit, setPixel, shiftDigit, type Box,
} from "./vision-models";

export function PixelsExercise() {
  const [pixels, setPixels] = useState<readonly number[]>(GRAY_IMAGE);
  const [selected, setSelected] = useState(4);
  const row = Math.floor(selected / 3) + 1;
  const column = selected % 3 + 1;
  return (
    <div className="short-demo">
      <div className="short-demo__pixels" role="group" aria-label="Made-up grayscale image">
        {pixels.map((value, index) => (
          <button key={index} type="button" aria-pressed={selected === index}
            aria-label={`Row ${Math.floor(index / 3) + 1}, column ${index % 3 + 1}, brightness ${value}`}
            style={{ backgroundColor: pixelColor(value), color: value < 118 ? "#fff" : "#000" }}
            onClick={() => setSelected(index)}
          >
            {value}
          </button>
        ))}
      </div>
      <label className="short-demo__control">
        Brightness at row {row}, column {column}
        <input type="range" min={0} max={255} value={pixels[selected]} aria-valuetext={`${pixels[selected]} of 255`}
          onChange={(event) => setPixels(setPixel(pixels, selected, Number(event.target.value)))} />
      </label>
      <p aria-live="polite">Average brightness <strong>{meanBrightness(pixels).toFixed(1)}</strong> of 255.</p>
      <button className="button" type="button" disabled={pixels === GRAY_IMAGE}
        onClick={() => setPixels(GRAY_IMAGE)}>Reset pixels</button>
    </div>
  );
}

function DigitGrid({ pixels, label }: { pixels: readonly number[]; label: string }) {
  return (
    <div className="short-demo__digit">
      <div className="short-demo__digit-grid" role="img" aria-label={label}>
        {pixels.map((value, index) => <span key={index} style={{ backgroundColor: pixelColor(Math.round(255 * value)) }} />)}
      </div>
      <span aria-hidden="true">{label}</span>
    </div>
  );
}

export function DigitsExercise() {
  const [selected, setSelected] = useState(0);
  const [shift, setShift] = useState(0);
  const sample = TEST_DIGITS[selected]!;
  const pixels = shiftDigit(sample.pixels, shift);
  const { distances, label } = scoreDigit(pixels);
  return (
    <div className="short-demo">
      <div className="short-demo__actions">
        <label className="short-demo__control">
          Test digit
          <select value={selected} onChange={(event) => { setSelected(Number(event.target.value)); setShift(0); }}>
            {TEST_DIGITS.map((digit, index) => <option key={digit.label} value={index}>{digit.label}</option>)}
          </select>
        </label>
        <label className="short-demo__control">
          Position
          <select value={shift} onChange={(event) => setShift(Number(event.target.value))}>
            <option value={0}>Centered</option>
            <option value={1}>1 pixel right</option>
            <option value={2}>2 pixels right</option>
          </select>
        </label>
      </div>
      <div className="short-demo__digits" style={{ "--digit-width": DIGIT_WIDTH } as CSSProperties}>
        <DigitGrid pixels={pixels} label={`Test digit ${sample.label}`} />
        {DIGIT_AVERAGES.map((digit) => <DigitGrid key={digit.label} pixels={digit.pixels} label={`Average ${digit.label}`} />)}
      </div>
      <div className="short-demo__readout" aria-live="polite">
        <p>{distances.map((result) => `Distance to ${result.label} = ${result.distance}`).join(" · ")}</p>
        <p>Prediction <strong>{label ?? "Tie"}</strong>. Actual label <strong>{sample.label}</strong>.</p>
      </div>
    </div>
  );
}

const SCENE_WIDTH = 10;
const boxStyle = (box: Box) => ({
  left: `${100 * box.x / SCENE_WIDTH}%`,
  top: `${100 * box.y / SCENE_WIDTH}%`,
  width: `${100 * box.width / SCENE_WIDTH}%`,
  height: `${100 * box.height / SCENE_WIDTH}%`,
});

export function DetectionExercise() {
  const [x, setX] = useState(3);
  const prediction = { ...PACKAGE_BOX, x };
  const { shared, combined, iou } = boxOverlap(PACKAGE_BOX, prediction);
  return (
    <div className="short-demo">
      <div className="short-demo__scene" aria-hidden="true">
        <div className="short-demo__actual" style={boxStyle(PACKAGE_BOX)} />
        <div className="short-demo__guess" style={boxStyle(prediction)} />
      </div>
      <p>Package box (solid) starts 2 squares from the left. Your package box (dashed) starts {x} squares from the left.</p>
      <label className="short-demo__control">
        Move your box left or right
        <input type="range" min={0} max={SCENE_WIDTH - PACKAGE_BOX.width} value={x}
          onChange={(event) => setX(Number(event.target.value))} aria-valuetext={`${x} squares from the left`} />
      </label>
      <p aria-live="polite">Overlap <strong>{shared}/{combined} = {(100 * iou).toFixed(0)}%</strong>. {iou >= 0.5 ? "Location passes" : "Location misses"} the 50% cutoff.</p>
    </div>
  );
}
