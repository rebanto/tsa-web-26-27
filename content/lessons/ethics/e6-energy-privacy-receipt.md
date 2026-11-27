---
id: e6-energy-privacy-receipt
section: ethics
order: 6
title: "The energy & privacy receipt"
status: shipped
# cspell:ignore Luccioni Jernite Strubell Delavande Elsworth AnimateDiff denoising gridline gridlines
predict: "One text answer, one generated image, one short generated video: which takes the most electricity?"
predictChoices:
  - label: "The text answer"
    reply: "Long answers can add up. On the receipt, compare the text lines with the image and video lines."
  - label: "The image"
    reply: "Find the image line, then check where the video line starts and ends."
  - label: "The short video"
    reply: "Find the video line and read what each end of it measured."
  - label: "About the same"
    reply: "Watch the scale under the lines: each gridline is 10 times the one before."
takeaway:
  howItWorks: "A text model takes one pass for each new token, a video model refines a whole clip over many passes, and chats used for training become examples a model learns from."
  so: "Before you generate, ask whether you need it, and before you paste, check which account you're signed in with and what it keeps."
  sources: [luccioni-2024-power-hungry, delavande-2025-video-energy, gemini-apps-privacy-hub, openai-data-controls]
because: [next-token-probability, learning-from-data]
figure:
  number: "4.16"
  title: "Receipt: energy per use and what happens to a chat"
  interaction: compare
  composition: custom
  component: E6Receipt
  demo: false
  howItWorks:
    summary: "Every number on the receipt is one a source printed. The only change is the unit."
    blocks:
      - text: "Luccioni and colleagues report kilowatt-hours (kWh) per 1,000 uses. One kWh is 1,000 Wh, so the same number is the watt-hours for one use."
      - code: "text:  0.047 kWh per 1,000 = 47 Wh per 1,000 = 0.047 Wh each\nimage: 2.907 kWh per 1,000 = 2,907 Wh per 1,000 = 2.907 Wh each\nleast efficient image model: 11.49 kWh per 1,000 = 11.49 Wh each\nphone charge: 0.022 kWh = 22 Wh"
        lang: text
        caption: "Table 2 and section 4.1 of Luccioni, Jernite and Strubell (2024)."
      - code: "lightest:  0.115 + 0.016 + 0.008 ≈ 0.14 Wh\nheaviest:  359.7 + 35.6 + 19.8 = 415.1 Wh"
        lang: text
        caption: "The video line uses the paper's own totals (0.14 Wh and \"over 415 Wh\"). These sums of its Table 4 (GPU + CPU + memory) agree."
      - text: "Google's 0.10 and 0.24 Wh are its two published methods for the same median prompt, not a range we worked out. The scale is logarithmic: positions use log₁₀ of the value, so 0.01 to 1,000 Wh fits on a phone screen."
  config: {}
checks:
  - id: e6-ruling-slide-images
    type: ruling
    theme: environment
    prompt: "Your club wants a generated picture on every slide of a 20-slide talk. What should the club decide?"
    payload:
      options:
        - "Go ahead: one picture uses a small amount of energy"
        - "Generate only the pictures you can't find or make another way"
        - "Use photos and drawings you have the rights to, and no generated pictures"
      newEvidence: "The 2024 study ran open image models on one cloud GPU: about 2.9 Wh per image on average, and 11.49 Wh for the least efficient model. Google's published per-prompt figure covers text prompts only, so it says nothing about pictures."
    explanation: "Weigh what the pictures add to the talk against a cost that's small for one picture but has no published number for the tool you'd use. Ask whether anyone can check the number, and whether the audience should know which pictures were generated."
    sources: [luccioni-2024-power-hungry, elsworth-2025-gemini-energy]
    outcome: "There's no ruling to look up here, only evidence. In the 2024 study, image generation used the most energy of the ten tasks measured, on average over 60 times more than text generation. The researchers say their study is not representative of all deployment contexts."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "Even the least efficient model in the study used about half a phone charge per picture, so a limit can feel symbolic. But the same choice is made by many people every day, and the company behind your tool may publish no figure you could check."
  - id: e6-ruling-essay-account
    type: ruling
    theme: privacy
    prompt: "You want AI feedback on a personal essay about your family. Which account should you use?"
    payload:
      options:
        - "My personal account, with training turned off"
        - "My school account, under the school's terms"
        - "No AI tool: ask a teacher or classmate"
      newEvidence: "With History off, a personal Gemini account still keeps chats for about two months, and a chat a reviewer saw for up to three years. Gemini for Education says school data isn't reviewed by people or used for training, but your school's admins set how long chats are kept."
    explanation: "Think about who could read the essay, how long it's kept, who decides that, and whether the family members in it agreed to have their story shared."
    sources: [gemini-apps-privacy-hub, gemini-for-education, workspace-gemini-privacy-hub, openai-data-controls, openai-temporary-chat]
    outcome: "What the pages said on Nov. 24, 2026: ChatGPT uses Free accounts' chats for training by default and lets you turn that off, and doesn't train on Edu workspaces by default. Google says Gemini for Education data isn't human reviewed or used to train AI models. Google's Gemini privacy page and OpenAI's data controls page had each been updated within the day before."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "Your school admins decide how long to keep chats on a school account. In a managed ChatGPT workspace, you can't delete the account yourself. A personal account lets you delete your own history, though a copy a reviewer saw can be kept longer."
sources: [luccioni-2024-power-hungry, elsworth-2025-gemini-energy, google-gemini-energy-blog-2025, delavande-2025-video-energy, gemini-apps-privacy-hub, gemini-for-education, workspace-gemini-privacy-hub, openai-data-controls, openai-temporary-chat]
terms: ["Five Ethical Lenses"]
---

<!-- step: Two costs you can't see -->

Online AI services can run in data centers.[@luccioni-2024-power-hungry] Whoever runs your account sets the rules for storing your chats. The receipt lists energy and privacy details, with a source and a date on each line.

<!-- step: Read the receipt -->

1. **Energy:** highlight a task and compare its line with the phone charge.
2. **Open a line to read what it measured.** An outside study and a company's own claim don't measure the same thing.
3. **Your data:** switch between a personal and a school account.

<!-- figure -->

<!-- step: Why a video costs more than a sentence -->

A language model writes one token at a time. Each new token is another pass through the model, with everything so far fed back in. So a longer answer takes more passes.[@luccioni-2024-power-hungry]

That's the next-word step from [Tokens, next word & hallucinations](/fundamentals/f3-tokens-next-word/), repeated.

Video generators usually refine the whole clip over dozens of denoising steps. Each step cleans up the clip a little more.[@delavande-2025-video-energy]

In one study, doubling a clip's frames roughly quadrupled the computing. Each extra denoising step added the same fixed amount.[@delavande-2025-video-energy]

Google reports 0.24 watt-hours (Wh) for its median text prompt. It says no independent third party has verified that number.[@google-gemini-energy-blog-2025]

<!-- step: Where your chats go -->

When a company trains on your chats, they become examples a model learns from. That's like the labeled headlines in [Train & break a classifier](/fundamentals/f2-train-and-break/). Whether it happens depends on the account and its settings.[@openai-data-controls]

Google says it keeps new chats for about two months on personal Gemini accounts, even with History off.[@gemini-apps-privacy-hub] These pages change, so the receipt dates every line. Weigh what to paste with the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses).
