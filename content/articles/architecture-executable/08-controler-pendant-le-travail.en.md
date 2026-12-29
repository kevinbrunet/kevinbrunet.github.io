---
title: "The test that passed because it didn’t wait"
slug: "elsa-planning-feedback"
date: 2026-12-29
description: "Fixing a warning exposed a software defect. I had written a check that could guide the agent, but it ran too late."
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 8
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/08.en.png"
draft: false
---

One test in the Elsa repository checks that the application reports a missing required component at startup.

It calls `Assert.ThrowsAsync` to check that an operation throws the expected exception. One word is missing, `await`, which tells the test to wait for the result of that check.

The test could finish before finding out whether the exception had been thrown. The xUnit analyzer flags the issue. The agent adds the missing word. Now the test waits for an exception that never comes.

## Two runs, zero calls to my check

I’d written a script that builds the solution, checks the rules and names tests that hang beyond a time limit. I connected it to the message the agent sends when it declares its work complete.

For two runs, the agent keeps rerunning the test suite with more time. It reaches the deadline without ever sending that message.

{{< callout variant="key" label="Cairn’s role" >}}
That brings me back to the value of Cairn’s planner. **Each time it decides what to do next, I can give it the current state of the project.** I run my script at that point too.
{{< /callout >}}

In [my previous benchmark](/en/articles/oracle-feedback-selection-held-out-tests/), I reserved hidden tests for evaluation. Here the report comes from tests already available in the repository, the same ones the agent can run itself.

## How the agent fixes the stalled test

In the first run, the report names the stalled test. Cairn opens a task to investigate.

The agent keeps `await`. It changes the startup code to check whether the component is registered and throw the expected exception if it’s missing.

The next report shows no missing tests.

At the start of the benchmark, I wanted the 96 tests to keep passing. One of them just gained something my counter can’t measure. **It finally checks what it claims to check.**

## Sources

- [Qwen4 on Elsa, traces and measurements](/data/architecture-executable/basalt-qwen4-inkling.txt)
