---
title: "Code Mode is not learned by adding a tool"
slug: "code-mode-tool-not-skill"
date: 2026-12-04
description: "Composing tools in a program requires a strategy that making Code Mode available does not guarantee."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["ai-systems-harness-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 4
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/04.en.png"
draft: false
---

**The model could write the program. It could not consistently use it to work better.**

That was the difficulty with Code Mode. I gave it the ability to group actions, run them in parallel and filter results. Yet it often kept writing a program for a single read, then another for the next one.

The tool was available. The working strategy that was supposed to make it worthwhile had not been acquired.

## What Code Mode changes

In dsh's native mode, Qwen directly calls tools for reading, searching or modifying files. In the Code Mode tested, it uses `run_code` to write TypeScript that calls those tools.

It can group reads, execute independent operations in parallel, loop and process results within the program.

For 3 files it already knows it needs, the expected sequence becomes:

**1 program → 3 reads → selection of useful passages → return to the model.**

Each avoided round trip saves another generation and the accompanying context processing. Filtering results also avoids filling the conversation with irrelevant output. This is particularly interesting after what we saw about compaction costs.

I compared the 2 modes on the same 20 tasks, with a 64k window and up to 4 independent attempts of 1 hour each.

| Model | Native tools | Code Mode |
|---|---:|---:|
| Qwen 27B | 10/20 validated | 6/20 |
| Flash-Next | 11/20 | 9/20 |

For both models, Code Mode delivers no additional tasks compared with native mode, and loses 4 and 2 respectively. The number of tasks remains insufficient to establish these differences with the paired test used. But the expected benefit does not appear in the results. I therefore examined how the models actually used this capability.

## Grouping remains a minority behavior

Across the full campaign, journal analysis counts at least 2 tool calls in 29% of the 27B's programs and 19% of Flash-Next's. Most programs therefore wrap a single action.

The 27B reduces its total token volume by about 14%, but increases output tokens by about 17%. Its generation-limit interruptions rise from 16 to 22. Some volume savings accompany prematurely interrupted attempts.

Code Mode adds a composition language. To make it worthwhile, the model must still choose the right groupings and the right results to return.

## Instructions change behavior without guaranteeing a gain

We then added an explicit instruction: group independent reads, searches and commands into one program. The test covers the 5 tasks in the first block, with both models.

| On the 5-task block | Qwen 27B | Flash-Next |
|---|---:|---:|
| Programs with multiple calls, before → after instruction | **33% → 45%** | **14% → 28%** |
| Model turns, before → after instruction | **1,009 → 838** | **592 → 592** |
| Tasks delivered, before → after instruction | **3/5 → 3/5** | **3/5 → 3/5** |

Both models group more calls. Flash-Next even starts using `Promise.all`, which launches independent operations in parallel. It could therefore produce this kind of program, but did not choose it spontaneously.

For the 27B, the instruction also reduces turns and token volume by about 15%. It has a concrete effect on how work proceeds.

For Flash-Next, the turn count is unchanged. It could already emit several calls in a single response in native mode. Here, it notably groups programs it was already sending within one turn: the presentation changes without removing a model round trip.

**Grouping more calls is useful only if it avoids work: turns, reads or unnecessary results.** On this small block, the same 3 tasks are delivered in every variant, for each model.

## A skill to acquire

My interpretation is that some methods must be learned deeply to become a reliable working strategy. Knowing how to write TypeScript is insufficient: the model must recognize independent actions, anticipate which can be grouped and choose what the program should return.

A prompt can trigger some of these behaviors, as the grouping instruction shows. In these trials, it did not make Code Mode a better way of solving tasks. Specific training would be one avenue to explore, but was not evaluated here.

Truncated responses also penalized the campaigns: reliable recovery would need to be tested to distinguish this fragility from any potential benefit of composition.

{{< pullquote >}}
Adding a tool gives the model a possibility. Knowing when and how to use it efficiently is an additional skill.
{{< /pullquote >}}

## Sources

- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Benchmark journal: documentary excerpts](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Per-task results: all-flashnext](/data/qwen-dsh-benchmark/all-flashnext.json)
- [Per-task results: all-flashnext-ptc](/data/qwen-dsh-benchmark/all-flashnext-ptc.json)
- [Per-task results: all-qwen-indep](/data/qwen-dsh-benchmark/all-qwen-indep.json)
- [Per-task results: all-qwen-ptc](/data/qwen-dsh-benchmark/all-qwen-ptc.json)
- [Per-task results: group-flashnext-ptc](/data/qwen-dsh-benchmark/group-flashnext-ptc.json)
- [Per-task results: group-qwen-ptc](/data/qwen-dsh-benchmark/group-qwen-ptc.json)
