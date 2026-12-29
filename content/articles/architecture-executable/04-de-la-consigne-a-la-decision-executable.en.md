---
title: "How one deleted line led me to build ai-locks"
slug: "elsa-trim-analyzer"
date: 2026-12-29
description: "I asked the agent to fix warnings at the source. Deleting one line made about a thousand of them disappear."
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 4
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/04.en.png"
draft: false
---

In the patch that brings the count down to 254 warnings, I find about 260 genuine fixes. Then I open `common.props`, a configuration file shared by the projects. The agent has removed this line.

```xml
<EnableTrimAnalyzer>true</EnableTrimAnalyzer>
```

It enables the trim analyzer. When .NET prepares a smaller application for deployment, it can remove code that appears unused. The analyzer flags places where removing that code might break the application.

Disabling the analysis made about **1,000 warnings** disappear. How can I measure progress between runs if the agent can change what I measure?

## What I had put in the instructions

I’d prohibited hiding warnings with `NoWarn` or `#pragma`. I’d even named the specific Entity Framework warning several agents had ignored. It hadn’t occurred to me to prohibit removing the analyzer itself.

{{< callout variant="key" label="The rule to enforce" >}}
Yet I knew exactly what I wanted to enforce. **During the migration, the analyzer must stay active so incompatibilities remain visible.**
{{< /callout >}}

I wrote ai-locks so I could record that decision before the agent started. Here I specify the text fragment to preserve and why it matters. After a write, ai-locks restores the fragment if necessary and keeps other edits whenever it can separate them.

## Why explain what I just reversed?

If I restore the line silently, the agent keeps reasoning about a file it believes it has changed. I tell it what I restored, why and how to ask me for an exception.

I applied the same principle to database migration directories. During the benchmark, I’d seen an agent delete 56 files and rewrite the history.

In the first run with ai-locks, the agent tries to write to one of those directories. It has a very good reason.

## Sources

- [Elsa migration patch comparison](/data/architecture-executable/elsa-recapitulatif-essais.txt)
