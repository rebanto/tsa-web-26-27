"""Free, offline model capture for the recording pipeline (WP2.2).

Reads one request (JSON) on stdin and writes one raw response (JSON) on stdout.
Calibration uses --stream to send one JSON request per line and reuse the model.
Called by `npm run record -- --provider local ...`; not meant to be run by hand.

- Runs an open-weights model on this computer. No API, no account, no cost.
- Greedy decoding (always the most likely next token) on CPU, with deterministic
  algorithms enabled.
- The manifest picks the weights' number format: float32 (the default, used by
  the first 1.5B captures) or bfloat16 (half the memory; used for the 7B model,
  whose float32 weights would not fit in RAM).
- Probabilities are the model's own softmax over its whole vocabulary at each
  step, computed in float64 from the model's logits. The top-k list is reported
  as-is and never re-scaled to 100%.
- Token bytes are the tokenizer's exact byte-level pieces, so the pipeline can
  check that they reconstruct the displayed output.
"""

import hashlib
import json
import math
import sys
import time

from functools import lru_cache
from pathlib import Path

import torch
import transformers
from huggingface_hub import snapshot_download
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.models.gpt2.tokenization_gpt2 import bytes_to_unicode

BYTE_DECODER = {char: byte for byte, char in bytes_to_unicode().items()}
DTYPES = {"float32": torch.float32, "bfloat16": torch.bfloat16}


def token_bytes(tokenizer, token_id: int):
    """The exact bytes of a vocabulary entry, or None for a special token."""
    if token_id in tokenizer.all_special_ids:
        return None
    piece = tokenizer.convert_ids_to_tokens(token_id)
    try:
        return [BYTE_DECODER[char] for char in piece]
    except KeyError:
        return None


def candidate(tokenizer, token_id: int, logprob: float):
    raw = token_bytes(tokenizer, token_id)
    entry = {
        "token": tokenizer.decode([token_id]) if raw is None else bytes(raw).decode("utf-8", errors="replace"),
        "logprob": logprob,
    }
    if raw is not None:
        entry["bytes"] = raw
    return entry


@lru_cache(maxsize=1)
def load_model(model_id, revision, dtype):
    if dtype not in DTYPES:
        raise SystemExit(f"Unsupported dtype {dtype!r}; use one of {sorted(DTYPES)}.")
    # Resolve the exact pinned commit to a folder (downloading it once if needed),
    # then load only from that folder, so nothing else can be substituted.
    folder = snapshot_download(model_id, revision=revision)
    if Path(folder).name != revision:
        raise SystemExit(f"Resolved {folder}, not the pinned revision {revision}.")
    tokenizer = AutoTokenizer.from_pretrained(folder)
    model = AutoModelForCausalLM.from_pretrained(folder, dtype=DTYPES[dtype])
    if model.dtype != DTYPES[dtype]:
        raise SystemExit(f"Loaded {model.dtype}, expected {DTYPES[dtype]}.")
    model.eval()
    return tokenizer, model


def capture(request):
    if request.get("temperature", 0) != 0:
        raise SystemExit("The local provider only supports greedy decoding (temperature 0).")
    torch.manual_seed(0)
    torch.use_deterministic_algorithms(True)

    model_id, revision = request["model"], request["revision"]
    dtype = request.get("dtype", "float32")
    tokenizer, model = load_model(model_id, revision, dtype)

    ids = tokenizer.apply_chat_template(request["messages"], add_generation_prompt=True, return_tensors="pt")
    stop_ids = {tokenizer.eos_token_id, *tokenizer.convert_tokens_to_ids(["<|im_end|>", "<|endoftext|>"])}
    top_k = int(request["top_logprobs"])
    positions, out_bytes, finish = [], [], "length"

    with torch.no_grad():
        past = None
        step_input = ids
        for _ in range(int(request["max_new_tokens"])):
            result = model(input_ids=step_input, past_key_values=past, use_cache=True)
            past = result.past_key_values
            logprobs = torch.log_softmax(result.logits[0, -1].to(torch.float64), dim=-1)
            chosen = int(torch.argmax(logprobs))
            if chosen in stop_ids:
                finish = "stop"
                break
            raw = token_bytes(tokenizer, chosen)
            if raw is None:
                raise SystemExit(f"Generated special token {chosen}; refusing to record it as text.")
            entry = candidate(tokenizer, chosen, float(logprobs[chosen]))
            if top_k:
                values, indices = torch.topk(logprobs, top_k)
                entry["top_logprobs"] = [candidate(tokenizer, int(i), float(v)) for v, i in zip(values, indices)]
            positions.append(entry)
            out_bytes.extend(raw)
            step_input = torch.tensor([[chosen]])

    text = bytes(out_bytes).decode("utf-8")
    for position in positions:
        for entry in [position, *position.get("top_logprobs", [])]:
            if not (entry["logprob"] <= 0 and math.isfinite(entry["logprob"])):
                raise SystemExit("A probability fell outside (0, 1].")

    return {
        "object": "local.response",
        "id": "local-" + hashlib.sha256(json.dumps(request, sort_keys=True).encode()).hexdigest()[:24],
        "model": model_id,
        "revision": revision,
        "created_at": int(time.time()),
        "status": "completed",
        "finish_reason": finish,
        "chat_template_prompt": tokenizer.decode(ids[0]),
        "runtime": {
            "transformers": transformers.__version__,
            "torch": torch.__version__,
            "dtype": dtype,
            "device": "cpu",
            "decoding": "greedy",
            "chat_template": "model default, with the manifest's system message"
            if any(message["role"] == "system" for message in request["messages"])
            else "model default, including its default system message",
        },
        "output_text": text,
        "logprobs": positions,
    }


def main() -> None:
    if sys.argv[1:] == ["--stream"]:
        for line in sys.stdin:
            response = capture(json.loads(line))
            print(json.dumps(response, ensure_ascii=False), flush=True)
    else:
        response = capture(json.loads(sys.stdin.read()))
        sys.stdout.write(json.dumps(response, ensure_ascii=False))


if __name__ == "__main__":
    main()
