---
title: "20 tasks, one local model: the benchmark protocol"
slug: "local-qwen-benchmark-protocol"
date: 2026-12-04
description: "A 20-task DeepSWE protocol to compare harnesses, context, tools and settings around local Qwen."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["ai-evaluation-evals"]
series: ["qwen-dsh-benchmark"]
series_order: 1
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/01.en.png"
draft: false
---

How can a harness help a coding model perform at its best? That is the question I wanted to explore by giving local Qwen development requests.

The harness organizes its work: it presents tools, manages the conversation and decides how to proceed when context runs short or a response is interrupted. It can also ask the model to make a plan or distribute work among several agents.

These choices promise to help the model. I wanted to measure which ones actually let it finish more tasks, and at what cost in time and resources.

## Changing existing code

I used DeepSWE v1.1, a benchmark that asks agents to work in real software repositories. Tasks involve fixes and feature additions: accepting field aliases in a library, supporting HTML, providing asynchronous completion or extending an interpreter's syntax.

The agent must understand the existing implementation, find where to intervene, change the code and check the result. The new feature must work while preserving existing behavior.

This provides concrete ground for observing where it makes progress and where it loses time. Does it have the information it needs? Does it spend too long exploring? Does its plan help it produce something? Can it resume interrupted work?

## Comparing ways of putting the model to work

The main model is Qwen3.8-27B, running locally on an RTX 5090. I also tested Qwen3.8 Flash-Next, particularly to compare native tools with Code Mode using a second model. Being larger, it also uses the machine's memory and CPU, making it slower in this configuration. It appears in some experiments, while the 27B provides the thread running through the series.

The machine gives the experiment its practical boundaries: its memory and speed determine how much work we can ask it to do.

I compared DeepSeek Harness, or dsh, with Qwen Code, then tried different ways of organizing the work and configuring the model.

The questions are easy to state. Does a larger conversation help more than splitting work among agents? Does the model use tools better when it can compose them in a program? Is it better to ask for a plan immediately or let it start working? What do we gain by allowing it to continue after a truncated response?

These are the families of experiments explored:

| Experiment | How it works |
|---|---|
| **dsh and Qwen Code** | Put the same model to work in 2 harnesses, which present tools and manage its conversation differently. |
| **Context size and compaction** | Give the model more space to retain its exchanges, then observe how each harness removes or summarizes information when space runs short. |
| **Code Mode** | Let the model write a program that chains tool calls, runs them in parallel and filters their results before returning them. |
| **Mstar** | Make a documented working method available to the model, then explicitly ask it to follow its procedures. |
| **Worker loop and experimental reasoning graph** | Have successive agents work on the same repository, handing off reports or using a graph that retains questions, claims and evidence. |
| **Planning, question trees and delegation** | Ask the model to break down the work, before or after initial exploration, and allow it to delegate some investigations to other agents. |
| **Critical review and evidence register** | Add a stage that checks the agent's claims against observations and tests to establish what is actually finished. |
| **Recovery after truncation** | Detect a response interrupted by its length limit and restart the model so it continues instead of abandoning the entire attempt. |
| **q8/q4 KV cache** | Reduce the precision of intermediate data retained for the conversation to lower memory use, while checking the effect on success. |
| **Multi Token Prediction, MTP** | Propose several tokens ahead, then verify them together to speed up generation. |

A worker is an agent responsible for part of the work. Depending on the arrangement, it passes a report to the next worker or records its findings in the graph. Some approaches were tested in campaigns covering all 20 tasks, others in targeted trials. Planning-only and MTP speed tests examine a specific capability without directly measuring delivery of a coding task.

The guiding principle is to repeat the same requests and observe what the harness changes about solving them.

## 20 tasks to make more comparisons possible

Each attempt has a maximum of 1 hour. Each configuration may try a task up to 4 times, stopping at the first success.

Across 20 tasks, that already represents a ceiling of 80 hours of problem solving for a single harness. Repeating this on DeepSWE's 113 tasks, then on every variant, would have severely limited the number of experiments possible. I therefore selected 20 tasks to compare several approaches with the available machine.

Each new attempt starts from the same initial repository state, without changes or diagnostics from the previous attempt. This lets us observe what several chances offer a configuration. Within an attempt, however, agents can share modified code and pass information to each other: that is precisely one of the arrangements being tested.

## Judging the code produced

The agent can run available tests while working. At the end, its patch goes to a separate verifier, with tests that were not supplied to it.

These checks examine the requested behavior and regressions. The verdict accepts the proposal, rejects it or reports that verification could not be completed.

Code left in the repository is evaluated even if the agent reaches its time limit. What counts is the result produced. An agent may have finished a fix before it has finished describing it.

## Measuring success and the path to it

I first look at how many tasks pass on the first attempt, then how many pass when further attempts are allowed. A configuration can achieve good final coverage while requiring more restarts.

Time, resources consumed and traces then explain that result. They show whether the agent spent its hour implementing, rereading the repository, filling out a method or summarizing its conversation. Memory and generation speed experiments complement this investigation by examining how to use the same machine better.

Over successive campaigns, I changed tools and instructions, then repeated the measurements. This series describes what these experiments taught me about harnesses and how the model uses them.

The first lesson came with a particularly encouraging run of successes. **I had changed something. I still needed to find out whether that was actually what improved the results.**

## Sources

- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Benchmark journal: documentary excerpts](/data/qwen-dsh-benchmark/journal-extraits.txt)
