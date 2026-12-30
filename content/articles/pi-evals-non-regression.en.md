---
title: "Pi chases a better ranking. I get the regressions."
seo_title: "Why coding agents need regression evals, a lesson from Pi and Qwen4"
slug: "pi-evals-non-regression"
date: 2026-12-29
description: "Three successful migrations in less time. Counting the compiler warnings showed me what a single sentence added by Pi had changed."
categories: ["Artificial intelligence", "Software engineering"]
tags: ["ai-evaluation-evals", "ai-systems-harness-engineering", "ai-reliability"]
collection: "SYSTEMS"
cover: "/images/articles/pi-evals-non-regression.en.png"
draft: false
---

In 1 hour and 29 minutes, my agent finished a migration that used to take just over two hours. All the tests passed. It was the fastest of the six runs I’d just compared.

It also produced the version of the code I’d least want to inherit.

The compiler still reported 617 warnings, including 181 about nullability. Two weeks earlier, on the same migration, the agent had left eight nullability warnings on the first run and none on the next two.

All six runs included instructions to fix them.

**That’s why regression evals are essential.** If I’d just checked that the tests passed and timed the migration, I’d have recommended the upgrade.

## Three successes out of three, before and after

I use Elsa Workflows 2.12 to see how my coding agents handle a long task. They have to migrate the solution to .NET 10, fix vulnerabilities in its dependencies, keep the tests green and reduce compiler warnings without suppressing them.

On December 28, I updated three things at once. I upgraded basalt, the engine that runs Qwen4-35B-A3B on my RTX 5090, the package containing the model weights, and Pi, the software that builds requests and lets the model use tools.

Throughput rose by 37% to 44% across my three speed benchmarks. That seemed to explain why the migration finished sooner.

Then I counted the distinct warnings in the build logs.

| Elsa migration | December 15 | December 29 |
|---|---:|---:|
| Runs accepted | 3 out of 3 | 3 out of 3 |
| Median time | 2 h 13 min | 1 h 40 min |
| Distinct warnings | 348, 207, 288 | 471, 591, 617 |
| Of which, nullability warnings | 8, 0, 0 | 181, 170, 181 |
| C# source files modified | 143, 207, 228 | 52, 22, 12 |

## What Pi sent to my model

I tested each update separately to track down the regression. The results pointed to Pi.

Pi is open source, so I could inspect the code changes between versions 1.6 and 1.12. Two lines in the code that builds the system prompt now added this sentence for my model.

```text
<model>
You are powered by the model qwen4-35b-a3b (provider: local).
</model>
```

The HTTP request already included the model’s name in the `model` field. That field tells the server which model to call. Pi had added a sentence to tell Qwen too.

I commented out those two lines in a copy of Pi 1.12 and ran the migration again.

| Same engine and original weights package | Warnings | Nullability warnings | C# files modified |
|---|---:|---:|---:|
| Pi 1.12 | 622 | 181 | 40 |
| Pi 1.6 | 266 | 0 | 155 |
| Pi 1.12 without the sentence | 239 | 0 | 141 |

The four migrations with the sentence left between 170 and 181 nullability warnings each. The three without it left none.

## In regression evals, the devil is in the criteria

A regression eval asks an agent to repeat a task that represents the work you do. You compare the result with a baseline to spot anything the agent used to do well and now does poorly after an update.

With Elsa, I can draw three conclusions from the same runs. If I look at the tests, the two versions are equally good. If I factor in elapsed time, I recommend the upgrade. If I look at how much work I have left to do, I go back to the previous version.

Even then, you have to know what to count. I can make nullability warnings disappear by disabling the check in the project. If my eval just counts warnings, that “fix” gets a perfect score.

**In the age of AI, everything hinges on what we measure.** When I review a migration, I know where to look to see whether someone fixed the problem or simply silenced the compiler. That expertise makes the difference. I still have to translate it into criteria my eval can check.

## And now for my rant

Why on earth did Pi think it needed to tell Qwen its name was Qwen?

[Pull request #12969](https://github.com/earendil-works/pi/pull/12969), merged on December 10, explains what prompted the change. On the Hugging Face *Harness Leaderboard*, Pi drops from 4th to 19th place with Qwen4-35B-A3B. Most of the gap comes from DeepSWE. The logs show that Qwen produced no reasoning tokens on 48% of calls under Pi, compared with 11% under OpenCode.

The author took the prompt apart piece by piece. When he repeated the experiment with DeepSWE task instructions, adding the model’s name brought the share of calls without reasoning down from 41% to 3%. I’d have been delighted to read that result and try the setting myself.

What gets on my nerves is that **Pi spotted a problem with one model on one benchmark and decided to change everyone’s system prompt. Even when I supply my own.**

And here’s the kicker. As the author himself points out, there were too few trials on Polyglot to conclude that the sentence helps the agent complete more tasks successfully. That didn’t stop Pi from imposing it on everyone.

I get longer responses from Qwen too. And I’m the one left with 181 nullability warnings. At that point, I couldn’t care less where Pi ranks on DeepSWE.

Pi 1.12 has **no option to turn this off**. I have to write code to get a tool to send the text I gave it as written.

{{< callout variant="key" label="Thank goodness Pi is open source" >}}
With a proprietary harness, my evals would still have caught the regression. But I’d have had to track down the cause without being able to compare the code across versions. And once I’d found it, I couldn’t have patched the source myself. I’d have had to cobble together a messier workaround that would be harder to maintain with each update.
{{< /callout >}}

Adding that sentence to everyone’s system prompt **without giving us any way to opt out** is a real problem.
