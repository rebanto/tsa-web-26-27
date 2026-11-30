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
requires: [rules-vs-learned]
takeaway:
  howItWorks: "A tokenizer splits text into numbered pieces called tokens. The model uses them to predict one new token at a time."
  so: "A model picks a likely next token. Check important claims against a source."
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
    mechanisms: [tokens]
    type: multiple-choice
    prompt: "This tokenizer used the most tokens for the Hindi version. Which conclusion can you draw?"
    payload:
      options:
        - "Every tokenizer would use the most tokens for this Hindi text."
        - "With this tokenizer, this Hindi text takes more token slots than the other three versions."
        - "The Hindi version must have the most characters."
      answer: 1
    misconceptions:
      "0": "Thinks every tokenizer splits text alike"
      "2": "Thinks more tokens means more characters"
    explanation: "The count depends on the text and the tokenizer. Another tokenizer can split the same sentence differently. Some tokens contain only part of a character."
    sources: [flores-200-dev-352, petrov-2023, gpt-tokenizer]
  - id: f3-check-likely-true
    mechanisms: [next-token-probability]
    type: multiple-choice
    prompt: "In the recording, \"Paris\" got about 99.6%. What does that number describe?"
    payload:
      options:
        - "The model's probability for \"Paris\" as the next token"
        - "The model's confidence after it checked a reference"
        - "The share of the model's training text that mentions Paris"
      answer: 0
    misconceptions:
      "1": "Thinks the model checked a reference"
      "2": "Thinks probability counts mentions in training"
    explanation: "The model gave \"Paris\" a 99.6% chance as the next token in this reply. It neither looked up the answer nor counted mentions of Paris in its training text. Check a separate source to confirm that Paris is correct."
    sources: [qwen25-1-5b-instruct, jurafsky-martin-slp, ville-de-paris-capital]
    model: Qwen/Qwen2.5-1.5B-Instruct
    date: "2026-11-22"
sources: [openai-key-concepts, openai-tiktoken, gpt-tokenizer, flores-200, flores-200-dev-352, petrov-2023, qwen25-1-5b-instruct, jurafsky-martin-slp, nasa-mars-exploration, ville-de-paris-capital]
terms: [Token, Hallucination]
---

A [token](/cheat-sheet/#term-token) can be a word or part of one. Some tokens contain only part of a character. A tokenizer gives each token a number. Use the demo to see how it joins smaller pieces. ([Words and Tokens](https://web.stanford.edu/~jurafsky/slp3/2.pdf), [tiktoken](https://github.com/openai/tiktoken))

<!-- step: Follow one piece of text -->

### Text becomes numbers

A language model can't read letters. Before it sees anything, a **tokenizer** cuts the text into pieces called tokens and swaps each piece for an ID number from a fixed list, its vocabulary. A token can be a whole word, part of a word, a space plus a word, or even part of a character. [@jurafsky-martin-slp] [@openai-tiktoken]

> **Example.** A tokenizer might split "unfair" into *un* + *fair*. If *un* is entry 403 in the vocabulary and *fair* is entry 6763, the model receives $$[403,\ 6763]$$. (These IDs are made up for the example.)

Common words usually get one token. Rare words, names and many non-English languages get cut into more pieces. [@jurafsky-martin-slp] [@petrov-2023]

### How the pieces are chosen

Tokenizers like the ones behind GPT models use **byte-pair encoding**. Start from single bytes, find the pair that sits side by side most often in a big pile of training text, merge it into a new token, and repeat. [@openai-tiktoken] [@jurafsky-martin-slp] After thousands of merges, frequent chunks such as "ing" or " the" are single tokens. The merge trace in the demo shows those joins one at a time.

### One token at a time

Once the text is a list of tokens $$t_1, t_2, \dots, t_n$$, the model does just one job: it scores every token in its vocabulary as the possible next one, and turns the scores into chances: [@jurafsky-martin-slp]

$$
P(t_{n+1} \mid t_1, t_2, \dots, t_n)
$$

It picks a token, adds it to the end, and does it again. The chance of a whole reply is the chances of each step multiplied:

$$
P(t_1, \dots, t_n) = \prod_{i=1}^{n} P(t_i \mid t_1, \dots, t_{i-1})
$$

> **Example.** Suppose after "The capital of France is" the model gives *Paris* a chance of 0.9, and after "… is Paris" it gives "." a chance of 0.8. The two-token ending " Paris." then has chance $$0.9 \times 0.8 = 0.72$$.

### Why this explains hallucinations

Look at what the formula asks for: the **likely** next token, not the **true** one. Nothing in that step checks facts. When the true answer is missing or rare in the training text, a fluent wrong answer can still score high, and every token the model writes becomes part of the input for the next guess. That is how a confident mistake keeps going. [@jurafsky-martin-slp]

<!-- figure -->

<!-- step: Compare -->

The 4 versions translate the same sentence. The Spanish one leaves out what the needle is made of. [@flores-200-dev-352] Another tokenizer might split them differently.

More tokens fill more room in a prompt. They can cost more when a service charges by the token. [@flores-200] [@petrov-2023]

<!-- step: Predict -->

A language model scores each possible next token using the text so far. Our recorder takes the most likely one, adds it to the reply, and repeats. Qwen splits text with its own tokenizer, so its pieces can differ from the demo's. ([Transformers and Pretraining](https://web.stanford.edu/~jurafsky/slp3/7.pdf), [Qwen model card](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct))

<!-- step: Check -->

The same steps wrote both replies. A [hallucination](/cheat-sheet/#term-hallucination) is a made-up detail that can sound right. Check important details against a reliable source. [@ville-de-paris-capital] [@nasa-mars-exploration]
