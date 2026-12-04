---
title: "Variance, the invisible enemy"
slug: "benchmark-variance-invisible-enemy"
date: 2026-12-04
description: "A higher score does not prove a gain. Confidence intervals, paired comparison and trace analysis help explain it."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["ai-evaluation-evals"]
series: ["qwen-dsh-benchmark"]
series_order: 2
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/02.en.png"
draft: false
---

13 of 20 tasks passed on the first attempt. The 2 baseline campaigns without my new plugin passed 8 and 7.

I had added truncation recovery to my coding agent. The result seemed to confirm a substantial improvement. It was even the best first-attempt total among all the campaigns compared.

I could have stopped there and announced a great discovery: a few lines in the harness, and many more tasks solved on the first try.

That would have overlooked the trap of the model's probabilistic behavior. Even without changing anything, a new campaign can produce a better run. When it follows a modification, we naturally want to credit the modification.

I still needed to understand how much of this result actually came from my change.

## An explanation that seemed to fit

The plugin addressed a concrete problem. When a response became too long, dsh could stop the entire attempt. The model still had time to work, but the harness gave it no opportunity to continue.

Recovery was meant to salvage these lost attempts. But the most striking result was immediate success: **13 of 20 tasks passed on the first try, against 8 and 7 in the 2 baselines. Almost 2 times as many as the second baseline.**

These tasks were solved in one attempt, without starting over a second, third or fourth time. My change therefore seemed to make the agent much more reliable from the outset. With additional attempts, the total reached 15 validated tasks, against 12 in each baseline. Everything seemed to confirm the discovery.

## 20 tasks is still an imprecise measurement

13 successes out of 20 gives 65%. But a single task already represents 5 percentage points. A few favorable trajectories can move the result considerably.

The first question is: **with only 20 tasks, how precisely have I measured my success rate?** The Wilson confidence interval quantifies this uncertainty. It prevents us from treating the observed 65% as a precisely known performance level.

Here is its 95% formula, with `k` successes, `n` observations, `p = k / n` and `z = 1.96`:

```text
center = (p + z² / (2n)) / (1 + z² / n)
margin = z × √(p(1 − p) / n + z² / (4n²)) / (1 + z² / n)
interval = [center − margin ; center + margin]
```

Applied to first-attempt successes, it gives:

| Campaign | Observed result | 95% interval, rounded |
|---|---:|---:|
| With recovery | 13/20, or 65% | 43 to 82% |
| First baseline | 8/20, or 40% | 22 to 61% |
| Second baseline | 7/20, or 35% | 18 to 57% |

The range is very wide: behind the reported 65%, the interval runs from around 43 to 82%. 20 observations still offer little precision. This binomial calculation remains a reference point for this sample of tasks with different difficulty levels.

The second question is: **is the new configuration's lead clear enough to be difficult to explain by chance?** That is what McNemar's test seeks to assess. Because the campaigns use the same tasks, it compares their results task by task. Shared successes and shared failures do not distinguish them. Tasks whose outcomes change tell us about a possible advantage.

Against the first baseline, 7 tasks pass on the first attempt only with the change, and 2 only without it. The net gain of 5 successes therefore rests on **9 tasks that change outcome: 7 in one direction, 2 in the other**.

Suppose the change offers no advantage and each changed outcome is equally likely to favor either configuration. Across 9 changes, a split at least as uneven as 7 against 2, in either direction, would still occur about **18% of the time**. That is what `p ≈ 0.18` means in the exact McNemar test.

A result occurring this often without a real advantage remains too easy to obtain through fluctuation to draw a conclusion. With the conventional 5% threshold, we would require an imbalance occurring less than 5% of the time in that situation. **7 against 2 is encouraging, but across only 9 changes, it does not distinguish a harness improvement from a good run by the model.**

**The score makes us want to believe. The amount of data does not yet support the same confidence.**

## When compute is scarce, examine what happened

Reducing this uncertainty would require repeating campaigns, including unchanged baselines, and accumulating more independent attempts. The interval narrows approximately with the inverse square root of the number of observations: halving its width requires about 4 times as much data.

But 20 tasks, 4 possible attempts per task and 1 hour per attempt already represent up to 80 hours for a single harness. Stopping at the first success reduces that cost without making repetition free. I did not have enough computing power to repeat campaigns sufficiently.

I therefore supplemented scores with output log analysis. The goal was to understand where my change had intervened and what it had allowed to continue.

## What the traces showed

During the campaign, after 14 tasks, I asked to distinguish “actually fixed” from “just lucky.”

That meant reviewing attempts individually. Had a response been truncated? Had the plugin restarted the work? Had continuation produced an accepted patch?

This changed the explanation of the score:

| Among tasks whose outcomes improve | What the logs show | Role of recovery |
|---|---|---|
| **3 tasks** | Recovery triggered in all **3 winning attempts** | The mechanism let work continue to a validated patch. |
| **5 tasks** | **0 truncations in the 5 decisive attempts** | **Recovery was not used in those attempts.** |

The trap appears in **5 tasks whose outcomes improve without recovery being used**. One had even failed 4 times in the baseline before passing immediately in the new campaign. The score improved, but the added mechanism never intervened in those 5 decisive attempts.

Conversely, the logs did show 3 successes following recovery: 2 previously undelivered tasks and one delivered earlier. The mechanism helped those attempts, but that did not explain the entire score increase.

**The spectacular result credited the change with successes it had played no part in.**

## A change can get credit for a good run

The model may explore the repository differently, choose another implementation or remember an edge case it previously missed. Successive attempts can therefore produce different results with the same configuration. This variability is what we call variance here.

When a good run follows a change, we have a ready explanation. We know the change, hope it works and see the score rise.

In this experiment, the increase from 7 or 8 immediate successes to 13 was real. That did not justify attributing all the progress to recovery.

The mechanism helped in identifiable cases. The good run made it appear more broadly effective.

## Keep measuring when we like the result

A favorable run can make us retain a change with no real benefit. An unfavorable run can make us remove a useful improvement. The difficulty is recognizing fluctuation when it confirms what we hoped for.

We need to finish the comparison, repeat the same tasks with the same budgets and examine the trajectories behind the outcomes. Replaying an unchanged configuration also helps estimate its natural fluctuation before judging differences caused by a change.

The subsequent duration experiment provides another example: **2 rounds with MTP, on the same 16 tasks and with the same setup, deliver 13 tasks and then 8**. Had I stopped after the first, I might have credited server acceleration for that good result. The second round shows how fragile that explanation would have been.

Accumulating attempts reduces uncertainty. Examining traces contributes something else: checking whether the proposed explanation matches what actually happened.

Logs do not replace repetition or confidence intervals. Recovery followed by success does not, by itself, prove the attempt would have failed without it. But traces identify attempts saved from stopping and those where the mechanism was never used. They prevent us from attributing an entire good run to an overly appealing explanation.

{{< pullquote >}}
A good run can be enough to make us believe in a discovery. Precisely when the score seems to prove us right, we need to check what made it rise.
{{< /pullquote >}}

## Sources

- [Wilson interval, NIST](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm)
- [Exact McNemar test, statsmodels](https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html)
- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Benchmark journal: documentary excerpts](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Per-task results: native128-qwen](/data/qwen-dsh-benchmark/native128-qwen.json)
- [Per-task results: native128or-qwen](/data/qwen-dsh-benchmark/native128or-qwen.json)
- [Per-task results: native128qcp-qwen](/data/qwen-dsh-benchmark/native128qcp-qwen.json)
- [Duration measurements: protocol, equivalent clock and three-round results](/data/qwen-dsh-benchmark/duree-des-essais.txt)
