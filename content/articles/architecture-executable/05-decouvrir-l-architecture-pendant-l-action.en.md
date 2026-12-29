---
title: "What the agent did with a quarantined file"
slug: "elsa-quarantined-migration"
date: 2026-12-29
description: "The first intervention by ai-locks showed me why the agent needed room to explore."
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 5
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/05.en.png"
draft: false
---

Entity Framework reports a difference between the C# model and the last state recorded in the database migrations. To understand why, the agent runs a command that generates a diagnostic migration.

I might do the same thing. The command lists the operations Entity Framework would apply to the database. Reading those operations helps me trace the discrepancy back to the setting that caused it.

But the command also changes the snapshot and creates two files in a directory I just protected.

## Reading the migration without shipping it

Ai-locks restores the snapshot, moves the two new files into quarantine and explains why the history must stay intact.

In the trace, the agent acknowledges the constraint. It suggests reading the quarantined file, compares it with the original snapshot and spots a difference involving required fields. It then fixes the C# model.

{{< pullquote >}}
The migration served its diagnostic purpose. It never entered the patch.
{{< /pullquote >}}

Banning the command would have deprived the agent of a way to investigate. Deleting the files would have destroyed the results of its investigation.

## What the first version actually protects

Across the 3 runs with ai-locks 0.4, I count 18 restorations, all related to diagnostic migrations. The protected directories remain intact. The trim analyzer stays on.

Yet in the third patch, I count **246 suppression attributes**. The agent added annotations to the C# code telling the analyzer to silence particular warnings.

Protecting the configuration only covered part of the problem. I also needed a way to recognize these annotations in code.

## Sources

- [Qwen4 on Elsa, traces and measurements](/data/architecture-executable/basalt-qwen4-inkling.txt)
