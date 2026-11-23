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
  howItWorks: "A tokenizer turns text into numbered pieces. The model uses those pieces to predict what comes next, one token at a time."
  so: "The split changes how much text fits in a prompt. A likely reply still needs a source when the facts matter."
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
    explanation: "Count the tiles to find how much room the text takes in tokens. Some tiles hold only part of a character. Changing the tokenizer can change the count."
    sources: [flores-200-dev-352, petrov-2023, gpt-tokenizer]
    confidence: true
  - id: f3-check-likely-true
    type: multiple-choice
    prompt: "In the recording, “Paris” got about 99.6%. What does that number describe?"
    payload:
      options:
        - "The model’s probability for “Paris” as the next token"
        - "The model’s confidence after it checked a reference"
        - "The share of the model’s training text that mentions Paris"
      answer: 0
    explanation: "The model scored “Paris” as a likely start to its reply. We can check that Paris is the capital of France using a separate source. The recorder just picked the top token."
    sources: [qwen25-1-5b-instruct, jurafsky-martin-slp, ville-de-paris-capital]
    model: Qwen/Qwen2.5-1.5B-Instruct
    date: "2026-11-22"
    confidence: true
sources: [openai-key-concepts, openai-tiktoken, gpt-tokenizer, flores-200, flores-200-dev-352, petrov-2023, qwen25-1-5b-instruct, jurafsky-martin-slp, nasa-mars-exploration, ville-de-paris-capital]
terms: [Token, Hallucination]
---

<!-- step: Change the text and test a guess -->

1. In **Split text**, type a word, then add a space. Watch the tiles change. Turn on **Show token IDs** to see their numbers.
2. In **Compare languages**, guess which version of the floating-needle sentence uses the most tiles. Reveal the counts and tap a bar to see its tiles.
3. In **Predict a token**, guess the next piece of text and reveal what the model picked. At the end, check what the recorder did and see the separate Mars reply.

<!-- figure -->

<!-- step: Count what fits -->

Each tile is a [token](/cheat-sheet/#term-token), a piece of text with a number from the tokenizer's list. It can be a word, part of a word, or even part of a character. In the merge trace, you can see small pieces join up. ([Words and Tokens, chapter 2](https://web.stanford.edu/~jurafsky/slp3/2.pdf), [tiktoken](https://github.com/openai/tiktoken))

The four versions share the same idea. The Spanish text leaves out what the needle is made of. [@flores-200-dev-352] Another tokenizer could split them differently. Extra tokens take up more room in a model's prompt and can cost more when a service charges by the token. ([FLORES-200](https://github.com/facebookresearch/flores/tree/main/flores200), [Petrov and colleagues](https://arxiv.org/abs/2305.15425))

<!-- step: Check a likely reply -->

A language model uses the text so far to score every possible next token. Our recorder picks the one with the highest chance, adds it to the reply, then does it again. Qwen uses its own tokenizer, so its pieces can differ from those in Split text. ([Transformers and Pretraining, chapter 7](https://web.stanford.edu/~jurafsky/slp3/7.pdf), [Qwen model card](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct))

The same steps wrote both replies. A model can make up a detail that sounds right, called a [hallucination](/cheat-sheet/#term-hallucination). Check important details against a reliable source. [@ville-de-paris-capital] [@nasa-mars-exploration]
