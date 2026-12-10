---
title: "When code takes a minute, expertise makes the difference"
seo_title: "Coding agents: benchmarking context-mode, rtk and observation masking"
slug: "agents-code-44-lignes-benchmark"
date: 2026-12-10
description: "Reducing pi’s compactions: two published extensions, then 44 lines of observation masking. A benchmark shows which approach meets the need."
categories: ["Artificial intelligence", "Software architecture"]
tags: ["ai-evaluation-evals", "ai-systems-harness-engineering"]
collection: "ARCHITECTURE"
cover: "/images/articles/agents-code-44-lignes-benchmark.en.png"
draft: false
---

My agent has a limited context window: it cannot keep every file it reads and every test result indefinitely. When that window fills up, pi pauses to summarize the conversation and make room. This compaction takes time and can lose useful information. I want it to happen less often.

The idea seems simple: let less text in, so the window takes longer to fill. Two extensions target tool outputs.

With [context-mode](https://github.com/mksglu/context-mode), commands run separately and their complete outputs stay in a local index. The agent receives a short result and can search for the details it needs. The promise: keep large outputs out of the conversation while leaving them accessible.

With [pi-rtk-optimizer](https://github.com/MasuRii/pi-rtk-optimizer), commands go through rtk, which filters and condenses their outputs. The extension also shortens oversized results. The promise: remove noise while preserving information the agent can act on.

These approaches address a real problem. I want to know whether they reduce compactions on my model and tasks without getting in the agent’s way.

I also test another approach: keep recent outputs with their details and original format, then mask older ones. Claude writes the extension in about a minute. It is 44 lines long.

**The minute of coding was not the challenge. The challenge was knowing which lines to ask Claude for, and why.**

A well-known extension offers an approach to try. The benchmark tells me whether its mechanism meets my need.

I compared the four modes on 20 DeepSWE tasks, with test-based validation.

Qwen4-35B-A3B runs locally with Basalt on an RTX 5090. Budget: 45 minutes per attempt, up to 4 attempts per task, stopping at the first success.

Pi alone, context-mode, rtk and masking: 3 rounds each, for 12 rounds in total.

Averages per round. Ranges show variation between rounds.

| Mode | Delivered out of 20 | Time per round | Median conversation peak | Compactions per round | € per delivered task |
|---|---:|---:|---:|---:|---:|
| pi alone | 16.7 | 3.25 h | 79–96k | 6–14 | €0.74 |
| pi + context-mode | 16.0 | 3.90 h | 88–109k | 9–17 | €1.06 |
| pi + rtk | 17.3 | 3.42 h | 84–85k | 6–8 | €0.75 |
| pi + masking | 18.0 | 2.73 h | 56–66k | 1–4 | €0.81 |

**Pi alone** delivers between 16 and 18 tasks per round.

**Context-mode** keeps complete outputs elsewhere, but here it reduces neither conversation size nor compactions, while taking longer on average.

**Rtk** filters about 60 commands per attempt, but its compaction count stays close to pi alone.

**Masking** is the only mode that clearly reduces conversation size and the need for compaction.

**The change is clear: a median conversation peak of 56–66k tokens with masking, versus 79–96k without it.** Compactions drop from **6–14 to just 1–4 per round**. The share of attempts exceeding 100k tokens falls from 38% to 10%.

Masking also achieves the highest average delivery score: 18.0 tasks out of 20, versus 16.7 for pi alone.

To understand this result, we need to start with the limit pi is trying to manage.

Files read, commands, test results: their outputs stay in the conversation and are sent again with every request. Here, the model has a 128k-token window. Once that space is used, the history must shrink for work to continue.

By default, pi asks the model to produce a summary. This adds a generation step while work on the code waits. The summary replaces detailed exchanges with selected information. Before producing it, pi even truncates each tool output to 2,000 characters.

**Compaction lets work continue, at the cost of a pause and lost detail.** A discarded line might explain why the next test fails. My goal is to make room before reaching that point while preserving information that is still useful.

Context-mode and rtk try to delay that threshold by reducing outputs as they arrive. **Shortening an output immediately means choosing what the model will not see**, before knowing which details it will need later.

With rtk, the model receives a condensed representation instead of the command’s usual output. My hypothesis is that this change of format disrupts patterns learned during training.

The alternative comes from Lindenbauer and colleagues. In [“The Complexity Trap”](https://arxiv.org/abs/2508.21433), they compare summarization with masking older tool outputs. In their preliminary SWE-agent experiments, those outputs account for about 84% of a turn’s tokens: that is where space can be recovered.

**An output’s usefulness changes as work progresses.** The result of the test I just ran helps determine the next fix. The result from before the code changed already describes an outdated state. Masking rests on this premise: older outputs become less useful, while recent ones deserve to retain all their details.

The extension therefore replaces each old output with `Old tool output omitted (N lines).`, including the number of lines removed. Recent results stay complete, in their original format. The agent’s messages remain, and the saved session retains the original outputs. Compaction stays enabled as a safety net.

**The principle: preserve precision in the present and accept losing detail from the past.**

**Prefix caching still needs to be preserved.** The server can reuse computation for the beginning of a conversation as long as that beginning stays identical. Changing an old message forces it to recompute the part that follows.

A sliding window that masked one more output every turn would continually break that reuse.

I chose to advance in steps of 10 turns. Between steps, the beginning stays stable and the cache remains useful. Depending on the point in the cycle, outputs from the last 10 to 19 turns stay complete.

**Finally, the model must use the intended workflow.** Context-mode expects the agent to retrieve hidden details through its search tools. Here, `ctx_*` tools account for only about 4% of calls. Qwen4 reruns commands or rereads files. The extra steps eat up the expected benefit.

Context-mode and rtk may suit other models or uses. Here, reducing outputs is not enough to reduce compactions. That specific need guides my choice.

**Masking has a tradeoff: about 10 times more uncached input.** At each step, the prefix changes. The server recomputes what it would otherwise have reused.

Locally, those tokens consume compute without being billed individually. This extra work does not hurt the measured overall runtime.

For cloud pricing, the report applies a Scaleway Paris rate schedule: €0.25 per million input tokens, €0.05 for cached input and €1.50 for output. This is a simulated bill based on local consumption.

Adding those costs across all attempts, including failures, then dividing by delivered tasks gives **€0.81 with masking, versus €0.74 for pi alone**. The calculated difference is **€0.07 per delivered task**.

A smaller conversation therefore does not guarantee a lower bill. This tradeoff between retained detail, occupied space and cache reuse had to be chosen, then tested on my tasks.

Once that behavior was defined, Claude wrote the 44 lines in about a minute. The variant was ready to test in about 13 minutes, including checks.

**One minute to write the code. About 40 GPU hours to compare the four modes.**

**Writing code is becoming easy. Knowing what to write remains difficult.** Here, the idea came from shared research. I could turn it into a small extension because the mechanism was understood and the need was bounded. Without that contribution, asking Claude for 44 lines would not have given me the right solution.

I am keeping three habits:

- **Measure on my tasks.** Start with a baseline without extensions and repeat attempts to understand natural variation.
- **Understand the mechanism before choosing the tool.** Know which information is degraded, when, and how the model uses it.
- **Keep what the evidence supports.** Here, masking reduces conversation size and compactions.

You can ask Claude to code almost any optimization. **Expertise means knowing which one to ask for.**

Sources: [report comparing the four pi modes on DeepSWE](https://github.com/kevinbrunet/BYOAI/blob/main/06-etat-de-lart/harness-qwen-local/pi-modes-deepswe.md), [masking extension source code](https://github.com/kevinbrunet/BYOAI/blob/main/06-etat-de-lart/harness-qwen-local/code/pi-obs-mask/obs-mask.js), [Lindenbauer et al., “The Complexity Trap”, arXiv 2508.21433](https://arxiv.org/abs/2508.21433).
