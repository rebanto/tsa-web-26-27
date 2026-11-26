---
id: f1-rules-learned-eras
section: fundamentals
order: 1
title: "Rules, learned & 3 eras"
status: shipped
predict: "Two different messages start with 'I am'. What will ELIZA do with them?"
predictChoices:
  - label: "Use the same rule"
    reply: "Watch for the rule label when you change the words after 'I am'."
  - label: "Use a different rule"
    reply: "Try a second 'I am' message and compare the rule labels."
  - label: "It depends on what I type"
    reply: "Change the ending first, then change the opening. See which change matters."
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
      - text: "Swap the examples runs the same matcher on a copy of the rules with your edit, and rebuilds the count table from whichever paragraph you pick. A reply or row is marked changed when it differs from the original rules and the first paragraph."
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
    explanation: "The calculator and the ELIZA script follow instructions a person wrote. The spam filter and the keyboard predictor learned from examples, so different examples would change what they flag or suggest."
    sources: [weizenbaum-1966, jurafsky-martin-slp]
sources: [weizenbaum-1966, weizenbaum-1976, carroll-1865, jurafsky-martin-slp, qwen25-1-5b-instruct]
terms: ["Rule-based system", "Machine learning", "ELIZA effect", "Markov chain"]
---

<!-- step: Written rules -->

Joseph Weizenbaum's original ELIZA used written rules to break sentences apart and put replies together. When our small [rule-based demo](/cheat-sheet/#term-rule-based-system) sees "I feel," it turns your words into a question. [@weizenbaum-1966]

Weizenbaum later recalled that his secretary asked him to leave after a few exchanges with ELIZA. A well-timed question can make a template feel personal. That's the [ELIZA effect](/cheat-sheet/#term-eliza-effect), the tendency to read human understanding into a computer's words. [@weizenbaum-1976]

<!-- figure -->

<!-- step: Counted word pairs -->

In the opening paragraph of [*Alice's Adventures in Wonderland*](/references/#carroll-1865), "sister" follows "her" twice. Our [Markov chain](/cheat-sheet/#term-markov-chain) uses the current word to look up what could come next. Change the paragraph and the same counting rule gives you a different table. [@jurafsky-martin-slp]

<!-- step: Learned patterns -->

The third machine is a Transformer, a kind of model that learns which parts of the text to pay attention to. Our recording comes from [Qwen](/references/#qwen25-1-5b-instruct). In [machine learning](/cheat-sheet/#term-machine-learning), training text shapes the model's numbers. Those numbers help it use the text so far to predict the next token, a piece of text like a word, part of a word, or punctuation. [@jurafsky-martin-slp]

Guess the next piece of the recorded reply. Reveal the probabilities, then step through the reply.

<!-- step: Swap the examples -->

Edit one of ELIZA's reply rules, then give the Markov chain the next paragraph of *Alice*. Compare which replies and counts change. The chain counts word pairs in its examples to figure out what can come next. [@jurafsky-martin-slp]
