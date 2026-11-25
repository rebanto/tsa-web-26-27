"""Temperature scan for F5 (additive to local_model.py; reuses its loader).

Reads one request (JSON) on stdin and writes one raw response (JSON) on stdout.
Called by `npm run record -- --manifest scripts/recordings/f5-temperature.json`;
not meant to be run by hand.

- One forward pass over the prompt gives the model's scores (logits) for the
  first reply token. In float64, for each requested temperature T, it computes
  softmax(logits / T) over the WHOLE vocabulary, lists the top-k candidates
  (the same tokens at every T > 0, because dividing by T keeps their order), and
  sums the exact probability left for every other token.
- The greedy reply (temperature 0: always the top token) is recorded as in F3.
- Optional samples: for each sample temperature and seed, a reply drawn with
  torch.multinomial from softmax(logits / T) at every step, using a CPU
  generator seeded with that seed. Pure temperature sampling: no top-k, top-p
  or repetition penalty.
- Each reply starts from a fresh forward pass; the runner checks that its first
  step's scores are bit-for-bit the scan's scores.
"""

import hashlib
import json
import sys
import time

import torch
import transformers

from local_model import load_model, token_bytes


def first_logits(model, ids):
    result = model(input_ids=ids, use_cache=True)
    return result.logits[0, -1].to(torch.float64), result.past_key_values


def reply(model, tokenizer, ids, stop_ids, max_new_tokens, scan_logits, pick):
    """Generate one reply from a fresh pass, choosing each token with `pick`."""
    logits, past = first_logits(model, ids)
    if not torch.equal(logits, scan_logits):
        raise SystemExit("A reply's first-step scores differ from the scan; refusing to record.")
    out, finish = [], "length"
    for _ in range(max_new_tokens):
        chosen = pick(logits)
        if chosen in stop_ids:
            finish = "stop"
            break
        raw = token_bytes(tokenizer, chosen)
        if raw is None:
            raise SystemExit(f"Generated special token {chosen}; refusing to record it as text.")
        out.extend(raw)
        result = model(input_ids=torch.tensor([[chosen]]), past_key_values=past, use_cache=True)
        past = result.past_key_values
        logits = result.logits[0, -1].to(torch.float64)
    return out, finish


def capture(request):
    if request.get("kind") != "temperature-scan":
        raise SystemExit("This runner only records temperature scans.")
    torch.manual_seed(0)
    torch.use_deterministic_algorithms(True)
    tokenizer, model = load_model(request["model"], request["revision"], request["dtype"])

    ids = tokenizer.apply_chat_template(request["messages"], add_generation_prompt=True, return_tensors="pt")
    stop_ids = {tokenizer.eos_token_id, *tokenizer.convert_tokens_to_ids(["<|im_end|>", "<|endoftext|>"])}
    top_k = int(request["top_logprobs"])

    with torch.no_grad():
        logits, _ = first_logits(model, ids)
        values, indices = torch.topk(logits, top_k)
        top = [int(i) for i in indices]
        others = torch.ones_like(logits, dtype=torch.bool)
        others[indices] = False

        candidates = []
        for token_id, logit in zip(top, values):
            raw = token_bytes(tokenizer, token_id)
            entry = {"token": tokenizer.decode([token_id]) if raw is None else bytes(raw).decode("utf-8", errors="replace"), "logit": float(logit)}
            if raw is not None:
                entry["bytes"] = raw
            candidates.append(entry)

        rows = []
        for temperature in request["temperatures"]:
            scaled = logits / float(temperature)
            normalizer = torch.logsumexp(scaled, dim=0)
            logprobs = scaled - normalizer
            probs = torch.exp(logprobs)
            rows.append({
                "temperature": temperature,
                "logNormalizer": float(normalizer),
                "logprobs": [float(logprobs[i]) for i in top],
                "p": [float(probs[i]) for i in top],
                "rest": float(probs[others].sum()),
            })

        max_new = int(request["max_new_tokens"])
        greedy, greedy_finish = reply(model, tokenizer, ids, stop_ids, max_new, logits, lambda step: int(torch.argmax(step)))

        samples = []
        for temperature in request["sample_temperatures"]:
            for seed in request["sample_seeds"]:
                generator = torch.Generator().manual_seed(int(seed))
                def draw(step, t=float(temperature), g=generator):
                    return int(torch.multinomial(torch.softmax(step / t, dim=0), 1, generator=g))
                out, finish = reply(model, tokenizer, ids, stop_ids, max_new, logits, draw)
                samples.append({
                    "temperature": temperature, "seed": seed, "bytes": out, "finish": finish,
                    "output": bytes(out).decode("utf-8", errors="replace"),
                })

    return {
        "object": "local.temperature_scan",
        "id": "local-" + hashlib.sha256(json.dumps(request, sort_keys=True).encode()).hexdigest()[:24],
        "model": request["model"],
        "revision": request["revision"],
        "created_at": int(time.time()),
        "status": "completed",
        "chat_template_prompt": tokenizer.decode(ids[0]),
        "runtime": {
            "transformers": transformers.__version__,
            "torch": torch.__version__,
            "dtype": request["dtype"],
            "device": "cpu",
            "decoding": "temperature scan from one forward pass; greedy reply; seeded temperature sampling with no top-k or top-p",
            "chat_template": "model default, including its default system message",
        },
        "vocabulary_size": int(logits.shape[0]),
        "candidates": candidates,
        "rows": rows,
        "greedy": {"output": bytes(greedy).decode("utf-8"), "finish": greedy_finish},
        "samples": samples,
    }


def main() -> None:
    response = capture(json.loads(sys.stdin.read()))
    sys.stdout.write(json.dumps(response, ensure_ascii=False))


if __name__ == "__main__":
    main()
