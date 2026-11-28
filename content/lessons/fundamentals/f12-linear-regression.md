---
# cspell:ignore scikit
id: f12-linear-regression
section: fundamentals
order: 12
title: "Linear regression: fit a line"
status: shipped
predict: "The line rises 1 cm per day. If you raise the last dot, will the line get steeper or flatter?"
predictChoices:
  - label: "Steeper"
    reply: "Raise the day 6 height and compare how much the line rises in a day."
  - label: "Flatter"
    reply: "Raise the day 6 height and see which end of the line moves up."
mechanisms: [linear-regression]
takeaway:
  howItWorks: "Least squares fits a line by making the sum of squared prediction errors as small as possible."
  so: "If one measurement seems off, check how much your prediction changes when you fix it."
  sources: [scikit-learn-ordinary-least-squares]
figure:
  number: "4.30"
  title: "One measurement moves the fit"
  interaction: experiment
  composition: custom
  component: SupervisedDemo
  demo: true
  howItWorks:
    summary: "The browser finds the least-squares line from all four dots whenever a height changes."
    blocks:
      - code: |-
          dx = x - mean(x)
          dy = y - mean(y)
          m = sum(dx × dy)
              / sum(dx²)
          b = mean(y) - m × mean(x)
          fit = b + m × x
          error = sum((y - fit)²)
        lang: text
        caption: "Here x is day and y is height. The line has slope m and intercept b, the predicted height on day zero."
checks:
  - id: f12-check-squared-gap
    type: multiple-choice
    prompt: "A line predicts 5 cm and the dot is at 3 cm. What does that dot add to the squared error?"
    payload: { options: ["−2 cm²", "2 cm²", "4 cm²"], answer: 2 }
    explanation: "The gap is −2 cm. Squaring it gives 4 cm², so a dot below the line adds a positive cost."
    sources: [scikit-learn-ordinary-least-squares]
  - id: f12-check-line-choice
    type: multiple-choice
    prompt: "Three lines on the same data have squared error totals of 7, 10 and 14. Which is best by the least-squares rule?"
    payload: { options: ["The line with 7", "The line with 10", "The line with 14"], answer: 0 }
    explanation: "Least squares compares totals and picks the smallest. A middle or higher total means more squared error."
    sources: [scikit-learn-ordinary-least-squares]
sources: [scikit-learn-ordinary-least-squares]
---

<!-- step: Read a line as a prediction -->

Suppose you measure a seedling every two days. You want a simple way to estimate its height between visits. Each dot below is one made-up measurement. Reading the height off the line gives the model's estimate for that day.

Linear regression fits a straight line. The slope says how many centimeters the estimate changes in one day. To choose the line, least squares subtracts the predicted height from each measured height, squares each gap and adds them up. A gap of 3 centimeters adds 9 square centimeters to the total. The rule picks the line with the smallest total. [@scikit-learn-ordinary-least-squares]

<!-- step: Square one gap -->

In a made-up garden, a dot measures 6 cm and a line predicts 9 cm. For that dot the line pays (6 − 9)² = 9 cm². Add a cost for each dot, then compare the totals to choose a line. [@scikit-learn-ordinary-least-squares]

<!-- step: Change a measurement -->

Set **Day 6 height** to 12 cm. The dashed gaps show where the new fit misses the dots. Open **Values on the plot** to compare measured and predicted heights for each day.

<!-- figure -->
