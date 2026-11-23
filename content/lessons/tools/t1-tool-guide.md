---
id: t1-tool-guide
section: tools
order: 1
title: "Tool Guide & Model Matchmaker"
status: shipped
takeaway:
  howItWorks: "A chat model generates text from learned patterns. Cited answers bring in source material, and an algebra solver applies math procedures."
  so: "Decide what you need to check: the wording, a source, or the math. Then pick the method that lets you check it, or do the work yourself."
  sources: [tool-chatgpt-2026, tool-perplexity-2026, wolfram-algebra-examples]
because: [rules-vs-learned]
figure:
  interaction: compare
  number: "4.6"
  title: "Compare how tools answer school questions"
  composition: annotated-specimen
  demo: false
  config:
    specs:
      - name: "Gemini Notebook (Google)"
        taskGroup: "study-from-notes"
        answerMethod: "looks-up-with-citations"
        bestForSchool: "Study from class PDFs or notes. Personal access depends on your country's age of consent, and some features are 18+. A school admin can enable access for Workspace for Education users of any age."
        freeTier: "Up to 50 sources per notebook on Free."
        citations: "Links back to your source material."
        privacyNote: "Google excludes personal notebook content from direct training unless you send feedback. People may review feedback and keep it for up to 3 years. Covered work and school accounts exclude uploads, chats and outputs from human review and model improvement."
        checkedOn: "2026-11-23"
        sources: { "Access": tool-notebooklm-2026, "School controls": gemini-notebook-admin, "Limits": gemini-notebook-limits, "Personal privacy": gemini-notebook-privacy, "School privacy": gemini-notebook-workspace }
      - name: "Perplexity"
        taskGroup: "cited-search"
        answerMethod: "looks-up-with-citations"
        bestForSchool: "Find web sources for a research question. Ages 13 and up. A parent or guardian must accept the terms for users below the local age of majority."
        freeTier: "Basic searches, 3 Pro Searches per day, and 1 Research query per month."
        citations: "Searches the web and links to sources inline."
        privacyNote: "Free, Pro and Max have AI Data Retention on by default. Turn it off in Settings under Preferences to opt out of training on new activity."
        checkedOn: "2026-11-23"
        sources: { "Search and citations": tool-perplexity-2026, "Age": perplexity-terms, "Plans": perplexity-plans, "Privacy": perplexity-data-collection }
      - name: "ChatGPT (OpenAI)"
        taskGroup: "general-chat"
        answerMethod: "generates"
        bestForSchool: "Generate practice questions from a topic. The minimum age is 13 or your country's required age to consent. Under 18 requires parent or guardian permission."
        freeTier: "ChatGPT Free is a personal plan."
        citations: "Check factual claims against the original source."
        privacyNote: "Training data sharing is on by default in personal Free, Plus and Pro workspaces. Turn off “Improve the model for everyone” in Data Controls."
        checkedOn: "2026-11-23"
        sources: { "How it writes": tool-chatgpt-2026, "Age": openai-terms, "Plans": chatgpt-pricing, "Privacy": openai-data-controls }
      - name: "Claude (Anthropic)"
        taskGroup: "general-chat"
        answerMethod: "generates"
        bestForSchool: "Generate ideas for an outline. Personal accounts require age 18 or your local minimum age, whichever is higher."
        freeTier: "Free plan with usage limits."
        citations: "Check factual claims against the original source."
        privacyNote: "Anthropic may train on personal chats unless you opt out in account settings. Feedback and material flagged for safety review are exceptions."
        checkedOn: "2026-11-23"
        sources: { "Age and privacy": tool-claude-2026, "Plans": claude-pricing }
      - name: "Wolfram|Alpha"
        taskGroup: "math-verification"
        answerMethod: "calculates"
        bestForSchool: "Check solutions to algebra equations with one or more variables."
        freeTier: "Step-by-step solutions require Pro, starting at $5.00 per month."
        citations: "Check a solution by plugging it back into the equation."
        privacyNote: "Wolfram collects information about the query you enter."
        checkedOn: "2026-11-23"
        sources: { "Examples": wolfram-algebra-examples, "Step-by-step pricing": tool-wolframalpha-2026, "Privacy": wolfram-privacy }
checks:
  - id: t1-check-biology
    type: multiple-choice
    theme: model-matchmaker
    prompt: "Your teacher lets you upload the AP Biology packet to your school notebook. You want practice questions and a way to check the answers against the packet. Which tool fits?"
    payload:
      options:
        - "Gemini Notebook with the packet as a source"
        - "Wolfram|Alpha"
        - "ChatGPT with only the topic name"
        - "Use no AI"
      answer: 0
    explanation: "Gemini Notebook can use the packet as a source and link you to the passages behind its answers."
    sources: [tool-notebooklm-2026]
    confidence: true
  - id: t1-check-none
    type: multiple-choice
    theme: model-matchmaker
    prompt: "Your English teacher asks for your own reaction to a chapter and says to complete the reflection without AI. What do you do?"
    payload:
      options:
        - "Ask a chatbot to draft the reflection"
        - "Ask an AI search tool to find sample reflections"
        - "Use no AI"
      answer: 2
    explanation: "Reading the chapter and writing it yourself follows your teacher's rule and shows what you noticed."
    sources: [bloomfield-hills-ai-guidance]
    confidence: true
  - id: t1-check-algebra
    type: multiple-choice
    theme: model-matchmaker
    prompt: "You solved 3(x − 2) = 12 by hand, and your teacher allows an online solver to check your answer. Which tool is built to calculate the value of x?"
    payload:
      options:
        - "Perplexity"
        - "Wolfram|Alpha"
        - "Claude"
        - "Gemini Notebook"
      answer: 1
    explanation: "Wolfram|Alpha solves equations, so you can compare its result with the value you found by hand."
    sources: [wolfram-algebra-examples]
    confidence: true
sources:
  - tool-notebooklm-2026
  - gemini-notebook-rename
  - gemini-notebook-privacy
  - gemini-notebook-workspace
  - gemini-notebook-admin
  - gemini-notebook-limits
  - tool-perplexity-2026
  - perplexity-terms
  - perplexity-data-collection
  - perplexity-plans
  - tool-chatgpt-2026
  - openai-terms
  - openai-data-controls
  - chatgpt-pricing
  - tool-claude-2026
  - claude-pricing
  - tool-wolframalpha-2026
  - wolfram-algebra-examples
  - wolfram-privacy
  - bloomfield-hills-ai-guidance
terms: ["Rule-based system", "Confidence calibration"]
---

You have ten minutes before class. Do you need a practice question, a page you can cite, or a way to check the value of *x*? Decide what you'll use to check the answer before you pick a tool.

Say you're making practice cards on cell division. A [chat model](/references/#tool-chatgpt-2026) can write sample questions by predicting text that fits your request. [Rules, learned & 3 eras](/fundamentals/f1-rules-learned-eras/) shows how learned patterns shape a reply. Compare the questions with your class notes before you study from them.

If you need to point to a page, start with a tool that cites sources. [Gemini Notebook](/references/#tool-notebooklm-2026), formerly [NotebookLM](/references/#gemini-notebook-rename), can cite the notes you add. [Perplexity](/references/#tool-perplexity-2026) searches the web and cites pages in its answer. Open a citation and look for the passage that supports the claim.

For algebra, a solver such as [Wolfram|Alpha](/references/#wolfram-algebra-examples) can solve `3(x − 2) = 12` by applying math procedures. That's the [rules side](/cheat-sheet/#term-rule-based-system) of F1. Plug the result back in to check whether both sides equal 12.

If the assignment asks for your own reaction to a chapter without AI, start with the chapter. Pick a line that made you pause and write down why. In the Matchmaker, choose a tool only if it fits the assignment. Report how sure you are, then use [confidence calibration](/cheat-sheet/#term-confidence-calibration) on Progress to compare your guesses with your results.
