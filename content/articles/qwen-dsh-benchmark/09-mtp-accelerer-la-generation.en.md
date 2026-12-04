---
title: "MTP: advance several tokens without advancing blindly"
slug: "mtp-faster-token-generation"
date: 2026-12-04
description: "Almost twice as many tokens per second with MTP: throughput, acceptance and memory measurements."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["ai-platform-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 9
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/09.en.png"
draft: false
---

**From 56 to 105 tokens per second for code. From 56 to 121 for a JSON plan.**

This time, I had changed neither the prompt nor the work organization. I had enabled MTP, for *Multi Token Prediction*, in the server running Qwen.

The gain occurs during generation: propose several tokens ahead, then verify them together to avoid some sequential steps.

## Why producing text takes time

An autoregressive model normally produces a token, adds it to context, then computes the next one. A token can represent a word, part of a word or punctuation.

Each new token depends on those preceding it. Producing 1,000 requires advancing 1,000 times through this chain. On a graphics card, these small successive steps may underuse the available compute capacity.

Speculative decoding prepares a short plausible sequence, then has the main model check several positions in one pass. Processing these positions together may cost less than generating them separately.

## Propose quickly, verify together

In the tested configuration, llama.cpp uses `draft-mtp` mode. It relies on the model's MTP heads to propose what comes next. [llama.cpp documentation describes this speculative decoding mechanism](https://github.com/ggml-org/llama.cpp/blob/master/docs/speculative.md).

Imagine 3 proposed tokens: **A, B, C**. The main model checks them. It can accept A and B, reject C, then continue from the accepted part. Proposals after a rejection are not retained as they stand.

| Stage | What happens |
|---|---|
| **Proposal** | The MTP mechanism prepares several tokens ahead. |
| **Verification** | The main model checks the proposals together. |
| **Continuation** | Generation advances with accepted tokens and resumes where the proposal no longer fits. |

Verification concerns the tokens to generate. It does not judge whether the resulting code compiles or satisfies the request: that is the role of tools and tests.

**The gain comes from saved generation steps, after paying the cost of proposal and verification.** If proposals are frequently rejected, this extra work brings little benefit.

## What I measured

The initial measurements compare 4 configurations: no speculation, then a maximum of **1, 2 or 3 proposed tokens**. Each configuration receives 3 requests, repeated twice: write code, analyze a long code context and produce a JSON plan. This gives **24 generations**. A supplementary measurement table, supplied on December 4, extends the comparison to **6 proposed tokens** to find where the gain plateaus. Archived raw data cover the initial 24 generations, from the baseline to 3 proposed tokens.

The benchmark uses Qwen3.8-27B in llama.cpp, with 128k context, q4 KV cache and one conversation at a time.

Here are rounded throughputs in tokens per second. Average acceleration is the mean of the factors calculated for the 3 requests:

| Maximum proposed tokens | Short code | Long context (37k) | JSON plan | Average acceleration | Acceptance |
|---|---:|---:|---:|---:|---:|
| **Without MTP** | **56** | **51** | **56** | **×1.00** | — |
| **1** | **85** | **78** | **86** | **×1.52** | **78%** |
| **2** | **99** | **89** | **109** | **×1.81** | **67%** |
| **3** | **105** | **95** | **121** | **×1.96** | **57%** |
| **4** | **104** | **97** | **119** | **×1.95** | **49%** |
| **5** | **102** | **95** | **117** | **×1.91** | **43%** |
| **6** | **91** | **86** | **105** | **×1.72** | **36%** |

## Why proposing more eventually slows things down

**The gain plateaus at 3 or 4 proposed tokens.** At 5 it starts to fall. At 6, the decline becomes clear across all 3 requests.

The acceptance column shows the proportion of proposed tokens retained. With a maximum of 3 tokens, it reaches **57%**. With 6, it falls to **36%**. Longer sequences are prepared, but a growing share of that work is rejected. Proposal and verification costs eventually exceed the benefit of additional accepted tokens.

**I therefore select 3 tokens: almost twice the initial throughput, with no additional average gain at 4.** The right setting saves the most time overall.

## Generating twice as fast does not halve the whole request

Before generating, the server must process the received text: the request, code and history. This phase is called **prefill**.

On the first long-context call, it processes around **36,700 input tokens**. With MTP, throughput during this phase falls by about **11%**.

Yet total call time falls from **52.3 to 35.1 seconds**, saving about **one third of the time**. Faster generation compensates for the input overhead.

For a coding agent, total time also includes reads, compilation and tests. MTP accelerates the part spent producing responses and reasoning. The larger this share of the session, the more generation gains affect working time.

## The gain uses some memory freed by q4

Startup readings rise from **28,453 MiB without MTP to 30,155 MiB with 3 proposed tokens**: about **1.7 GiB extra**. The configuration fits on the card used.

This returns to the previous article's choice: available memory can go toward context, simultaneous conversations or accelerating one conversation. Here, q4 and MTP combine 128k context with substantially faster generation.

## Less waiting for generation

In an attempt limited to 1 hour, spending less time waiting for generations can leave more room to modify, test and correct. The MTP benchmark measures speed. Its 24 outputs are not evaluated by DeepSWE tests.

The gain is particularly interesting for this model, which produces long reasoning and code generations. MTP reduces time spent waiting for them. File reads, compilation and tests retain their own costs: generation's share of total time determines session acceleration.

{{< pullquote >}}
With 3 proposed tokens, MTP produces almost twice as many tokens per second on the same machine. Proposing 6 performs worse: the gain comes from generation work actually saved.
{{< /pullquote >}}

## Sources

- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [MTP benchmark: measurements of the 24 generations](/data/qwen-dsh-benchmark/mtp-generations.json)
- [MTP: supplementary table from 1 to 6 proposed tokens, December 4, 2026](/data/qwen-dsh-benchmark/mtp-extension.txt)
