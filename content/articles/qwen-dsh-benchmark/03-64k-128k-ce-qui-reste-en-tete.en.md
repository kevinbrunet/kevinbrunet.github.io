---
title: "64k or 128k: time spent remembering"
slug: "64k-128k-context-compaction"
date: 2026-12-04
description: "How moving from 64k to 128k changes compaction, working memory and the cost of handoffs."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["ai-systems-harness-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 3
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/03.en.png"
draft: false
---

**7 to 11 compactions in 1 hour. No task delivered out of the 2 started with Qwen Code at 64k.**

The model was working. It read, reasoned and produced long summaries. But part of its activity went into fitting its own work into the conversation.

At 128k, the first 3 tasks were delivered on the first attempt, with 2 compactions each. The model was unchanged. What changed was the available space for keeping the problem in mind.

## Why 64k fills so quickly

The context window contains everything the model receives to produce its next response: the request, instructions, available tools, files read and work history. The harness must also leave room for what comes next.

In the Qwen Code configuration tested, reserves reduce the input limit to around 42.5k tokens. System instructions and tools already occupy about 16k. Compaction starts around 33 to 37k: far less than 64k is available for exploring the repository.

As this limit approaches, the harness has the history summarized and replaces some exchanges with the summary. This is compaction. The model regains space, but has spent time producing this new representation of its work.

The respite is short. At 64k, observed compactions bring context back to around 22 to 28k. A few reads and responses later, the process must start again.

**Read → compact → resume → fill the context again → compact again.**

In an attempt limited to 1 hour, this loop can absorb time meant for implementation and testing.

## At 128k, the model can continue longer

I stopped the 64k configuration after 7 attempts on 2 tasks, then restarted Qwen Code at 128k.

| Observation in Qwen Code | At 64k | At 128k |
|---|---|---|
| Compaction frequency | **7 to 11 times per hour** | **2 times per attempt on the first 3 tasks** |
| Early campaign result | **0 tasks delivered out of the 2 started** | **3 of 3 tasks delivered, on the first attempt** |

The 2 observations cover different numbers of tasks. They mainly show what changed in how work proceeded.

On the first 128k attempt, the journal reports only one compaction after 33 minutes, triggered around 98.6k tokens. Among 8 calls producing long responses, 7 now concern reasoning and writing code rather than summaries.

The model finally has longer stretches of work before it must reorganize its memory.

I then reran native dsh at 128k to examine context within the same harness. Across 20 tasks, first-attempt successes rise from **4 to 8**, and deliveries within the full budget from **10 to 12**. Following the episode on variance, I retain the same caution: this score alone does not establish the size of the gain. The traces do, however, show why insufficient context can be so costly.

## dsh and Qwen Code do not free space in the same way

The token count therefore tells only part of the story. The harness also chooses when to intervene and what to remove from the conversation.

| In the versions tested | dsh | Qwen Code |
|---|---|---|
| First way to free space | Truncate excessively long tool outputs, preserving their beginning and end, **without calling the model** | Have the model produce a **structured session summary**: goal, files, decisions and remaining work |
| Handling history | If truncation is insufficient, summarize older history while keeping **the most recent 16% intact** | Replace older history with this synthesized state |
| If context still exceeds the limit | Summarization mechanism and retry after the error | One 64k attempt stopped because context remained too large after compaction |

In dsh, removing the middle of a long tool output may avoid summarization. This saves a model call but also removes information. In Qwen Code, the synthesis tries to preserve a coherent state of the work, at the cost of another generation and a selection of what deserves to be retained.

The complete journal retained by dsh allows information to be retrieved, but information that has left context is no longer directly in front of the model: it must go looking for it.

**With equal windows, 2 harnesses can therefore give the same model different memories of the same work.**

## Summarizing selects what the model can still use

A summary can retain the overall goal while losing the detail needed to proceed: the exact error, an already modified file, a discarded approach or the reason for a decision.

The same problem appears when handing off to another worker. In task-loop trials, some fallback summaries still describe exploration when the code is already written or committed. The next worker has to rediscover the completed work. The repository has retained the code, but the report does not immediately explain the current state.

**Compacting a conversation and handing over a report raise the same question: what information will still be available for the next action?**

Brian Sam-Bodden's study, [*What Context Does a Coding Agent Actually Need to Act?*](https://arxiv.org/abs/2607.09691), sheds light on this risk. The location of the code to change is supplied, then its representation varies. Summaries correctly answer **4 behavioral questions out of 45**, against **27 with source code**. A readable explanation of code can therefore lose details needed to act on it.

Factory directly examines continuity after compression. In its [evaluation of 3 methods](https://factory.com/news/evaluating-compression), researchers ask what the agent still knows after compaction: the exact error, modified files, next action and decisions made. Tracking files and artifacts remains the weakest dimension across the 3 methods, with **2.19 to 2.45 out of 5** awarded by an LLM judge.

A summary can therefore preserve the broad story while losing information needed to continue. In [*The Complexity Trap*](https://arxiv.org/abs/2508.21433), masking older tool observations reduces costs while matching, or slightly exceeding, LLM summarization solve rates in the configurations studied.

These results support dsh's strategy: first remove part of long tool outputs, then preserve recent exchanges intact when a summary becomes necessary. The model retains more original detail and avoids some summary generations. These studies support the approach without directly comparing the 2 harnesses.

## More context, less work to reconstruct

Ideally, all useful information would remain in mind without a space limit. The problem is that, when compacting, we do not always know which detail will prove decisive later.

Moving to 128k offers more room before making that choice. Code read, errors encountered and decisions made can remain available longer in their original form. That means fewer summaries to produce and less information to rediscover.

**Extra context lets the model keep progressing longer with what it already understands.**

## Organizing work also takes space

That is ultimately the lesson from this first benchmark: **on these 20 tasks, the arrangements tested demonstrated no gain over an agent with sufficient context and the ability to continue after truncation.** Keeping the problem in mind remained the baseline to beat.

A method adds instructions, stages, plans and reports. All of these must fit alongside the code and observations needed to solve the task.

The 2 active-mode Mstar attempts illustrate this cost. The model loads many procedures and references, then reloads them after compaction. The 10 to 11 compactions take about **30 to 35 minutes of the available hour**. Both attempts end without implementing business functionality.

Delegation adds more operations: splitting the problem, explaining the task, transferring decisions, then understanding and checking the returned work. The next worker must reconstruct part of what the previous one knew. Every handoff takes time and may lose information.

When the problem fits in a single context, this organization can therefore cost more than it contributes. In this benchmark, increasing context changed working conditions before our coordination methods provided an established advantage.

{{< pullquote >}}
Delegating already adds complexity. The benefit of splitting the work must repay the cost of no longer keeping everything in mind.
{{< /pullquote >}}

## Sources

- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Benchmark journal: documentary excerpts](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Per-task results: all-qwen-indep](/data/qwen-dsh-benchmark/all-qwen-indep.json)
- [Per-task results: native128-qwen](/data/qwen-dsh-benchmark/native128-qwen.json)
