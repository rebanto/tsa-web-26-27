---
id: t1-tool-guide
section: tools
order: 1
title: "Tool guide & model matchmaker"
status: shipped
predict: "You need a passage you can cite for a research question. Which tool would you try first?"
predictChoices:
  - label: A chat model
    reply: Look at the chat model's row and find what you'd use to check its claims.
  - label: A web search tool with citations
    reply: Look at the search tool's row and see where its citations take you.
  - label: An algebra solver
    reply: Look at the solver's row and see what kind of answer you can check.
takeaway:
  howItWorks: "A chat model generates text. Search with citations gives you sources you can open. An algebra solver applies math rules."
  so: "Decide what you need to check before you pick a tool. Some assignments call for doing the work yourself."
  sources: [tool-chatgpt-2026, tool-perplexity-2026, wolfram-algebra-examples]
because: [rules-vs-learned]
figure:
  interaction: compare
  number: "4.6"
  title: "Compare how tools answer school questions"
  composition: annotated-specimen
  demo: true
  howItWorks:
    summary: The assignment rule filters the tool matches before the task does.
    blocks:
      - text: No AI clears every match. Checking only sets the first step to doing the work by hand and clears the matches for drafting and brainstorming. The cards come from the same tool catalog in all three modes.
      - code: |
          const fits = rule === "none" || (rule === "check" && task === "general-chat")
            ? []
            : filterTools(specs, task);
        lang: js
  config:
    initialTask: study-from-notes
    specs:
      - name: "Gemini Notebook (Google)"
        taskGroup: "study-from-notes"
        answerMethod: "looks-up-with-citations"
        bestForSchool: "Study from class PDFs or notes. Personal access depends on your country's age of consent. You must be 18 or older to use some functions. A school admin can enable access for Workspace for Education users of any age."
        freeTier: "Up to 50 sources per notebook on Free."
        citations: "Links back to your source material."
        privacyNote: "Google excludes personal notebook content from direct training unless you send feedback. People may review feedback and keep it for up to 3 years. Covered work and school accounts exclude uploads, chats and outputs from human review and model improvement."
        checkedOn: "2026-11-26"
        sources: { "Access": tool-notebooklm-2026, "School controls": gemini-notebook-admin, "Limits": gemini-notebook-limits, "Personal privacy": gemini-notebook-privacy, "School privacy": gemini-notebook-workspace }
      - name: "Perplexity"
        taskGroup: "cited-search"
        answerMethod: "looks-up-with-citations"
        bestForSchool: "Find web sources for a research question. Ages 13 and up. A parent or guardian must accept the terms for minors. From January 1, 2027, Perplexity requires you to be at least 18 and a legal adult where you live."
        freeTier: "Basic searches, 3 Pro Searches per day, and 1 Research query per month."
        citations: "Searches the web and links to sources inline."
        privacyNote: "Free, Pro and Max have AI Data Retention on by default. Turn it off in Settings under Preferences to opt out of training on new activity."
        checkedOn: "2026-11-26"
        sources: { "Search and citations": tool-perplexity-2026, "Age": perplexity-terms, "Plans": perplexity-plans, "Privacy": perplexity-data-collection }
      - name: "ChatGPT (OpenAI)"
        taskGroup: "general-chat"
        answerMethod: "generates"
        bestForSchool: "Generate practice questions from a topic. The minimum age is 13 or your country's required age to consent. Under 18 requires parent or guardian permission."
        freeTier: "ChatGPT Free is a personal plan."
        citations: "Check factual claims against the original source."
        privacyNote: "Training data sharing is on by default in personal Free, Plus and Pro workspaces. Turn off \"Improve the model for everyone\" in Data Controls."
        checkedOn: "2026-11-26"
        sources: { "How it writes": tool-chatgpt-2026, "Age": openai-terms, "Plans": chatgpt-pricing, "Privacy": openai-data-controls }
      - name: "Claude (Anthropic)"
        taskGroup: "general-chat"
        answerMethod: "generates"
        bestForSchool: "Generate ideas for an outline. Personal accounts require age 18 or your local minimum age, whichever is higher."
        freeTier: "Free plan with usage limits."
        citations: "Check factual claims against the original source."
        privacyNote: "Anthropic may train on personal chats unless you opt out in account settings. Feedback and material flagged for safety review are exceptions."
        checkedOn: "2026-11-26"
        sources: { "Age and privacy": tool-claude-2026, "Plans": claude-pricing }
      - name: "Wolfram|Alpha"
        taskGroup: "math-verification"
        answerMethod: "calculates"
        bestForSchool: "Check solutions to algebra equations with one or more variables."
        freeTier: "Step-by-step solutions require Pro, starting at $5.00 per month."
        citations: "Check a solution by plugging it back into the equation."
        privacyNote: "Wolfram collects information about the query you enter."
        checkedOn: "2026-11-26"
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
    misconceptions:
      "1": "Thinks Wolfram|Alpha handles any subject"
      "2": "Thinks ChatGPT knows the packet from its topic"
    explanation: "Gemini Notebook can use the packet and link to the passages it used. ChatGPT can't check the packet if you give it only the topic. Wolfram|Alpha is for math."
    sources: [tool-notebooklm-2026]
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
    misconceptions:
      "0": "Thinks drafting with AI is allowed"
      "1": "Thinks AI search counts as no AI"
    explanation: "The teacher's rule rules out AI drafts and examples found by AI. Read the chapter and write the reflection yourself to show what you noticed."
    sources: [bloomfield-hills-ai-guidance]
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
    misconceptions:
      "0": "Thinks a search tool solves equations"
      "2": "Thinks a chatbot calculates like a solver"
      "3": "Thinks a notebook tool solves equations"
    explanation: "Wolfram|Alpha solves equations with math rules. Compare its result with the value you found by hand. The other tools search or generate text."
    sources: [wolfram-algebra-examples]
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
terms: ["Rule-based system"]
---

<!-- step: Pick what to check -->

You have ten minutes before class. Pick a tool for your task and decide how you'll check what it gives you.

<!-- step: Compare the tools -->

1. **Pick a job.** Choose **Find a source**. Then switch between three rules a teacher might set for a sample library report.[@bloomfield-hills-ai-guidance]
2. Compare which tools each rule allows and when. On a matching card, read **How to verify**.

<!-- figure -->

<!-- step: Check the answer -->

Each kind of tool needs its own check.

- **Practice questions:** A [chat model](/references/#tool-chatgpt-2026) can write questions on cell division by predicting text that fits your request. [Rules, learned & 3 eras](/fundamentals/f1-rules-learned-eras/) shows how learned patterns shape a reply. Check the questions against your class notes.
- **A passage to cite:** [Gemini Notebook](/references/#tool-notebooklm-2026), once called [NotebookLM](/references/#gemini-notebook-rename), can cite the notes you add. [Perplexity](/references/#tool-perplexity-2026) searches the web and cites pages. Open a citation and find the passage that backs the claim.
- **An algebra answer:** [Wolfram|Alpha](/references/#wolfram-algebra-examples) uses math procedures to solve an equation like `3(x − 2) = 12`. That's the [rule-based](/cheat-sheet/#term-rule-based-system) side from the first Fundamentals lesson. Plug the answer back in and check that both sides equal 12.

<!-- step: Match the assignment -->

Read each assignment's rule before you choose how to do the work.
