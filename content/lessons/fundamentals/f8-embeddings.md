---
# cspell:ignore Bolukbasi McGillivray
id: f8-embeddings
section: fundamentals
order: 8
title: "How embeddings represent words"
status: shipped
predict: "Which word will our flight text place closest to plane?"
predictChoices:
  - label: "Glider"
    reply: "Compare the words counted around plane and glider."
  - label: "Rocket"
    reply: "Check which counts plane and rocket have in common."
  - label: "Balloon"
    reply: "Look for the words that balloon shares with plane."
mechanisms: [embeddings]
requires: [tokens]
because: [tokens]
takeaway:
  howItWorks: "An embedding is a list of numbers. Words that appear in similar contexts can have vectors that point in similar directions."
  so: "When two words have similar embeddings, check how people used those words in the training text."
  sources: [jurafsky-martin-slp, bolukbasi-2016]
figure:
  number: "4.19"
  title: "Build word vectors from a few sentences"
  interaction: experiment
  composition: custom
  component: F8Embeddings
  demo: true
  howItWorks:
    summary: "Your browser builds a new table of nearby-word counts from the sentences in use."
    blocks:
      - text: "The corpus is a small set of flight sentences written for this lesson, dedicated to the public domain under CC0 1.0. Both versions are in src/figures/f8-embeddings.ts. We chose the sentences to make the change in context easy to see."
      - text: "The code reads lowercase English words and ignores punctuation. It gives every distinct word an alphabetized column. For each occurrence of a target word, it adds one to the column of each word within two positions, stopping at the sentence ends and skipping the target position itself."
      - text: "Cosine similarity multiplies matching entries, adds the products, then divides by the two vector lengths multiplied together. A vector's length is the square root of the sum of its squared entries. We rank the other three flight words by this score from highest to lowest."
      - text: "Every sentence starts with \"The\", so that column adds to every score. Real systems often weight the counts, for example with tf-idf."
      - text: "The two axes use the fuel and wind columns of the same table. Dropping the other columns can put different vectors on the same point. The neighbor list compares the full vectors."
  config: {}
checks:
  - id: f8-check-company
    type: multiple-choice
    prompt: "In a new text, 'The pear tastes sweet' and 'The peach tastes sweet' are the only sentences about those fruits. Why would pear and peach get a cosine similarity of 1 in this demo?"
    payload:
      options:
        - "The nearby words give them matching count patterns."
        - "Both words start with the same letter."
        - "Pear and peach appear next to each other."
      answer: 0
    misconceptions:
      "1": "Thinks similar spelling makes similar vectors"
      "2": "Thinks neighboring words get matching vectors"
    explanation: "The same words appear near each fruit: the, tastes and sweet. The two count rows match, so their vectors point in the same direction."
    sources: [jurafsky-martin-slp]
  - id: f8-check-swap
    type: multiple-choice
    prompt: "In a tiny text, violin and guitar both appear near strings and pluck. You swap every violin sentence for ones where violin appears near bow and orchestra, like cello already does. What can happen to violin's nearest neighbor?"
    payload:
      options:
        - "Guitar must stay closest because the spelling of violin stayed the same."
        - "Cello can move ahead of guitar because the context counts changed."
        - "All words must end up equally close to violin."
      answer: 1
    misconceptions:
      "0": "Thinks a word's spelling sets its neighbors"
      "2": "Thinks new context makes all words equal"
    explanation: "The new sentences change the counts for violin. If the new counts match cello more closely, cello gets the higher cosine similarity score."
    sources: [jurafsky-martin-slp]
sources: [jurafsky-martin-slp, mcgillivray-2022-embeddings, qwen25-1-5b-embedding-config, bolukbasi-2016, f8-flight-text]
terms: [Embedding, Cosine similarity]
---

<!-- step: Turn nearby words into counts -->

### How word counts help represent meaning

How could a computer learn what a word means without a dictionary? Linguist J. R. Firth put the answer in one line: “You shall know a word by the company it keeps.” [@mcgillivray-2022-embeddings] The **distributional hypothesis** says words used in similar places tend to have related meanings. [@jurafsky-martin-slp] *Robin* and *finch* both show up near *fly*, *nest* and *feathers*, so they must be related, even if the computer has no idea what a bird is.

### Words as lists of numbers

To use that idea, turn each word into a **vector**: a list of numbers. The simplest version counts. Pick some context words, and for each target word count how often each context word appears nearby: [@jurafsky-martin-slp]

| | fly | nest | engine |
|---|---|---|---|
| robin | 3 | 2 | 0 |
| finch | 3 | 1 | 0 |
| plane | 2 | 0 | 4 |

Now *robin* is the vector $$(3, 2, 0)$$ and *plane* is $$(2, 0, 4)$$. Each word is a point, or an arrow, in a space with one direction per context word. (These counts are made up for the example.)

### Comparing directions

Two words are similar if their arrows point the same way. The standard measure is **cosine similarity**, the cosine of the angle between the two vectors: [@jurafsky-martin-slp]

$$
\cos(\mathbf{a}, \mathbf{b}) = \frac{\mathbf{a} \cdot \mathbf{b}}{\lVert \mathbf{a} \rVert \, \lVert \mathbf{b} \rVert} = \frac{\sum_i a_i b_i}{\sqrt{\sum_i a_i^2}\ \sqrt{\sum_i b_i^2}}
$$

It is 1 when the arrows point the same way and 0 when they share nothing. Dividing by the lengths means a common word with big counts isn't automatically "similar" to everything.

> **Example.** robin $$= (3,2,0)$$, finch $$= (3,1,0)$$, plane $$= (2,0,4)$$.
>
> $$\cos(\text{robin}, \text{finch}) = \frac{9 + 2 + 0}{\sqrt{13}\,\sqrt{10}} \approx 0.96$$
>
> $$\cos(\text{robin}, \text{plane}) = \frac{6 + 0 + 0}{\sqrt{13}\,\sqrt{20}} \approx 0.37$$
>
> The birds point almost the same way. The plane shares only *fly*.

### From counts to embeddings

Real language models don't keep count tables. They learn a dense vector for every token, called an **embedding**, with hundreds or thousands of numbers that no person chose. [@jurafsky-martin-slp] The idea stays the same: tokens that appear in similar company end up pointing in similar directions. So do the biases in that company. If the training text pairs some jobs with one gender, the vectors learn that too. [@bolukbasi-2016]

<!-- step: Count the words nearby -->

In our made-up text, "A robin can fly" and "A finch can fly" give both birds the same nearby words. Their count vectors match, so the cosine score is 1. New sentences can change a count row and which row matches it best. [@jurafsky-martin-slp]

<!-- step: Compare word vectors -->

<!-- figure -->

Our vectors have one count per word in the text. In large texts, most counts would be zero.

Language models learn [embeddings](/cheat-sheet/#term-embedding), or lists of numbers that represent tokens. Each list often has hundreds or thousands of numbers. Qwen2.5-1.5B-Instruct uses 1,536 per token. [@jurafsky-martin-slp] [@mcgillivray-2022-embeddings] [@qwen25-1-5b-embedding-config]

Vectors can carry stereotypes from their training text. Bolukbasi and colleagues found gender stereotypes in vectors trained on Google News. [@bolukbasi-2016] See [Bias in the data](/ethics/e5-bias-data/) for more examples.
