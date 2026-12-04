---
title: "Copying the prompt does not copy the harness"
slug: "copying-prompt-not-harness"
date: 2026-12-04
description: "Similar prompts, different working conditions: separating instructions from harness behavior."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["ai-systems-harness-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 6
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/06.en.png"
draft: false
---

**12 tasks delivered with dsh's usual prompt. 12 with the prompt adapted from Qwen Code.**

I wanted to test a simple explanation for differences between the 2 harnesses: could the instructions given to the model be enough to explain them?

To test it, I took Qwen Code's system prompt and adapted it to dsh's tools. Product-specific instructions were removed and tool names replaced, while the rest of dsh's setup was retained.

Changing instructions did not improve the total. The harness's behavior remained different.

## Changing instructions while keeping the same harness

The test uses Qwen Code 0.25.0 as the prompt source. Both dsh campaigns run at 128k context with a q8 KV cache, on the same 20 tasks, with up to 4 independent attempts of 1 hour each.

| Configuration | Validated out of 20 | On the first attempt |
|---|---:|---:|
| dsh, usual persona | 12 | 8 |
| dsh, persona adapted from Qwen Code | 12 | 7 |
| Qwen Code, q8 cache | 13 | 9 |

Here, persona means the general instructions given to the model: how to explore the repository, change code, check the result and conduct its work.

The result does not mean the campaigns followed identical paths. Some tasks succeed more often or earlier with the new instructions, while others regress. These shifts produce no overall gain.

Above all, **28 attempts stop on an excessively long response in each dsh campaign**, out of 52 attempts with the usual prompt and 55 with the adapted one.

Copying the persona was therefore insufficient to improve the overall result or eliminate this execution defect.

The tools and session management remain dsh's. That is precisely the point of this experiment: examining what instructions change while retaining the mechanism that executes them.

## The prompt does not determine everything that happens to the model

The model receives instructions, but also works within a setup determining what it sees and when it can continue.

| Instructions can ask it to… | The harness must also… |
|---|---|
| Keep important decisions in memory | Choose what remains in context after compaction. |
| Use the right tools | Expose those tools and return usable results. |
| Continue until finished | Allow another step after a truncated response. |

The [compaction comparison](/en/articles/64k-128k-context-compaction/) illustrates this: dsh first truncates long tool outputs and preserves recent exchanges when summarizing, while Qwen Code produces a structured session state. Copying its instructions does not copy this history management.

When deciding what comes next, the model therefore does not necessarily have the same information, even if the general instructions are similar.

## The product also decides when work stops

When a response hits its output limit, Qwen Code can request a continuation. In the benchmark's native dsh configuration, that generation ending could end the turn, then the entire attempt in noninteractive mode.

An instruction to “continue until finished” cannot suffice if the program stops before returning control to the model. That choice belongs to the harness.

I therefore changed this mechanism separately with a recovery plugin. This is the campaign whose variance we examined: 15 tasks delivered, including 13 on the first attempt, but only part of the progress linked to the plugin's intervention. The next article examines what actually happens at this interruption and how to resume.

## Where to look for gains

In this benchmark, copying Qwen Code's instructions contributed less than I might have hoped. Code Mode showed that a prompt could change a habit. This experiment shows that it cannot reproduce another harness's operation by itself.

Improving the system also requires examining what happens between responses: which information is removed, which results are transmitted and which interruptions end the work.

{{< pullquote >}}
The prompt explains how the model should work. The harness determines the conditions in which it can actually do so.
{{< /pullquote >}}

## Sources

- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Benchmark journal: documentary excerpts](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Per-task results: native128qcp-qwen](/data/qwen-dsh-benchmark/native128qcp-qwen.json)
