---
title: "A truncated response should not lose the entire attempt"
slug: "recovering-truncated-agent-responses"
date: 2026-12-04
description: "How a limit on one response stops an entire attempt, and what recovery actually restores."
categories: ["Artificial Intelligence", "Software Engineering"]
tags: ["ai-reliability"]
series: ["qwen-dsh-benchmark"]
series_order: 7
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/07.en.png"
draft: false
---

**28 attempts out of 52 stopped because a response was too long. Of these, 26 had made no repository changes.**

That is what the native dsh campaign at 128k showed. The agent could still have time to work, but a limit on a single response ended its entire attempt.

Before asking the model to solve tasks better, we first needed to let it continue.

## A response limit becomes a task limit

Responses were capped at 16,384 output tokens, including reasoning. Qwen could spend a long generation exploring options before producing a tool call.

Truncation affected only about **1 response in 160**. This rate might seem low. But an attempt contains many responses, and a single truncation was enough to stop it. At the level of the requested work, the problem affected **more than half of all attempts**.

Qwen Code had a recovery mechanism. I adapted the principle in dsh: detect the interruption, supply the end of the truncated text and ask it to continue directly, with a temporarily increased output limit.

| Without recovery | With recovery |
|---|---|
| Truncated response → end of turn → **end of attempt** | Truncated response → continuation request → **back to work** |

## The first restart did not really restart

The plugin's first version added an instruction within the current turn. The model could resume and call a tool, then the program stopped again: the turn retained its “ended on token limit” state.

We needed to open a new turn and make the program controlling the agent wait. Changing the continuation message could not fix this defect: restarting also had to exist in the harness's execution flow.

In the benchmark configuration, recovery output could rise to 22,000 tokens, bounded by available space. Successive recoveries were limited. The goal was to continue working without unnecessarily shifting the compaction threshold through an excessive output reserve.

## 15 attempts could finish after the fix

The plugin intervenes in **17 attempts out of 42**. 2 are disrupted by its initial defect.

After the fix, the journal reports:

| Attempts with a recovered truncation | Result |
|---|---:|
| Continued to an evaluated patch | **15/15** |
| Of which patches passed the tests | **3/15** |
| Still stopped by response truncation | **0/15** |

Recovery therefore consistently restored an opportunity to finish. It turned a minority of these situations into successes. The other patches still had defects to resolve.

The campaign total rises from **12 to 15 delivered tasks**, and from **8 to 13 on the first attempt**. As the [variance article](/en/articles/benchmark-variance-invisible-enemy/) showed, this increase combines the effect of recovery with a good run by the model. The campaign also retains the 2 attempts affected by the initial defect.

## Cases where the mechanism is visible

3 trajectories show what continuation enabled:

| Case | Without recovery, in the 2 baselines | With recovery | Truncations recovered in the winning attempt |
|---|---|---|---:|
| **1** | Failure after 4 attempts in each baseline | Success on the **1st attempt** | **1** |
| **2** | Failure after 4 attempts in each baseline | Success on the **4th attempt** | **3** |
| **3** | Success on attempts 4 and 2 | Success on the **1st attempt** | **3** |

In these attempts, the model produced a validated result after an interruption that would have stopped work under the previous behavior.

## A baseline to retain for future tests

Task-loop also restarts stopped workers. Comparing its organization with a native agent lacking recovery therefore mixes coordination with resistance to truncation.

Future tests should give the compared configurations interruption handling that is as similar as possible. Otherwise, a method can look better simply because it lets the agent continue.

The subsequent [attempt duration](/en/articles/oracle-feedback-selection-held-out-tests/) campaign still observes output-limit stops despite recovery being enabled, including one without a patch in the third round. Enabling the mechanism is therefore insufficient: logs must confirm that the agent actually continued.

{{< pullquote >}}
A response length limit should not decide by itself that a task is lost. Before judging what the model can do, we must give it the opportunity to finish.
{{< /pullquote >}}

## Sources

- [orh benchmark: protocol and verifier](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Campaign results and comparisons](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Benchmark journal: documentary excerpts](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Per-task results: native128-qwen](/data/qwen-dsh-benchmark/native128-qwen.json)
- [Per-task results: native128or-qwen](/data/qwen-dsh-benchmark/native128or-qwen.json)
- [Duration measurements: protocol, equivalent clock and three-round results](/data/qwen-dsh-benchmark/duree-des-essais.txt)
