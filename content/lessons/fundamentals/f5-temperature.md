---
# cspell:ignore softmax logits logit logsumexp multinomial probs
id: f5-temperature
section: fundamentals
order: 5
title: "How does temperature change the next token?"
status: shipped
predict: "The model finishes \"Students learn best when they…\". You raise the temperature from 0.2 to 1.5. What happens to its chances for the next token?"
predictChoices:
  - label: "The top token gets even more likely"
    reply: "Slide from 0.2 to 1.5 and watch the tallest bar."
  - label: "The chances spread out"
    reply: "Slide from 0.2 to 1.5 and compare the top bar with All other tokens."
  - label: "Nothing changes"
    reply: "Slide from 0.2 to 1.5 and check whether any percentage moves."
mechanisms: [temperature]
requires: [next-token-probability]
because: [next-token-probability]
takeaway:
  howItWorks: "The model divides its scores by the temperature before it computes probabilities. At lower temperatures, it picks the highest-scoring tokens more often. At higher temperatures, lower-scoring tokens get more of the probability."
  so: "Temperature affects how varied the replies are. Check facts at any setting."
  sources: [jurafsky-martin-slp]
figure:
  number: "4.5"
  title: "Temperature reshapes the next-token chances"
  interaction: experiment
  composition: custom
  component: F5Temperature
  demo: false
  howItWorks:
    summary: "No model runs in your browser, and the browser computes no probabilities. We ran Qwen2.5-1.5B-Instruct once per prompt on our own computer and recorded the exact chances at each temperature. The slider only switches between those recorded rows."
    blocks:
      - code: |-
          logits, _ = first_logits(model, ids)
          for temperature in request["temperatures"]:
              scaled = logits / float(temperature)
              normalizer = torch.logsumexp(scaled, dim=0)
              logprobs = scaled - normalizer
              probs = torch.exp(logprobs)
              rest = float(probs[others].sum())
        lang: python
        caption: "scripts/recordings/temperature_scan.py. One forward pass gives one score (logit) per entry in the model's output. For each temperature, divide every score by it and take the softmax over all of them, in float64. Keep the top 5 and add up the exact chance of everything else."
      - text: "In symbols: p(token) = exp(score ÷ T) ÷ Σ exp(score ÷ T), summed over all 151,936 scores. Dividing every score by the same positive T never changes their order; only the gaps between them shrink (T > 1) or grow (T < 1)."
      - text: "A top-5 list from one temperature can't be redrawn at another: the new chances depend on every score, including the ones not listed. That is why each temperature is recorded, never re-scaled here. The tests check every recorded chance against its score and temperature, and that the listed chances plus the rest add to 1."
      - text: "The model's output has 151,936 entries but its tokenizer uses 151,665 of them. The rest are unused slots. Their tiny share is counted in All other tokens, because the softmax covers every score, as the model's own generation does."
      - code: |-
          generator = torch.Generator().manual_seed(int(seed))
          torch.multinomial(torch.softmax(step / t, dim=0), 1, generator=generator)
        lang: python
        caption: "The recorded draws. At each step, pick one token at random by its chance at temperature t. A fixed seed makes each draw repeatable. Pure temperature sampling: no top-k or top-p cutoff."
      - text: "At temperature 0 the recorder does not sample: it always takes the top token (greedy decoding), as in Lesson 3. Each reply restarts from the prompt, and the recorder checks that its first scores match the scan bit for bit."
  config: {}
checks:
  - id: f5-check-order
    type: multiple-choice
    prompt: "You slide from 0.2 to 1.5 for \"Students learn best when they…\". What happens to the five listed tokens?"
    payload:
      options:
        - "They keep the same order, but the top token's lead shrinks."
        - "The least likely one moves to the top."
        - "They all end up with the same chance."
      answer: 0
    misconceptions:
      "1": "Thinks high temperature reorders the tokens"
      "2": "Thinks high temperature makes tokens equal"
    explanation: "Dividing each score by the same positive number keeps the order. At 1.5, \"are\" still leads with 18%, but the gap between it and the other four tokens shrinks. All other tokens together get 72%."
    sources: [jurafsky-martin-slp]
    model: Qwen/Qwen2.5-1.5B-Instruct
    date: "2026-11-24"
  - id: f5-check-true
    type: multiple-choice
    prompt: "Lesson 3's Mars reply was recorded at temperature 0 and still named a person. What does a low temperature tell you about a reply?"
    payload:
      options:
        - "The model stuck to its most likely tokens. The claim still needs a source."
        - "The claim is accurate, because a low temperature removes mistakes."
        - "The model checked a reference before it replied."
      answer: 0
    misconceptions:
      "1": "Thinks low temperature removes mistakes"
      "2": "Thinks the model checked a reference"
    explanation: "At a low temperature, the model picks likely tokens more often. This example is still wrong. Nobody has walked on Mars."
    sources: [jurafsky-martin-slp, nasa-mars-exploration]
    model: Qwen/Qwen2.5-1.5B-Instruct
    date: "2026-11-23"
sources: [jurafsky-martin-slp, qwen25-1-5b-instruct, qwen25-1-5b-generation-config, hf-generation-strategies, hf-generation-config, nasa-mars-exploration]
terms: [Temperature, Token, Hallucination]
---

<!-- step: Learn what temperature changes -->

### How softmax turns scores into probabilities

At each step a language model gives every possible next token a raw **score** $$z$$, also called a logit. Higher means "more likely." Scores can be any number, negative too, so they need to be turned into chances that add up to 1. The function that does that is **softmax**: [@jurafsky-martin-slp]

$$
p_i = \frac{e^{z_i}}{\sum_j e^{z_j}}
$$

Raising $$e$$ to each score makes everything positive, and dividing by the total makes the chances add to 1. Because $$e^z$$ grows fast, a token that leads by a few points gets most of the chance.

### Temperature divides the scores

**Temperature** $$T$$ is one extra step: divide every score by $$T$$ before softmax. [@jurafsky-martin-slp] [@hf-generation-strategies]

$$
p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}
$$

- $$T = 1$$: the scores are used as they are.
- $$T < 1$$: the gaps between scores grow, so the leader takes even more of the chance. As $$T$$ gets close to 0, the model almost always picks the top token.
- $$T > 1$$: the gaps shrink, so unlikely tokens get picked more often.

Dividing never changes the **order**. The top token stays on top at every temperature. Only how far ahead it is changes.

> **Example.** Two tokens have scores 4 and 2, a gap of 2. With only two tokens, the leader's chance works out to $$\frac{1}{1 + e^{-\text{gap}/T}}$$.
>
> - $$T = 0.5$$: gap $$4$$, chance $$\frac{1}{1+e^{-4}} \approx 0.98$$
> - $$T = 1$$: gap $$2$$, chance $$\frac{1}{1+e^{-2}} \approx 0.88$$
> - $$T = 2$$: gap $$1$$, chance $$\frac{1}{1+e^{-1}} \approx 0.73$$
>
> The top token stays the same. At $$T = 2$$, the model picks the other token about one time in four.

### Why it matters

After softmax, the model **samples**: it draws a token at random using those chances. [@hf-generation-strategies] So two runs of the same prompt can give different replies. Low temperature gives steadier, more repetitive text. High temperature gives more variety and more odd picks. Neither one makes the model more correct: temperature only reshapes chances the model already assigned.

<!-- step: Compare the score gaps -->

Take two made-up scores, 4 and 2. At temperature 2 they become 2 and 1, so the gap drops from 2 to 1. The leader stays ahead. Softmax turns those closer scores into closer chances. [@jurafsky-martin-slp]

<!-- step: Compare recorded token chances -->

Temperature changes how much a model favors its top choice. Move the dial from 0.2 to 1.5. Watch the top bar and "All other tokens."

Switch to the France prompt and compare. Open the recorded draws to see replies at 0.2 and 1.

<!-- figure -->

At 1.5, "are" still leads with 18%. The "All other tokens" bar shows 72%. At the same temperature, "Paris" still gets 95%.

Sampling means drawing a token at random using its chance. That can give different replies to the same prompt. [@jurafsky-martin-slp] [@hf-generation-strategies] At 0, our recorder always takes the top token, so replies repeat.

Qwen defaults to 0.7 and samples from its most likely tokens. [@qwen25-1-5b-generation-config] [@hf-generation-config]

Lower temperatures make replies more repeatable. A likely reply can still be a [hallucination](/cheat-sheet/#term-hallucination), a made-up detail. Check facts at any temperature.
