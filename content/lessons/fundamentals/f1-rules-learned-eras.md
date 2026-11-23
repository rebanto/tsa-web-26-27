---
id: f1-rules-learned-eras
section: fundamentals
order: 1
title: "Rules, learned & 3 eras"
status: shipped
takeaway:
  howItWorks: "ELIZA fills in templates, our Markov model counts word pairs, and the recorded Transformer uses learned patterns to predict the next token."
  so: "When a reply sounds thoughtful, ask what produced it and what evidence you can check."
  sources: [weizenbaum-1966, weizenbaum-1976, jurafsky-martin-slp, qwen25-1-5b-instruct]
mechanisms: [rules-vs-learned]
figure:
  interaction: explore
  number: "4.1"
  title: "Sort it + 3 eras of text generation"
  composition: custom
  component: F1ErasDemo
  demo: true
  howItWorks:
    summary: "Our ELIZA demo uses the first matching rule. The Markov demo gives each possible next word a chance proportional to its count."
    blocks:
      - text: "The demo checks patterns in order. When a pattern captures words, it swaps terms such as I and my for you and your before filling in the template."
      - code: 'const reply = captured ? rule.template.replace("$1", captured) : rule.template;'
        lang: ts
        caption: "Real rule inside src/figures/f1-demos.ts"
      - text: "The Markov demo counts adjacent words in the Alice excerpt. It makes a weighted draw from the current word's row, then uses the chosen word to look up the next row."
      - code: "let r = rng() * total;"
        lang: ts
        caption: "Weighted draw in src/figures/f1-demos.ts"
  config:
    corpusLabel: "Alice's Adventures in Wonderland (Lewis Carroll, 1865, Public Domain)"
    recording: f1-next-token-school
checks:
  - id: f1-check-era
    type: multiple-choice
    theme: rules-vs-learned
    prompt: "Which demo turns 'I am tired' into 'How long have you been tired?' by filling in a fixed template?"
    payload:
      options:
        - "Our ELIZA-style chatbot"
        - "A bigram Markov chain"
        - "A trained neural language model"
      answer: 0
    explanation: "Our demo matches 'I am' and inserts 'tired' into a template. Weizenbaum's ELIZA also used rules to take sentences apart and put replies together."
    sources: [weizenbaum-1966]
  - id: f1-check-sort
    type: sort
    theme: rules-vs-learned
    prompt: "Sort each tool into hand-written rules or learned from examples."
    payload:
      bins:
        - "Hand-written rules"
        - "Learned from examples"
      items:
        - label: "Scientific calculator multiplying 24 x 17"
          bin: 0
        - label: "Spam filter trained on labeled emails"
          bin: 1
        - label: "ELIZA's 1966 DOCTOR script"
          bin: 0
        - label: "Keyboard predictor trained on sample sentences"
          bin: 1
    explanation: "The calculator and ELIZA script follow written instructions. In the two trained examples, the data shapes what gets flagged or suggested."
    sources: [weizenbaum-1966, jurafsky-martin-slp]
sources: [weizenbaum-1966, weizenbaum-1976, carroll-1865, jurafsky-martin-slp, qwen25-1-5b-instruct]
terms: ["Rule-based system", "Machine learning", "ELIZA effect", "Markov chain"]
---

Type “I feel worried about my test” in the ELIZA tab. The demo turns your words into a question. Try starting with “I am” and see which rule it uses. Joseph Weizenbaum's [1966 paper](/references/#weizenbaum-1966) describes how the original ELIZA broke sentences apart and put replies together using written rules. Our [rule-based system](/cheat-sheet/#term-rule-based-system) lets you see a small version of that idea.

Weizenbaum [later recalled](/references/#weizenbaum-1976) that his secretary asked him to leave the room after a few exchanges with ELIZA. The [ELIZA effect](/cheat-sheet/#term-eliza-effect) is the tendency to read human understanding into a computer's words. A well-timed question can make a template feel personal.

Switch to Markov and start with “her.” In the opening paragraph of [*Alice's Adventures in Wonderland*](/references/#carroll-1865), “sister” follows “her” twice. Our [Markov chain](/cheat-sheet/#term-markov-chain) uses the current word to look up its possible followers. Give it a different paragraph and the same counting rule will give it a different table. [See how word-pair counts turn into chances.](/references/#jurafsky-martin-slp)

In the Transformer tab, you can step through a recorded reply from [Qwen](/references/#qwen25-1-5b-instruct). During [machine learning](/cheat-sheet/#term-machine-learning), training text shapes the model's numbers. Those numbers help it use more of the text so far to predict the next token, a piece of text like a word, part of a word or punctuation. [See how language models use earlier text.](/references/#jurafsky-martin-slp)
