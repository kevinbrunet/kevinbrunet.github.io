---
title: "After 20 coding tasks, a 161-project migration"
slug: "elsa-migrating-161-projects"
date: 2026-12-29
description: "On DeepSWE, one agent came close to a coordinated team. Would that still hold when the work took hours?"
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 1
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/01.en.png"
draft: false
---

At the end of [my article on planning](/en/articles/planning-before-or-after-exploration/), I left a question open. If I ask a local model to handle a full migration to .NET 10, when does it become useful to distribute the work across agents?

On DeepSWE’s 20 development tasks, a single agent with recovery solved 15. Letting one agent start and a planner organize the rest brought the total to 16. On first attempts, the single agent actually led by 13 successes to 7.

If a single agent can fix a bug on its first attempt, what can a planner add? What if the job takes several hours?

{{< thesis >}}
I decided to repeat the benchmark with a much larger task.
{{< /thesis >}}

## One job, repeated from scratch

I chose the Elsa Workflows 2.12 repository as my test case. This C# engine lets developers chain operations together and resume execution after an interruption. Its solution contains 161 projects that share libraries. Upgrading a dependency to get one project to build can break several others.

Each run starts from the same revision. I give the agent three hours to move all 161 projects to .NET 10, fix vulnerable NuGet dependencies wherever a safe version exists and preserve the software’s behavior.

On DeepSWE, I counted how many tasks each setup could solve. Here I measure **how often it completes the same migration**, how long it takes and what it changes.

## When does a plan help?

I run Qwen3.8-27B on my PC and compare three ways of organizing its work.

- With **DeepSeek Harness (dsh)**, a single agent handles the migration.
- With **Modernize**, I ask the agent to prepare a .NET upgrade plan before executing it.
- With **Cairn**, the first agent starts on the entire request. A planner then looks at what already works and decides what to do next.

I alternate the three setups over five rounds. After 15 runs, Modernize is the only one to get all 161 projects building on .NET 10 and all 96 tests passing every time.

Yet I kept Cairn. To reach that decision, I switched models, tried other harnesses and took a closer look at what the first agent actually did.

## Sources

- [Elsa 2.12, protocol and results for all 15 runs](/data/architecture-executable/elsa-cve-mtp.txt)
- [Elsa migration patch comparison](/data/architecture-executable/elsa-recapitulatif-essais.txt)
