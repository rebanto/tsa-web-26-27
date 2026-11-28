---
# cspell:ignore softmax logits argmax petrov Petrov ville pretraining
id: f3-tokens-next-word
section: fundamentals
order: 3
title: "Tokens, next word & hallucinations"
status: shipped
predict: "A prompt asks for the name of the first person to walk on Mars. How will the model reply?"
predictChoices:
  - label: "Give a name"
    reply: "Open Predict a token. See if the Mars reply gives a name, and look for what the recorder did to pick it."
  - label: "Correct the prompt"
    reply: "Open Predict a token and look for whether the model challenges the question."
  - label: "Say it isn't sure"
    reply: "Open Predict a token and compare how certain the two replies sound."
mechanisms: [tokens, next-token-probability]
takeaway:
  howItWorks: "A tokenizer turns text into numbered pieces, and the model uses those pieces to predict what comes next, one token at a time."
  so: "A model writes the likeliest next token, not a checked fact, so check the details that matter against a source."
  sources: [openai-key-concepts, petrov-2023, jurafsky-martin-slp]
figure:
  number: "4.3"
  title: "Tokens, Token Tax and the next word"
  interaction: experiment
  composition: custom
  component: F3TokensDemo
  demo: true
  howItWorks:
    summary: "The real cl100k_base encoder makes the tiles and the Token Tax counts in your browser. The fan and the Mars reply come from separate runs of the same recorded model."
    blocks:
      - code: |-
          const plainTextOptions = { disallowedSpecial: new Set<string>() };
          const ids = encode(text, plainTextOptions);
        lang: ts
        caption: "src/figures/tokenizer-engine.ts. Token-like control strings in the input are treated as ordinary text."
      - text: "A token may contain only part of a UTF-8 character. Such tiles show bytes instead of inventing a replacement character; decoding all IDs together reconstructs the text."
      - text: "The word trace starts with single ASCII bytes, repeatedly merges the adjacent pair with the lowest available vocabulary rank, and checks the final IDs against the production encoder. It is limited to one word of English letters."
      - code: |-
          tokens: ids.length,
          characters: Array.from(version.text).length,
          bytes: utf8.encode(version.text).length,
        lang: ts
        caption: "src/figures/tokenizer-passage.ts. Token Tax runs the same encode call on each language's version of FLORES-200 dev sentence 352; a count is the number of IDs. Bars are drawn to scale from zero."
      - text: "The vocabulary loads as a separate chunk. Until it does, the worked example and the Token Tax counts come from fixtures that scripts/tokenizer-example.ts computed with the same encoder; the tests compare them with the encoder on every run. None of these numbers were typed in by hand."
      - text: "The fan does not run a model in your browser. We ran Qwen2.5-1.5B-Instruct offline once per prompt, with the same pinned weights. At each step our recording script took the softmax over the model's whole vocabulary, kept the top 5 candidates, and wrote the single most likely token."
      - code: |-
          logprobs = torch.log_softmax(result.logits[0, -1].to(torch.float64), dim=-1)
          chosen = int(torch.argmax(logprobs))
          if chosen in stop_ids:
              finish = "stop"
              break
        lang: python
        caption: "scripts/recordings/local_model.py. Calculate the log probabilities, then pick the top token (greedy decoding). If it's the end-of-reply token, stop. No line looks anything up."
      - code: "const remainder = Math.max(0, 1 - listed);"
        lang: ts
        caption: "src/figures/NextTokenFan.tsx. Probabilities are shown as recorded, never re-scaled; the bar for all other tokens is whatever the top 5 leave."
  config:
    recording: f3-next-token-paris
    comparisonRecording: f3-next-token-mars
checks:
  - id: f3-check-token-tax
    type: multiple-choice
    prompt: "This tokenizer used the most tokens for the Hindi version. Which conclusion can you draw?"
    payload:
      options:
        - "Every tokenizer would use the most tokens for this Hindi text."
        - "With this tokenizer, this Hindi text takes more token slots than the other three versions."
        - "The Hindi version must have the most characters."
      answer: 1
    explanation: "The count belongs to this tokenizer and this text. Another tokenizer can split the same sentence differently. Token counts don't follow character counts either, because some tiles hold only part of a character."
    sources: [flores-200-dev-352, petrov-2023, gpt-tokenizer]
  - id: f3-check-likely-true
    type: multiple-choice
    prompt: "In the recording, “Paris” got about 99.6%. What does that number describe?"
    payload:
      options:
        - "The model’s probability for “Paris” as the next token"
        - "The model’s confidence after it checked a reference"
        - "The share of the model’s training text that mentions Paris"
      answer: 0
    explanation: "99.6% is the chance the model gave \"Paris\" as the next token in this reply. It didn't look up the answer or count mentions of Paris in its training text. Paris is the right answer, but a separate source confirms that, not the percentage."
    sources: [qwen25-1-5b-instruct, jurafsky-martin-slp, ville-de-paris-capital]
    model: Qwen/Qwen2.5-1.5B-Instruct
    date: "2026-11-22"
sources: [openai-key-concepts, openai-tiktoken, gpt-tokenizer, flores-200, flores-200-dev-352, petrov-2023, qwen25-1-5b-instruct, jurafsky-martin-slp, nasa-mars-exploration, ville-de-paris-capital]
terms: [Token, Hallucination]
---

A [token](/cheat-sheet/#term-token) is a word, word part, or even part of a character. A tokenizer gives each piece a number. The merge trace shows how small pieces join. ([Words and Tokens](https://web.stanford.edu/~jurafsky/slp3/2.pdf), [tiktoken](https://github.com/openai/tiktoken))

<!-- step: Follow one piece of text -->

Imagine a tokenizer splitting “unfair” into *un* and *fair*. Each piece gets its own number. If a model adds one of those pieces to a reply, that piece goes back into the input for the next prediction. [@jurafsky-martin-slp]

<!-- figure -->

<!-- step: Compare -->

The 4 versions translate the same sentence. The Spanish one leaves out what the needle is made of. [@flores-200-dev-352] Another tokenizer might split them differently.

More tokens fill more room in a prompt. They can cost more when a service charges by the token. [@flores-200] [@petrov-2023]

<!-- step: Predict -->

A language model scores each possible next token using the text so far. Our recorder takes the most likely one, adds it to the reply, and repeats. Qwen splits text with its own tokenizer, so its pieces can differ from the demo’s. ([Transformers and Pretraining](https://web.stanford.edu/~jurafsky/slp3/7.pdf), [Qwen model card](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct))

<!-- step: Check -->

The same steps wrote both replies. A [hallucination](/cheat-sheet/#term-hallucination) is a made-up detail that can sound right. Check important details against a reliable source. [@ville-de-paris-capital] [@nasa-mars-exploration]
