---
title: "96 tests pass and the MySQL provider changes"
slug: "elsa-mysql-provider-tests"
date: 2026-12-29
description: "When I ask the agent to take upgrades further, an incompatibility forces a choice about what users will have to change."
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 3
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/03.en.png"
draft: false
---

Was leaving Entity Framework at version 7 a shortcut? I reread my brief. I’d required .NET 10 and fixes for vulnerable dependencies. Nothing required the agent to upgrade every other library.

I could get six passing migrations and end up with six quite different versions of the software.

## The cost of going up one version

Entity Framework translates C# operations into database queries. For MySQL, the Elsa repository uses a provider called Pomelo. Pomelo 9 declares support for Entity Framework up to version 9.

In runs where the agent tries to reach version 10, I find two approaches. It keeps Pomelo despite a compatibility warning or switches to Oracle’s provider.

{{< callout variant="alert" label="What the tests miss" >}}
All 96 tests can pass either way. **The persistence tests use SQLite. None exercise MySQL.**
{{< /callout >}}

In two patches that replace Pomelo, the agent also removes the setting that names the history table. That’s where Entity Framework looks up which updates have already run. Looking in the wrong table could cause it to repeat those operations on an existing database.

## I change the brief

I keep Cairn with pi and add three requirements.

1. Upgrade each dependency to the latest stable version compatible with existing installations.
2. Explain any decision to stay on an earlier version.
3. Fix warnings at the source without hiding them.

In the first run, the agent identifies the MySQL constraint and explains why it stops at Entity Framework 9.0.23 with Pomelo. This time I can review its reasoning.

With the original brief, the first agent often finished alone. Now Cairn opens 7 to 10 tasks per run. The two successful migrations take 2 h 41 min and 2 h 47 min. The other run stalls in the integration tests.

The build reports **802 warnings in the first run, 1,106 in the second and 254 in the third**. That last patch contains the edit that led me to write ai-locks.

## Sources

- [Elsa migration patch comparison](/data/architecture-executable/elsa-recapitulatif-essais.txt)
- [Qwen4 on Elsa, traces and measurements](/data/architecture-executable/basalt-qwen4-inkling.txt)
