import type { TransformerTrace } from "../core/contracts/transformer-trace";
import { decodeVocabulary, distribution, percentage, sampleToken, tokenLabel } from "./transformer-math";
import { attentionPath } from "./transformer-scene";

export function mount(root: HTMLElement) {
  const find = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const trace: TransformerTrace["trace"] = JSON.parse(find("[data-trace]").textContent!);
  const position = find<HTMLSelectElement>("[data-position]");
  const head = find<HTMLSelectElement>("[data-head]");
  const temperature = find<HTMLInputElement>("[data-temperature]");
  const draw = find<HTMLButtonElement>("[data-draw]");
  const drawStatus = find("[data-draw-status]");
  const stageButtons = root.querySelectorAll<HTMLButtonElement>("[data-stage]");
  let vocabulary: ReturnType<typeof decodeVocabulary> | undefined;
  let probabilities: Float64Array | undefined;
  let requested = false;

  function drawBar(row: HTMLElement, weight: number) {
    row.querySelector("[data-value]")!.textContent = percentage(weight);
    row.querySelector<HTMLElement>("[data-bar]")!.style.setProperty("--amount", `${100 * weight}%`);
  }

  function inspect() {
    const index = Number(position.value);
    const weights = trace.attention[Number(head.value)]!.weights[index]!;
    for (let token = 0; token < trace.tokens.length; token += 1) {
      const wire = find(`[data-wire="${token}"]`);
      const weight = weights[token] ?? 0;
      wire.setAttribute("d", attentionPath(token, index));
      wire.setAttribute("stroke-width", String(0.75 + 8 * weight));
      wire.setAttribute("opacity", String(weight > 0 ? 0.16 + 0.84 * Math.sqrt(weight) : 0));
      const row = find(`[data-weight="${token}"]`);
      row.hidden = token > index;
      drawBar(row, weight);
      find(`[data-node="${token}"]`).classList.toggle("trace-node-selected", token === index);
    }
    for (const stage of ["embeddings", "mlp"] as const) {
      const vector = trace[stage][index]!;
      root.querySelectorAll(`[data-panel="${stage}"] .trace-vector li`).forEach((item, entry) => {
        item.textContent = vector[entry]!.toFixed(3);
      });
    }
  }

  function updateTemperature() {
    if (!vocabulary) return;
    const value = temperature.valueAsNumber;
    const chances = distribution(vocabulary.logits, value);
    probabilities = chances;
    find("[data-temperature-value]").textContent = value.toFixed(2);
    let others = 1;
    for (const { id } of trace.candidates) {
      const chance = chances[id]!;
      drawBar(find(`[data-candidate="${id}"]`), chance);
      others -= chance;
    }
    drawBar(find('[data-candidate="-1"]'), Math.max(0, others));
    drawStatus.textContent = "Draw from the updated chances.";
  }

  async function loadVocabulary() {
    if (requested) return;
    requested = true;
    drawStatus.textContent = "Loading vocabulary…";
    try {
      const response = await fetch("/labs/data/gpt2-cabinet.bin");
      if (!response.ok) throw new Error("Vocabulary unavailable");
      vocabulary = decodeVocabulary(await response.arrayBuffer(), trace.vocabularySize);
      updateTemperature();
      temperature.disabled = draw.disabled = false;
    } catch {
      requested = false;
      drawStatus.textContent = "The vocabulary could not load. Reopen Chances to retry.";
    }
  }

  for (const button of stageButtons) {
    button.disabled = false;
    button.addEventListener("click", () => {
      const stage = button.dataset.stage;
      for (const other of stageButtons) {
        const current = other === button;
        other.setAttribute("aria-pressed", String(current));
        find(`[data-panel="${other.dataset.stage}"]`).hidden = !current;
        find(`[data-plate="${other.dataset.stage}"]`).classList.toggle("trace-selected", current);
      }
      find("[data-position-control]").hidden = stage !== "attention" && stage !== "embeddings" && stage !== "mlp";
      root.dataset.activeStage = stage;
      if (stage === "probabilities") void loadVocabulary();
    });
  }
  position.addEventListener("change", inspect);
  head.addEventListener("change", inspect);
  temperature.addEventListener("input", updateTemperature);
  draw.addEventListener("click", () => {
    if (!probabilities || !vocabulary) return;
    const id = sampleToken(probabilities, Math.random());
    drawStatus.textContent = `Drew ${tokenLabel(vocabulary.tokens[id]!)} (ID ${id}, ${percentage(probabilities[id]!)}).`;
  });
  find<HTMLFieldSetElement>("[data-controls]").disabled = false;
}
