---
title: "Should we plan before understanding the problem?"
slug: "planning-before-or-after-exploration"
date: 2026-12-04
description: "Plans, workers and delegation: what the model needs to discover before it can organize work effectively."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["agentic-ai"]
series: ["qwen-dsh-benchmark"]
series_order: 5
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/05.en.png"
draft: false
---

Asking for a plan before coding seems reasonable. But to break down a change properly, the model first needs to know where it belongs, what the code already does and what difficulties will arise.

In my trials, I sometimes asked the model to organize work before giving it the means to understand it. I therefore tried the reverse order: let an agent start, then organize what comes next based on what it had actually discovered.

## 3 ways of organizing the same request

A worker is an agent working on the repository. The Planner, or orchestrator, gives it an objective, reads its report and decides what happens next.

| Arrangement tested | How work proceeds |
|---|---|
| **Experimental reasoning graph** | The Planner assigns tasks to workers and retains questions, claims and evidence in a graph. It reorganizes subsequent work based on their results. |
| **Task-loop** | An orchestrator chains workers based on their reports, without maintaining a graph. Variants impose stages or allow a free breakdown. |
| **Task-loop, first worker** | An agent starts on the entire request for about **20 minutes**, before the orchestrator intervenes. The orchestrator then decides how to proceed and how much time to give subsequent workers. |

In the last variant, already modified files remain available. The plan builds on initial work: what works, what is blocked and what still needs checking.

**Starting to act also helps discover what needs planning.**

## What these arrangements produce

| Arrangement | Validated out of 20 | On the first attempt |
|---|---:|---:|
| Graph with evidence, q8 cache | 12 | 7 |
| Graph with evidence, q4 cache | 14 | 9 |
| Task-loop first worker, q8 cache | 16 | 7 |
| Single agent with recovery, q8 cache | 15 | 13 |

Task-loop reaches 16 delivered tasks with up to 4 attempts. But the single agent with recovery delivers 15, including **13 on the first attempt, against 7 for task-loop**. The arrangement achieves a good total without showing that it solves requests more reliably from the outset.

Acting before planning remains an interesting avenue. This comparison does not establish that it caused the score: variants also change handoffs, contexts and restarts, and their final difference remains within the benchmark's uncertainty.

## Letting the Planner choose time was insufficient

Workers limited to 10 minutes could spend most of their time exploring, then have to report just before producing a useful change.

I therefore let the Planner choose the duration itself:

| Graph variant | Tasks delivered out of 20 | On the first attempt |
|---|---:|---:|
| Staged breakdown, without freely choosing duration | **11** | **6** |
| Planner allowed to choose duration | **10** | **6** |

This additional freedom does not improve the observed results.

The problem therefore goes beyond a badly set timer. Choosing time requires understanding the work. Breaking down a feature requires finding boundaries that allow something coherent to be implemented and checked.

The subsequent experiment on [attempt duration](/en/articles/oracle-feedback-selection-held-out-tests/) sheds light on this cost: across 48 attempts by a single agent with recovery, **no patch passes at 10 minutes, against 18 at 30 minutes and 26 at 45 minutes**. An extra 15 minutes adds only 2 successes. Extending beyond an hour adds none. The best estimated return is at 45 minutes. Rounds using MTP use an equivalent clock without MTP to compare durations. The measurement concerns complete attempts, rather than a worker's subtasks. It shows why repeatedly starting very short attempts can consume the budget without allowing time to finish.

## Planning requires knowing something about the repository

I also tested the Planner alone, with and without a code inventory. Without that inventory, its plans mention **2 files out of the 75 changed by reference solutions**. With the inventory and inspection tools, they mention **53 out of 75**.

Plans that say little about the relevant files become tasks able to identify specific places to intervene. This does not yet prove the changes will succeed: the plans are not executed in this experiment. But it shows how much available information changes the relevance of the breakdown.

An initial period of work can provide more than an inventory: the model encounters errors, discovers interactions and tests an initial approach. These are the elements I wanted to give the Planner before asking it to distribute the remaining work.

## The harness organizes, but can the model delegate?

We also gave the model a branching tree and Team mode tools. In several targeted trials, it works alone despite their presence. A more direct instruction triggers a working exploration fork, then the parent handles the rest itself.

The plugins therefore impose some coordination the model does not initiate spontaneously: start a worker, stop it, retrieve its report and request the next step. This is useful emulation for testing handoffs. It does not automatically give the model the ability to choose a good decomposition.

This echoes the [Code Mode problem in the previous article](/en/articles/code-mode-tool-not-skill/): **giving the model a tool does not give it the skill to use it efficiently**. Here, it must recognize what deserves delegation, define a coherent task, transfer the right context and evaluate the result. These choices probably require deeper learning than a prompt instruction. Specific training in planning and delegation therefore seems necessary to fully exploit these tools, although this benchmark does not measure its effect.

## What this sample allows us to say

Our tasks are bounded fixes and additions to existing code. On this ground, the arrangements tested established no clear gain over a sufficiently equipped single agent.

2 explanations remain open: the model still handles planning and delegation poorly, but these tasks may also offer too little benefit from decomposition to repay its cost. On a bounded fix or addition that fits in context, an agent can keep the thread alone.

A migration from .NET Framework 4.8 to .NET 10 poses another question: how do we track changes, their dependencies and checks across a longer undertaking? Organization may then maintain continuity beyond a one-off intervention. We will examine that in another benchmark.

The finding therefore concerns these 20 tasks and the arrangements tested. Duration measurements add a concrete point: work needs enough time to finish, and changing the breakdown or timer does not make an arrangement effective by itself. To understand when planning and delegation become useful, we must also consider the nature of the work.

{{< pullquote >}}
The value of a plan depends on the work to do, what the model knows about it and its ability to organize it. These 20 tasks provide an initial result, not a rule for every undertaking.
{{< /pullquote >}}

## Sources

- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Benchmark journal: documentary excerpts](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Duration measurements: protocol, equivalent clock and three-round results](/data/qwen-dsh-benchmark/duree-des-essais.txt)
