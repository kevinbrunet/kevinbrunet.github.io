---
title: "The q4 cache: what should we do with freed memory?"
slug: "q4-kv-cache-memory-budget"
date: 2026-12-04
description: "The q4 KV cache frees memory for context or concurrency, without degradation detected at 128k in these trials."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["ai-platform-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 8
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/08.en.png"
draft: false
---

**At 256k context, Qwen no longer loaded on my graphics card with the q8 cache. With the q4 cache, it did.**

The model was unchanged. Its weights still occupied the same space. I had reduced the precision of the values used to retain the conversation's computations.

This opened 2 possibilities: retain more context, or fit more conversations in parallel. We needed to check the cost in quality.

## The conversation also occupies memory

GPU memory holds model weights, but also data specific to ongoing conversations.

The **KV cache** retains intermediate attention computation results for tokens already processed. The server reuses them to produce what comes next. The larger the planned context window, the more space must be reserved for this cache.

Moving from q8 to q4 represents its values with lower precision. They occupy less space, like numbers rounded to store them more economically.

**The conversation text remains intact.** Exchanges are not replaced with a summary, as in compaction. Model weights also remain unchanged, in Q6_K_XL format in my trials.

## More than 4 gigabytes of headroom

The calculated cache budget for this model at 256k gives:

| KV cache format | Cache memory at 256k |
|---|---:|
| **q8** | **About 9.1 GB** |
| **q4** | **About 4.8 GB** |
| **Saving** | **About 4.3 GB** |

The weights already occupy about **25.9 GB**. A few gigabytes therefore change what fits on the card.

Loading confirms this: the 256k configuration fails in q8 and starts in q4, with about **31.6 GB of GPU memory occupied**. Early attempts subsequently use a history that actually exceeds 128k.

After the move from 64k to 128k, this is another way to postpone the point where the harness must compact. Available information is retained longer instead of choosing what to summarize or remove.

## Does lower precision change the results?

A rounded value can change subsequent computations and therefore the tokens chosen. Memory savings are insufficient: we must check whether the model still solves tasks.

I compared q8 and q4 **at 128k**, retaining the same configuration within each campaign pair: the same weights, harness, 20 tasks and attempt budget.

| Harness | Tasks delivered with q8 | With q4 |
|---|---:|---:|
| **Qwen Code** | **13/20** | **16/20** |
| **Task-loop, first worker** | **16/20** | **15/20** |
| **Native dsh** | **12/20** | **13/20** |
| **Reasoning graph with evidence** | **12/20** | **14/20** |

Qwen Code's 16/20 might tempt us to declare q4 better. But task-loop loses a task, and differences must be read alongside the variance observed in this series.

The analysis groups **80 harness/task comparisons**, across the same 20 tasks. On the first attempt, 11 comparisons favor only q8 and 16 only q4. The paired test gives `p = 0.44`. Delivery within the full budget likewise reveals no significant difference.

**I therefore retain the memory gain without degradation detected in these trials.** Loading at 256k establishes hardware feasibility. Quality comparisons concern 128k.

## Another use: several conversations at once

The freed space can also advance several conversations in parallel.

Weights are loaded once, while each conversation needs its own cache. The server can batch the processing of several sequences and use the GPU better. [llama.cpp supports parallel decoding and continuous batching](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md).

The economic benefit is concrete: **the same machine can produce more work in a given time**. Several conversations can also represent independent attempts, which the oracle will then judge.

The target gain is aggregate throughput. If each conversation slows slightly, but the whole system delivers more tasks per hour, machine utilization improves.

That is the next measurement to make with the saved memory: increase simultaneous conversations and compare **validated tasks per hour**, waiting time and consumption. The q4/q8 campaigns tested quality at equal context. They did not measure this concurrency gain.

## Choosing where to use the headroom

On a local machine, the memory budget imposes choices: model size, context length and the number of conversations that can progress together.

In my trials, q4 enabled a window that would not load in q8, without detected quality loss in the 128k comparisons.

{{< pullquote >}}
Freed memory lets us keep more work in mind or advance more attempts. It is additional capacity obtained with the same graphics card.
{{< /pullquote >}}

## Sources

- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Benchmark journal: documentary excerpts](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [KV cache: four campaign pairs by task](/data/qwen-dsh-benchmark/q4-q8-campaigns.json)
