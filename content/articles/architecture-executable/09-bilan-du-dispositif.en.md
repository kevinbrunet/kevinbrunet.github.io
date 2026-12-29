---
title: "The decisions I kept and the ones I left to the agent"
slug: "elsa-migration-results"
date: 2026-12-29
description: "My local model found two different solutions to the same problem. All three runs passed my checks."
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 9
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/09.en.png"
draft: false
---

In one of the first runs, the agent deleted 56 files that described how to upgrade the databases of existing Elsa users.

In the last run, ai-locks intervened eight times in the directories containing those files. By the end, the history was intact and the agent had completed the migration to .NET 10.

Between those runs, I had to answer a question I hadn’t considered when designing the benchmark. **Which decisions do I make as the architect, and which do I leave to the agent?**

## What I decided before starting the agent

I knew I wanted to preserve the migration history of existing databases. I had no idea which incompatibilities the agent would encounter while upgrading 161 projects.

Banning the agent from generating a database migration would have cost it a useful diagnostic tool. In one run, generating a migration helped it understand why the C# model no longer matched the recorded state.

With ai-locks, I could make a more precise decision. The agent can run the experiment. If it touches the history, the tool restores it, sets the new files aside and explains why. The agent keeps the output of the experiment to help it find a fix in the code.

## What I left to the agent

The stalled test from the previous episode gave me a chance to compare the solutions the model found for the same problem.

In the first two runs, the agent added the missing check directly to the code that initializes the components. In the third, it created a dedicated service that checks for those components at startup and identifies any that are missing.

I hadn’t planned either solution. I’d given Cairn a way to identify the stalled test and assign the investigation to the agent. **All three times, the agent fixed the software and kept the test that exposed the defect.**

## Three runs, three successful migrations

I started from the same repository revision three times with Qwen4-35B-A3B running locally, Cairn and pi. For the first time since tightening the requirements, I got three successes in a row.

In every run, all 161 projects targeted .NET 10, all 96 tests passed and the NuGet audit flagged no vulnerable dependencies. Some warnings remain, but I can review them. The analyzer is still active and none of the three patches contain the suppressions I’d prohibited.

I started by comparing harnesses to find out which would best help my model finish a large task. I kept Cairn with pi because it was the fastest setup on the original brief. I then spent most of my effort working out what I was willing to accept at the end.

{{< thesis >}}
**That’s what I mean by executable architecture.** I made the decision to preserve database migration history once. In the last run, ai-locks enforced it eight times while the agent worked. The agent figured out how to finish the migration within that constraint.
{{< /thesis >}}

## Sources

- [Qwen4 on Elsa, traces and measurements](/data/architecture-executable/basalt-qwen4-inkling.txt)
- [Elsa migration patch comparison](/data/architecture-executable/elsa-recapitulatif-essais.txt)
