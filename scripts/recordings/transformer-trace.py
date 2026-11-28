"""Record one pinned, offline forward pass for the Transformer Explorer."""

import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"

ROOT = Path(__file__).resolve().parents[2]
MODEL = "gpt2"
REVISION = "607a30d783dfa663caf39e06633721c8d4cfcd7e"
PROMPT = "The keys to the cabinet"
HEADS = ((0, 0), (0, 6), (5, 4), (11, 3))
CAPTURE = ROOT / "content/recorded/transformer-traces/gpt2-cabinet.json"
VOCABULARY = ROOT / "public/labs/data/gpt2-cabinet.bin"
RECEIPT = ROOT / ".recordings/receipts/gpt2-cabinet.json"


def capture():
    from local_model import load_model, torch, transformers

    torch.set_num_threads(2)
    torch.use_deterministic_algorithms(True)
    tokenizer, model = load_model(MODEL, REVISION, "float32", attention_backend="eager")
    ids = tokenizer(PROMPT, return_tensors="pt").input_ids
    tokens = ids[0].tolist()
    mlp = []
    hook = model.transformer.h[0].mlp.register_forward_hook(
        lambda _module, _inputs, output: mlp.append(output[0, :, :8].tolist())
    )
    try:
        with torch.inference_mode():
            embeddings = model.transformer.wte(ids)[0, :, :8].tolist()
            result = model(ids, output_attentions=True, use_cache=False)
    finally:
        hook.remove()
    logits = result.logits[0, -1].contiguous()
    probabilities = logits.double().softmax(dim=0)
    candidate_ids = logits.topk(6).indices.tolist()
    vocabulary = [tokenizer.decode([i], clean_up_tokenization_spaces=False) for i in range(logits.numel())]
    payload = logits.numpy().astype("<f4", copy=False).tobytes() + json.dumps(
        vocabulary, ensure_ascii=False, separators=(",", ":")
    ).encode("utf-8")
    now = datetime.now(timezone.utc)
    record = {
        "id": "gpt2-cabinet",
        "model": "GPT-2 Small",
        "date": now.date().isoformat(),
        "prompt": PROMPT,
        "output": vocabulary[candidate_ids[0]],
        "edits": [],
        "trace": {
            "vocabularySize": logits.numel(),
            "layers": len(result.attentions),
            "vectorWidth": model.config.n_embd,
            "tokens": [{"id": i, "text": vocabulary[i]} for i in tokens],
            "embeddings": embeddings,
            "mlp": mlp[0],
            "attention": [
                {"layer": layer + 1, "head": head + 1, "weights": result.attentions[layer][0, head].tolist()}
                for layer, head in HEADS
            ],
            "candidates": [
                {"id": i, "text": vocabulary[i], "logit": logits[i].item(), "probability": probabilities[i].item()}
                for i in candidate_ids
            ],
        },
        "capture": {
            "revision": REVISION,
            "capturedAt": now.isoformat(),
            "runtime": f"transformers {transformers.__version__}, torch {torch.__version__}, CPU float32",
            "sha256": hashlib.sha256(payload).hexdigest(),
        },
    }
    return record, payload


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--execute", action="store_true")
    if not parser.parse_args().execute:
        print(f"Dry run: one offline {MODEL} forward pass at {REVISION} for {PROMPT!r}.")
        return
    for path in (CAPTURE, VOCABULARY, RECEIPT):
        if path.exists():
            raise SystemExit(f"Review the existing artifact before recording again: {path}")
        path.parent.mkdir(parents=True, exist_ok=True)
    with RECEIPT.open("x", encoding="utf-8") as receipt:
        json.dump({"status": "pending", "model": MODEL, "revision": REVISION, "prompt": PROMPT}, receipt)
    record, payload = capture()
    with VOCABULARY.open("xb") as destination:
        destination.write(payload)
    with CAPTURE.open("x", encoding="utf-8") as destination:
        json.dump(record, destination, ensure_ascii=False, indent=2)
        destination.write("\n")
    RECEIPT.write_text(json.dumps({"status": "complete", **record["capture"]}), encoding="utf-8")
    print(f"Recorded {CAPTURE.name} and {len(payload):,} vocabulary bytes.")


if __name__ == "__main__":
    main()
