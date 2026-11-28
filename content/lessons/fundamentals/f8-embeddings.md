---
# cspell:ignore Bolukbasi McGillivray
id: f8-embeddings
section: fundamentals
order: 8
title: "Embeddings: the company a word keeps"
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
because: [tokens]
takeaway:
  howItWorks: "A word vector is a list of numbers, and words used in similar contexts can get vectors that point in similar directions."
  so: "When a model links two ideas, ask what patterns in its training text might have put them together."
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
      - text: "Every sentence starts with “The”, so that column adds to every score. Real systems often weight the counts, for example with tf-idf."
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
    explanation: "Each fruit has the same nearby words: the, tastes and sweet. The count rows match, so they point in the same direction."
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
    explanation: "The new sentences change violin's count row. If its pattern now matches cello's more closely, cello gets the higher cosine score."
    sources: [jurafsky-martin-slp]
sources: [jurafsky-martin-slp, mcgillivray-2022-embeddings, qwen25-1-5b-embedding-config, bolukbasi-2016, f8-flight-text]
terms: [Embedding, Cosine similarity]
---

<!-- step: Turn nearby words into counts -->

Linguist J. R. Firth wrote, “You shall know a word by the company it keeps.” The **distributional hypothesis** says words used in similar places tend to have related meanings. [@mcgillivray-2022-embeddings] [@jurafsky-martin-slp]

The demo counts words that appear near each word. A vector is a list of those counts.

Cosine similarity compares the directions of 2 vectors. A score of 1 means they point the same way. [@jurafsky-martin-slp]

<!-- step: Count the words nearby -->

In our made-up text, “A robin can fly” and “A finch can fly” give both birds the same nearby words. Their count vectors match, so the cosine score is 1. New sentences can change a count row and which row matches it best. [@jurafsky-martin-slp]

<!-- step: Compare word vectors -->

<!-- figure -->

Our vectors have one count per word in the text. In large texts, most counts would be zero.

Language models learn [embeddings](/cheat-sheet/#term-embedding), or lists of numbers that represent tokens. Each list often has hundreds or thousands of numbers. Qwen2.5-1.5B-Instruct uses 1,536 per token. [@jurafsky-martin-slp] [@mcgillivray-2022-embeddings] [@qwen25-1-5b-embedding-config]

Vectors can carry stereotypes from their training text. Bolukbasi and colleagues found gender stereotypes in vectors trained on Google News. [@bolukbasi-2016] See [Bias in the data](/ethics/e5-bias-data/) for more examples.
