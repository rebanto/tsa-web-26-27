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

Compare 3 ways a computer can write a reply. Try written rules, counted word pairs, and a model trained on text.

<!-- step: Follow three kinds of reply -->

### Three ways to write a reply

Every chatbot answers the same question: given the text so far, what comes next? Over time, computer scientists have answered it in three very different ways. This lesson lets you run all three side by side.

**1. Written rules.** A programmer writes patterns by hand. Joseph Weizenbaum’s ELIZA (1966) looked for key words, broke the sentence apart and slotted the pieces into a template. [@weizenbaum-1966] A rule might look like this:

$$
\text{“I am } X\text{”} \;\longrightarrow\; \text{“Why do you say you are } X\text{?”}
$$

> **Example.** “I am cold” matches the rule with $$X = \text{cold}$$, so the reply is “Why do you say you are cold?” The program never knows what *cold* means. It copies the word.

**2. Counted word pairs.** Instead of writing rules, count. Read a pile of example text and, for each word, tally which word came right after it. The chance of the next word is its share of those tallies: [@jurafsky-martin-slp]

$$
P(\text{next} = b \mid \text{last} = a) = \frac{\text{count}(a\ b)}{\text{count}(a)}
$$

> **Example.** Suppose *am* appears 10 times in the examples, followed by *cold* 3 times and *happy* 7 times. Then $$P(\text{cold} \mid \text{am}) = \tfrac{3}{10} = 0.3$$ and $$P(\text{happy} \mid \text{am}) = 0.7$$. A word the counter never saw after *am* gets a chance of 0.

This is called a **bigram** model. It only ever looks one word back, so it loses track of the sentence fast.

**3. Learned patterns.** A modern language model also predicts the next piece of text, but it doesn’t store a table of counts. It stores millions or billions of numbers, called **weights**, tuned on huge amounts of text. For every possible next piece, called a token, it computes a score, then turns the scores into chances. [@jurafsky-martin-slp]

$$
P(\text{next token} \mid \text{all the text so far})
$$

Notice what changed: the condition is now *all the text so far*, not just the last word. That is why a trained model can stay on topic for paragraphs while the counter drifts.

### What stays the same

None of the three checks whether a reply is true. The rule copies words, the counter repeats what it saw, and the trained model picks likely text. Keep that in mind as you compare them.

<!-- figure -->

<!-- step: Written rules -->

Joseph Weizenbaum’s ELIZA broke sentences apart and used written rules to put replies together. Our demo turns “I feel” statements into questions. [@weizenbaum-1966]

Weizenbaum recalled that his secretary asked him to leave after a few exchanges with ELIZA. The [ELIZA effect](/cheat-sheet/#term-eliza-effect) is our tendency to read understanding into a computer’s words. [@weizenbaum-1976]

<!-- step: Counted word pairs -->

In the opening paragraph of [*Alice’s Adventures in Wonderland*](/references/#carroll-1865), “sister” follows “her” twice. A [Markov chain](/cheat-sheet/#term-markov-chain) looks up what could follow the current word. Swap the paragraph to change the counts. [@jurafsky-martin-slp]

<!-- step: Learned patterns -->

Today’s chatbots use a neural network called a Transformer. Our recording comes from [Qwen](/references/#qwen25-1-5b-instruct).

In machine learning, training text shapes the model’s numbers. It uses more of the text so far to predict a token, a word, word part, or punctuation mark. [@jurafsky-martin-slp]

Guess the next token, then reveal the chances and step through the reply.

<!-- step: Swap the examples -->

Edit ELIZA’s reply rule. Give the chain the next paragraph of *Alice*. Compare which replies and counts change. [@jurafsky-martin-slp]
