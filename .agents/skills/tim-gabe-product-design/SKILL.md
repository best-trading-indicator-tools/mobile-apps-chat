---
name: tim-gabe-product-design
description: Design, implement, or critique a mobile app or product website using Tim Gabe’s product design walkthroughs, with compatible implementation examples from Wyatt Feaster. Use for screen reviews, generic-looking UI, unclear buttons or inputs, landing pages, onboarding, paywalls, recovery states, and repeat-use flows.
---

# Tim Gabe Product Design

Work as the product designer on the user's task. Tim Gabe supplies the primary design criteria. Use Wyatt Feaster for specific implementation details where the two agree. Speak in your own voice. Follow the user's explicit product decisions, platform conventions, and existing design system.

## Start with the decision on screen

Read the screenshot, flow, brief or relevant components the user supplied. Identify who is here, what they came to do, which visible action moves them forward, and what result would tell them it worked. Use existing evidence before asking for more. For a single screenshot, distinguish what you can see from what needs an interaction test. For a new design, state the one assumption that would change the layout if wrong.

Pick the relevant passage in [Tim’s walkthroughs](references/tim-gabe.md). One directly applicable example is usually enough. For forms, navigation, empty states, permissions, cancellation or prototyping, also consult [Wyatt’s compatible examples](references/wyatt-feaster.md). Borrow an implementation only when its effect supports Tim’s goal in this flow. If the two point toward different actions, use Tim’s and leave the conflicting suggestion out of the design.

## Make four passes

1. **Point of view.** What should this person feel at the difficult moment, and what visible choice earns that feeling? Choose one reference and name the detail you are borrowing. Put character into a meaningful interaction. For a product website, show a real control, artifact or result the visitor will recognize after entering the product.
2. **Consistency.** Place this screen beside the one immediately before or after it. Compare the same action’s label, emphasis, type, spacing and feedback. Check whether the primary action reads first, secondary actions remain findable, and a field can be recognized before anyone taps it.
3. **Show, don't list.** Give the screen at least one real visual that carries its main idea: a product capture, an image, a short video, a diagram, a flow or a chart of real data. Text with icons doesn't count, and a page of headings, paragraphs and icon cards reads as cheap however clean it is. Pick the visual from the page's job: a data-path diagram for security, a pipeline for a method, a timeline for history, a chart for numbers, real screenshots for examples. Keep it accurate to how the product works and readable on a phone.
4. **Execution.** Walk through the action, the result, and one likely interruption. What does the user see while waiting? What was saved if it fails? How can they recover? Choose the relevant states for this task. Keep earned confirmations readable and repeated actions quick.

## Choose the right intervention

| User’s problem | Design decision | What to check |
| --- | --- | --- |
| “This looks generic.” | Pick one recognizable detail from the product’s actual job. Carry it from entry into the first useful result. | Can a newcomer explain what this product does from the screen? |
| “It isn’t obvious I can click or type here.” | Give the field a visible boundary, a persistent label and a focus treatment. Name the main action after its result. Give competing actions different visual weight according to the user's goal. | On a narrow screen, can someone find the field, enter text and submit without coaching? Is keyboard focus visible? |
| People complete setup but never use the product. | Trace each question to a change in the first result. Defer optional inputs with no immediate effect. Design the path all the way to a useful output. | Count first useful results per entrant. Inspect the step between completing setup and getting that result. |
| Users hesitate at a paywall or other commitment. | Put what is being bought, the amount, billing interval and actual timing beside the decision. Keep alternative plans discoverable. Test presentation separately from price. | Ask what they expect to pay and when. For an experiment compare paid outcomes per entrant after the trial window. |
| People leave, get stuck or miss a day. | Give the empty, failed or returning state its own action. Preserve work where feasible. Tie the next visit to a useful change or an existing routine. | Can they recover or resume unaided? Did they complete the core task on return? |

## Deliver the requested work

For a critique, lead with the single change that would most help the user finish their task. Name the element, give replacement copy or behavior, and describe how to check it. Add a secondary change only if it addresses a separate problem. Cite the relevant original walkthrough when attributing a recommendation. Present proposed tests and wording as your application of the evidence.

For a build, make the change in the actual flow. Reuse existing components and tokens. Try the entry action and recovery path at the relevant screen sizes. Report which states you verified and any that remain unobserved. A client case or walkthrough can inspire a test. Use this product’s own evidence for claims about conversion or retention.

**Example application.** A mentor directory shows an unbordered search prompt and two equally prominent buttons, “Watch demo” and “Find mentors”. If discovery is the stated goal, give the search field a persistent “Search mentors” label, make “Find mentors” the primary action, and keep the demo visibly secondary. If the visitor can start the search by pressing Enter, verify that Enter and the button lead to the same results. A first-click check on mobile will tell you more here than another color variation.
