---
title: "Why I do not send the oracle's tests back to the harness"
slug: "oracle-feedback-selection-held-out-tests"
date: 2026-12-04
description: "Correct with working tests, select with an oracle and hold out cases to evaluate generalization."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["ai-evaluation-evals", "ai-reliability"]
series: ["qwen-dsh-benchmark"]
series_order: 10
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/10.en.png"
draft: false
---

I run several attempts and retain the first patch that passes the oracle's tests. It would be tempting to ask: since I know why an attempt failed, why not tell the next one? It could avoid the same mistakes and succeed faster.

The agent already uses unit tests, integration tests, compilation and static analysis to correct itself. Why stop there?

**Because we can become better at passing checks without becoming better for actual use.** This risk exists both when returning errors and when selecting proposals with the best score. The 2 methods do not, however, act in the same way.

## Tests remain deterministic. Proposed programs change.

A deterministic test gives the same verdict for the same code, input and environment. Introducing an agent does not change that.

What varies is its proposed code. Given the same request, 2 executions may explore different files, choose different implementations and forget different edge cases.

We can therefore intervene in 2 places: **help an execution correct its proposal**, or **launch several executions and select an acceptable result**.

## Inside the loop, feedback helps correct and reveals what is rewarded

Consider a CSV reader to which we add support for quoted fields. A test reveals that a comma inside a field is interpreted as a separator.

Returning this error is useful. The agent can understand the rule and revise field parsing. But it can also add a fix that handles this example without handling escaped quotes or fields containing a line break.

The test turns green in both cases. Other cases are needed to distinguish a correctly implemented rule from a succession of special-case fixes.

The more we repeat corrections against the same checks, the more we can specialize in what they verify. **The score improves. Behavior on uses they omit may remain poor or even deteriorate.** This is overfitting to the checks.

**Goodhart's law** describes this trap: a measure used as a target can lose its value for evaluating what we actually wanted. I discuss it in [“The indicator is green. The mission remains unfinished.”](/en/articles/goodhart-dans-la-boucle/).

This adaptation can happen in the conversation without changing model weights. [Pan and coauthors](https://arxiv.org/abs/2402.06627) study it in feedback loops: for example, posts optimized for engagement become more toxic. Feedback improves the indicator while producing effects it does not measure.

In my benchmark's partial campaign, passing diagnostics between attempts delivers **12 tasks out of the 16 shared tasks**, against **8 without those diagnostics**. The score with diagnostics is better. The result still needs checking on other uses.

## What a bit of information measures

To understand the strength of feedback, start with a fair coin. Heads and tails are equally likely. Learning a toss's outcome provides **1 bit of information**: it resolves 2 possibilities.

2 independent tosses give 4 possible sequences: heads-heads, heads-tails, tails-heads and tails-tails. Knowing the sequence provides **2 bits**. 3 tosses give 8 sequences: **3 bits**. 10 tosses give 1,024 sequences: **10 bits**.

A **nat** measures information using a different logarithm base. It is a unit conversion: **1 bit is about 0.69 nat. 1 nat is about 1.44 bits**.

Kullback–Leibler divergence, or **KL**, measures how much a probability distribution changes. Imagine tossing the coin but retaining only heads: retained results differ from the original tosses by **1 bit**, or **0.69 nat**. I have not changed the coin. I have changed what I keep.

That is the connection to our subject: feedback changes the proposals the agent considers next. Selection changes which ones we retain.

## The loop accumulates information

Now imagine **1,024 solving strategies, equally likely initially**. One piece of feedback eliminates half. A second brings new information eliminating half again.

| Feedback in this example | Remaining strategies | Information provided | Shift in nats |
|---|---:|---:|---:|
| **1 feedback step** | **512** | **1 bit** | **0.69** |
| **5 feedback steps** | **32** | **5 bits** | **3.47** |
| **10 feedback steps** | **1** | **10 bits** | **6.93** |

Here, each feedback step halves the possibilities. In a real session, information depends on the diagnostic: repeating the same error teaches less than revealing a new edge case.

Back to the CSV reader. An error involving a comma, another involving quotes and a third involving line breaks can guide successive fixes. The agent constructs new proposals using these clues.

**This is what makes feedback powerful. It also enables strong adaptation to a check's limitations.** If diagnostics reveal only a few examples, the agent can become very effective on those examples without building a correct CSV reader.

## Selection changes delivery without guiding the next attempt

The other possibility is to let several executions solve the request independently. The oracle runs its tests and selects an acceptable proposal without passing errors to subsequent executions.

For CSV, some executions will have produced an incomplete parser, others a more general implementation. The oracle retains a proposal that passes its checks. Generations remain variable. Selection avoids delivering a randomly chosen proposal.

Selection nevertheless exerts pressure: the more we search, the more we may retain a proposal that satisfies the criteria very well without satisfying all uses.

For the **best of N independent samples**, ranked by a score without ties, [Gao, Schulman and Hilton](https://arxiv.org/abs/2210.10760) use this calculation:

```text
KL = ln(N) − (N − 1) / N
```

| Proposals to choose from | KL in nats | Equivalent in bits |
|---|---:|---:|
| **5** | **0.81** | **1.17** |
| **100** | **3.62** | **5.22** |
| **About 2,800** | **About 6.93** | **About 10** |

The shift grows slowly: doubling N adds less than 0.69 nat. In their experiment, actual quality first rises, then falls if selection on the proxy score is pushed too far.

This calculation concerns ranking the best of N. Our oracle accepts or rejects, stopping at the first success.

Nats quantify the shift. To know whether it helps or harms, we must examine what the check verifies. If every patch forgets escaped quotes and the oracle does not test them, it can let that defect through on the first attempt, without strong selection.

## Why not do everything through selection?

Because it would sometimes require an enormous number of attempts.

In our loop example, 10 informative feedback steps provided 10 bits. Reaching the same shift with best-of-N selection requires about **2,800 proposals**.

Now suppose an agent without feedback has only a **1% chance** of producing a correct patch per execution. With independent attempts and a perfect oracle, 4 attempts offer only a **3.9% chance** of finding one. About **300 are needed to reach 95%**.

**Selection can find a good proposal. Feedback can help each attempt produce one.** Giving up all correction makes selection very expensive when good proposals are rare.

## Chance can also supply a false champion

Return to CSV. Imagine retaining **the fastest reader among those passing the tests**. The test set contains only fields on a single line.

Most proposals also handle multiline fields. But **1% of proposals** take a shortcut: they first split the file line by line. They pass the tests and are faster, but break real files containing a line break inside a field.

Because the selector rewards speed, just one such proposal needs to appear for it to win:

| Proposals generated | Chance of encountering and selecting the defective shortcut |
|---|---:|
| **5** | **4.9%** |
| **100** | **63.4%** |
| **300** | **95.1%** |

The generator received no feedback. Tests still give the same verdicts. Yet **the more we search for the best score, the more we end up selecting the defect that the score rewards**. Increasing candidates has almost guaranteed a bad solution's victory.

This is the same formula as for finding a rare good proposal. Chance supplies both. The selector decides which becomes the delivered result. If a blind spot favors a shortcut, broader search may mainly make its discovery more likely.

This ranking explains the danger of overselection. In our benchmark, we stop at the first accepted patch: we do not continue searching to beat already accepted proposals' scores. The oracle must nevertheless check important uses, including multiline fields in this example.

## Allocating compute between corrections and fresh attempts

Nats explain how proposals shift. Allocating compute requires another measure: **the probability that an attempt succeeds after a given amount of working and correction time**.

Let `p(t)` be this probability and `N` the number of attempts. For example, with **240 minutes total to solve a task**, we can spend **60 minutes on each of 4 attempts**, or **30 minutes on each of 8 attempts**. With independent attempts and an oracle correctly identifying successes:

```text
Probability of at least one success = 1 − (1 − p(t))^N
```

Extending an attempt allows more correction time, but reduces fresh starts. The right allocation depends on the gain from that additional time. Finding it requires measuring progress on each task, then adding expected delivery probabilities under the selected budget.

## We measured progress during attempts

I ran this experiment with dsh at 128k and truncation recovery. The repository is saved during each attempt, then snapshots go to the oracle without its diagnostics returning to the agent. Each round replays tasks independently, even if an earlier round succeeded. The first round uses real time without MTP. The next two use MTP and an equivalent clock: generation time is converted to the estimated time without MTP, input processing is adjusted and tool time is retained. Durations below follow this convention to compare the same working budget.

The campaign is complete: **3 rounds, or 48 attempts on 16 tasks**. The 4 tasks this configuration had never solved were excluded.

| Elapsed time in each attempt | Snapshots passing out of 48 attempts |
|---|---:|
| **10 minutes** | **0** |
| **20 minutes** | **6** |
| **30 minutes** | **18** |
| **45 minutes** | **26** |
| **60 minutes** | **28** |

To check whether waiting longer helps, **32 attempts have a ceiling of 120 minutes each**. All **21 that succeed are already correct at 60 minutes**. The extension adds no successes. No correct patch becomes incorrect at subsequent checkpoints.

**Here, the observed problem after 1 hour is a plateau. At 10 minutes, by contrast, we stop before a single attempt has produced a validated patch.**

## How should 240 minutes be allocated to solve a task?

I now fix **the same total budget: 240 minutes per task**. What varies is **each attempt's limit**. A shorter attempt leaves more time to start over.

The analysis estimates expected deliveries across the 16 tasks using measured successes and the configuration's history. It counts time actually consumed: if the agent stops before its limit, remaining time can fund a new attempt.

| Attempt limit | Total budget for each task | Expected tasks delivered out of 16 |
|---|---|---:|
| **30 minutes** | **240 minutes** | **15.23** |
| **45 minutes** | **240 minutes** | **15.53** |
| **60 minutes** | **240 minutes** | **15.47** |
| **120 minutes** | **240 minutes** | **15.02** |

**45 minutes per attempt comes first. 60 minutes produces practically the same result.** The table shows estimated deliveries for each budget allocation.

Between 30 and 45 minutes, **8 additional attempts become correct**. Between 45 and 60, only **2**. After that, none. Extending an attempt therefore contributes less and less, while a new attempt may explore another approach.

The selected compromise is therefore **a maximum of 45 minutes per attempt, then a fresh start, within the 240 minutes available for the task**. This allows about **5 to 6 attempts**, depending on early stops. Extending the same approach to 120 minutes leaves fewer fresh starts without adding any success after 60 minutes in this experiment.

## The compromise used in the benchmark

Comparative campaigns combine both mechanisms:

| During an attempt | Between attempts |
|---|---|
| Unit tests, integration tests, compilation and other checks provide diagnostics. The agent corrects. | The oracle applies hidden tests. It accepts the patch or triggers a new independent attempt, without transmitting diagnostics. |

Initial comparative campaigns allowed **4 attempts of 60 minutes**, stopping at the first accepted patch. The duration experiment refines this choice: **on these tasks, 45-minute attempts use the same total budget slightly better**.

## Actual use is the final check

A CSV reader can pass all available tests and fail on real files: different encodings, larger volumes or overlooked combinations of fields.

We can **sample production files and replay them against the retained version**, checking expected results. Some cases can support development and correction. Others must remain reserved until final evaluation.

This returns to the classic machine learning separation:

| In machine learning | In our setup |
|---|---|
| **Training**: data builds the model | Diagnostics build and correct proposals. |
| **Validation**: results select among variants | The oracle selects among executions. |
| **Test**: reserved data evaluates the selected result | Held-out production cases evaluate the selected patch. |

Here, adaptation occurs through code corrections and harness choices. The rule remains the same: **anything used to build or select no longer provides an independent evaluation of the result**. [scikit-learn documentation explains this separation and data leakage risk](https://scikit-learn.org/stable/common_pitfalls.html#data-leakage).

Suppose the reader fails on a held-out production file. If I give that file to the agent to fix, it becomes a working case. Making it pass again confirms correction of that example. To know whether the reader generalizes, we still need files it has not used to correct itself.

Separation also applies to the system's operator: if I compare 10 prompts on the same “held-out” cases and retain the best one, those cases have served selection. They have become a validation set. Similar files from the same batch must also stay together to avoid near-duplicates on both sides.

In production, a **canary** exposes the new version to a small share of traffic and compares its results with the reference version before expanding deployment. This checks whether test gains hold in actual use. [Google SRE describes this limited, comparative deployment principle](https://sre.google/workbook/canarying-releases/).

Replaying held-out cases and canary deployment thus confront the patch with actual use, before and during exposure to real traffic.

We find 3 roles again: **feedback to correct, the oracle to select, held-out cases and production to evaluate what actually holds**. Discovered errors then enrich working tests, and new cases feed the next evaluation.

{{< pullquote >}}
The goal is better software. Passing checks helps us get there. Actual use reveals what still needed checking.
{{< /pullquote >}}

## Sources

- [Gao, Schulman and Hilton, *Scaling Laws for Reward Model Overoptimization*, ICML 2023](https://arxiv.org/abs/2210.10760)
- [Pan et al., *Feedback Loops With Language Models Drive In-Context Reward Hacking*, ICML 2024](https://arxiv.org/abs/2402.06627)
- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Per-task results: all-qwen](/data/qwen-dsh-benchmark/all-qwen.json)
- [Per-task results: all-qwen-indep](/data/qwen-dsh-benchmark/all-qwen-indep.json)
- [Duration measurements: protocol, equivalent clock and three-round results](/data/qwen-dsh-benchmark/duree-des-essais.txt)
