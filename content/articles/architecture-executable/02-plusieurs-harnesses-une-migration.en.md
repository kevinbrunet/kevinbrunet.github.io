---
title: "Why I chose Cairn with pi"
slug: "elsa-three-harnesses"
date: 2026-12-29
description: "Modernize takes the lead with Qwen3.8. With Qwen4, several setups finish the migration consistently enough to compare."
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 2
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/02.en.png"
draft: false
---

I asked Qwen3.8-27B to migrate the same Elsa repository fifteen times. I varied the *harness*, the software that organizes the model’s work, provides tools and manages the conversation.

| Across 5 runs per harness | .NET 10, build and 96 tests passed | Also passed the NuGet audit |
|---|---:|---:|
| Modernize | 5 | 4 |
| Cairn with dsh | 3 | 3 |
| dsh alone | 2 | 2 |

Modernize includes a step for fixing vulnerable dependencies. In the fourth run, the NuGet audit still flagged **34 vulnerabilities**. Counting the audit leaves four successes for Modernize and three for Cairn.

## What changed with Qwen4

I then switched from Qwen3.8-27B on llama.cpp to Qwen4-35B-A3B on [Basalt](/en/articles/basalt-vs-llama-cpp/). I kept the task, checks and three hours per run unchanged.

| Median agent runtime, excluding verification | Qwen3.8, 5 runs | Qwen4, 3 runs |
|---|---:|---:|
| Modernize | 141 min | 51 min |
| Cairn with dsh | 168 min | 54 min |

With Qwen4, both setups passed **3 out of 3 runs**, including the audit. I changed the model and server together, so I can measure the time savings without attributing them entirely to Qwen4.

Qwen Code then passed 3 out of 4 runs. OpenCode passed 3 out of 3 after I added automatic restarts, with a median time of 116 minutes. Without that mechanism, an initial run stopped at a question nobody was there to answer.

## What the timings missed

With Modernize, the agent sometimes started editing code while preparing the plan. To make sure the intended workflow actually ran, I had to block writes until a task was open.

With Cairn, I could see what the planner contributed. In the third run, the first agent already had a working build after 30 minutes. Cairn then assigned one agent to fix vulnerable dependencies and another to diagnose the stalled integration tests.

That was the kind of division of labor I’d been looking for on DeepSWE. Both tasks became obvious after the first attempt. I’d have struggled to predict them from a list of 161 projects.

## What settled the choice

Cairn let me replace dsh with pi and keep the same planner. I used [the version of pi that masks older tool outputs](/en/articles/agents-code-44-lignes-benchmark/). On DeepSWE, I’d counted 6 to 14 context compactions per round with pi alone and 1 to 4 with masking.

{{< callout variant="key" label="Choosing a harness" >}}
**Cairn with pi passed all 6 runs with clean NuGet audits and a median time of 32 minutes.** It was the fastest setup I tested on Elsa. I kept it for the next stage.
{{< /callout >}}

What about parallel work? Only one run used it. Most of the time the first agent had already finished.

What had it managed to do in half an hour? In four of the six patches, Entity Framework was still at its original version.

## Sources

- [Elsa 2.12, protocol and results for all 15 runs](/data/architecture-executable/elsa-cve-mtp.txt)
- [Qwen4 on Elsa, traces and measurements](/data/architecture-executable/basalt-qwen4-inkling.txt)
