---
id: t1-tool-guide
section: tools
order: 1
title: "Tool Guide & Model Matchmaker"
status: draft
predict: "Pick the tool (or 'Use no AI') that fits each school task before checking the full comparison table."
takeaway:
  howItWorks: "Draft takeaway (human-written before shipping): tools differ in how they produce answers—looking up uploaded notes, searching the live web, computing math, or predicting text."
  so: "Draft takeaway (human-written before shipping): match the tool's method, privacy rules, and checked date to the assignment."
  sources: [tool-notebooklm-2026, tool-wolframalpha-2026]
because: [rules-vs-learned]
figure:
  number: "4.6"
  title: "School AI Tool Workbench (checked 2026-11-21)"
  composition: annotated-specimen
  demo: false
  config:
    specs:
      - name: "NotebookLM (Google)"
        taskGroup: "study-from-notes"
        answerMethod: "looks-up-with-citations"
        bestForSchool: "Quiz prep and study guides grounded strictly in uploaded class PDFs or notes."
        freeTier: "Free with generous notebook and per-notebook source limits."
        citations: "Cites exact passages inside your uploaded documents."
        privacyNote: "Google states uploaded sources are not used to train core models; verify school IT rules."
        checkedOn: "2026-11-21"
      - name: "Perplexity"
        taskGroup: "cited-search"
        answerMethod: "looks-up-with-citations"
        bestForSchool: "Finding live web articles and research leads with clickable footnotes."
        freeTier: "Free standard searches; limited Pro/Deep searches per day."
        citations: "Links inline web citations—always click through to verify."
        privacyNote: "Consumer accounts may retain queries unless opted out in settings."
        checkedOn: "2026-11-21"
      - name: "ChatGPT"
        taskGroup: "general-chat"
        answerMethod: "generates"
        bestForSchool: "Brainstorming study questions, concept explanations, and debugging code."
        freeTier: "Free tier with rolling rate limits on baseline models."
        citations: "Generates fluent text by default and can invent citations unless grounded."
        privacyNote: "Consumer free accounts default to model training unless toggled off."
        checkedOn: "2026-11-21"
      - name: "Claude"
        taskGroup: "general-chat"
        answerMethod: "generates"
        bestForSchool: "Reading long passages, structuring outlines, and working through logic."
        freeTier: "Free tier with rolling usage windows."
        citations: "Generates text; check factual claims and quotes against primary sources."
        privacyNote: "Never paste classmate personal records or unreleased teacher exams."
        checkedOn: "2026-11-21"
      - name: "Wolfram|Alpha"
        taskGroup: "math-verification"
        answerMethod: "calculates"
        bestForSchool: "Checking algebra, calculus, stoichiometry, and unit conversions."
        freeTier: "Free computational answers and plots; step-by-step details require Pro."
        citations: "Computes deterministically from curated math algorithms rather than guessing."
        privacyNote: "Stateless math queries; avoid entering personal identifiers."
        checkedOn: "2026-11-21"
checks:
  - id: t1-check-biology
    type: multiple-choice
    theme: model-matchmaker
    prompt: "You have a 40-page AP Biology PDF from your teacher and want quiz questions based strictly on that packet—not random web pages. Which tool fits best?"
    payload:
      options:
        - "NotebookLM (answers from your uploaded packet with line citations)"
        - "Wolfram|Alpha (symbolic math solver)"
        - "An ungrounded general chat prompt"
        - "Use no AI"
      answer: 0
    explanation: "NotebookLM retrieves and cites passages directly from your uploaded PDF rather than guessing from open-ended memory."
    sources: [tool-notebooklm-2026]
    confidence: true
  - id: t1-check-none
    type: multiple-choice
    theme: model-matchmaker
    prompt: "Your English teacher assigned a 300-word personal reflection on a chapter you haven't finished reading, with explicit 'no AI' rules. What is the right choice?"
    payload:
      options:
        - "Ask a chatbot to summarize and draft a quick paragraph"
        - "Run a web search tool for sample reflections"
        - "Use no AI and read the chapter yourself"
      answer: 2
    explanation: "When the assignment assesses your own reading and voice—and AI is disallowed—skipping AI is the only effective and ethical choice."
    sources: [tool-chatgpt-2026]
    confidence: true
sources: [tool-notebooklm-2026, tool-perplexity-2026, tool-chatgpt-2026, tool-claude-2026, tool-wolframalpha-2026]
terms: ["Rule-based system", "Confidence calibration"]
---

*Draft outline — teammate-written ~250-word lesson prose and hand verification of every `checkedOn` source required before flipping `status` to `shipped`.*

Not every AI tool gets its answers the same way. General chat models predict likely text, citation search tools retrieve live web links, source-grounded notebooks answer only from documents you upload, and computational engines calculate exact math.
