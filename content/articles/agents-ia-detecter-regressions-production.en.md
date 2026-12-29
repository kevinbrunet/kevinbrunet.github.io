---
title: "Only 12% are very confident their team can quickly spot AI agent regressions"
seo_title: "AI agent regressions in production: only 12% are very confident"
slug: "detecting-ai-agent-regressions-in-production"
date: 2026-12-29
description: "How can teams catch an error before users do when the automated judge has already approved the result?"
categories: ["Artificial intelligence", "Software engineering"]
tags: ["ai-evaluation-evals", "ai-reliability"]
collection: "SYSTÈMES"
cover: "/images/articles/agents-ia-detecter-regressions-production.en.png"
draft: false
---

**Only 12% of respondents** to [LangChain’s State of Agent Engineering survey](https://www.langchain.com/state-of-agent-engineering?report=2027) are very confident their team would quickly spot a significant drop in agent quality in production. Yet 87% of teams evaluate their AI agents.

How do teams use production data? Mostly to improve agent instructions and tools or to investigate why a run failed. **Only 31% of respondents say they use it to detect regressions.**

When users report an error, they tell the team where to look and often what should have happened. Catching it before they do means being able to spot a wrong result among the runs the system marked as successful.

## Where teams agree on agent evaluation

Anthropic, Spotify and StrongDM describe different practices, but they share a principle. **When you give an agent a task, decide up front how you’ll judge the result.**

- At **Anthropic**, domain experts and product teams design most evaluation tasks.
- At **Spotify**, once the automated code checks finish, a model compares the changes with the original request. It can flag changes that go beyond what the user asked for, even when the tests pass.
- At **StrongDM**, scenarios capture the entire user journey. The team often keeps them outside the repository the agent modifies.

Those choices determine which errors a team can catch. That’s the central question in [my work on oracle reliability](/en/articles/who-checks-oracle/). An oracle is the mechanism that decides whether a result is acceptable.

## Who checks the results that pass?

LangChain reports that 70% of respondents use a language model to judge their agents’ output and 56% of teams involve domain experts in evaluations. Anthropic recommends regularly comparing model judgments with those of experts.

I think the choice of cases to review is critical to detecting regressions. If experts only see the cases the judge flags, how will they discover the errors it missed?

I’d also give them **a sample of accepted results** to review without showing them the judge’s verdict. Disagreements would help identify which criteria need clarification and which errors to turn into new tests.

## How do you know the fix holds up?

An error discovered in production makes a good test case. But if the team uses it to develop the fix, it needs other cases to see whether the agent now handles that kind of problem more reliably.

This is where StrongDM’s idea of holding out scenarios comes in. In [my work on coding agents](/en/articles/oracle-feedback-selection-held-out-tests/), I reserve some tests for the final evaluation. The agent never sees them as it works, and I don’t use them to select its best solution.

For a production agent, I’d set aside some of the cases the experts identified to compare the two versions. I’d look first at **cases the old version got right and the new one gets wrong**. A higher average score can hide those regressions.

## How far back does the error go?

Once an expert spots a flaw in the judge’s criteria, how do you find earlier decisions made using those same criteria?

That’s the question I explore in my work on [chains of evidence](/en/articles/workflow-chaine-de-preuves/). I use the term *Evidence Plane* for the part of the system that links each decision to the result under review, the rule applied, the evaluator version and its verdict. Those links make it possible to find and reassess the affected cases.

To track a team’s progress, I’d ask two questions about confirmed regressions. **What share did the team catch before users did? How much time elapsed between the earliest known error and detection?**

{{< closing-question label="For your next production review" >}}
Which of the errors your users reported in recent months could you catch today without their help?
{{< /closing-question >}}

## Sources

- LangChain, [*2027 State of Agent Engineering*](https://www.langchain.com/state-of-agent-engineering?report=2027).
- Anthropic, [*Demystifying evals for AI agents*](https://www.anthropic.com/research/demystifying-evals-for-ai-agents).
- Spotify Engineering, [*Background Coding Agents: Predictable Results Through Strong Feedback Loops*](https://www.engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3).
- Justin McCarthy, StrongDM, [*Software Factories and the Agentic Moment*](https://factory.strongdm.ai/).
- TLDR AI, [December 23, 2026 edition](https://ai.tldr.tech/p/2026-12-23-tldr-ai).
