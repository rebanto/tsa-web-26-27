---
id: t1-tool-guide
section: tools
order: 1
title: "Tool Guide & Model Matchmaker"
status: draft
takeaway:
  howItWorks: "A language model predicts text, a search tool gives the model sources to read and cite, and a solver calculates an answer."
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
        bestForSchool: "Study from class PDFs or notes. Personal access requires being above your local age of consent, and some features are 18+. School accounts can be used at any age when a Workspace for Education admin enables access."
        freeTier: "Check your account for plan limits."
        citations: "Links to your sources inline."
        privacyNote: "On personal accounts, Google uses notebook content to directly train its foundational models only if you give feedback. People review feedback, which Google keeps for up to 3 years. For Workspace and Education accounts covered by Google's Workspace protections, uploads, chats and outputs are excluded from human review and model improvement."
        checkedOn: "2026-11-22"
      - name: "Perplexity"
        taskGroup: "cited-search"
        answerMethod: "looks-up-with-citations"
        bestForSchool: "Find web sources for a research question. Ages 13 and up. A parent or guardian must accept the terms for users below the local age of majority."
        freeTier: "Basic searches, 3 Pro Searches per day, and 1 Research query per month."
        citations: "Searches the web and links to sources inline."
        privacyNote: "Free, Pro and Max have AI Data Retention on by default. Turn it off in Settings under Preferences to opt out of training on new activity."
        checkedOn: "2026-11-22"
      - name: "ChatGPT (OpenAI)"
        taskGroup: "general-chat"
        answerMethod: "generates"
        bestForSchool: "Generate practice questions from a topic. The minimum age is 13 or your country's required age to consent. Under 18 requires parent or guardian permission."
        freeTier: "ChatGPT Free is a personal plan."
        citations: "Check factual claims against the original source."
        privacyNote: "Training data sharing is on by default in personal Free, Plus and Pro workspaces. Turn off “Improve the model for everyone” in Data Controls."
        checkedOn: "2026-11-22"
      - name: "Claude (Anthropic)"
        taskGroup: "general-chat"
        answerMethod: "generates"
        bestForSchool: "Generate ideas for an outline if you can use a personal account. The minimum age is 18, or higher if local rules require it, so most high-school students can't use one."
        freeTier: "Check Anthropic for plan limits."
        citations: "Check factual claims against the original source."
        privacyNote: "Anthropic may train on personal chats unless you opt out in account settings. Feedback and material flagged for safety review are exceptions."
        checkedOn: "2026-11-22"
      - name: "Wolfram|Alpha"
        taskGroup: "math-verification"
        answerMethod: "calculates"
        bestForSchool: "Check solutions to algebra equations with one or more variables."
        freeTier: "Step-by-step solutions require Pro, starting at $5.00 per month."
        citations: "Check a solution by plugging it back into the equation."
        privacyNote: "—"
        checkedOn: "2026-11-22"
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
  - tool-perplexity-2026
  - perplexity-terms
  - perplexity-data-collection
  - perplexity-plans
  - tool-chatgpt-2026
  - openai-terms
  - openai-data-controls
  - tool-claude-2026
  - tool-wolframalpha-2026
  - wolfram-algebra-examples
  - bloomfield-hills-ai-guidance
terms: ["Rule-based system", "Confidence calibration"]
---

<!-- agent draft (Codex), 2026-11-22: a teammate reviews and edits before shipping -->

You have ten minutes before class. Do you need ideas for a study question, a page you can cite, or a way to check the value of *x*? Write down what you'd accept as proof before you pick a tool.

Say you're making practice cards on cell division. A [chat model](https://openai.com/index/how-should-ai-systems-behave/) can write sample questions by predicting what text fits your request. In [Rules, learned & three eras](/fundamentals/f1-rules-learned-eras/), you saw how learned patterns can shape a reply. A question can sound like something your teacher would ask and still miss what the class covered.

If you need to point to a page, give the model something to read. [Gemini Notebook](https://support.google.com/gemininotebook/answer/16164461), the tool once called [NotebookLM](https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/), can cite the notes you add. A web search tool such as [Perplexity](https://www.perplexity.ai/hub) finds web pages for the model to read and cite. Open a citation and see whether the page actually says what the answer says.

For algebra, you can check `3(x − 2) = 12` a different way. [Wolfram|Alpha](https://www.wolframalpha.com/examples/mathematics/algebra) calculates a solution. Try plugging that value back into the equation. If both sides come out to 12, you can see why it works. That's the rules side of the idea from F1.

If the assignment asks for your own reaction to a chapter without AI, start with the chapter. Pick a line that made you pause and write down why. Before you choose a tool in the Matchmaker, check what the assignment allows and what you'd use to verify the answer.
