---
title: "What protects Roslyn’s checks?"
slug: "elsa-ai-locks-roslyn"
date: 2026-12-29
description: "I ban suppression attributes. In one of the patches, I find the number of the diagnostic I just added."
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 6
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/06.en.png"
draft: false
---

To detect suppression attributes, I could search every line of the patch for their names. But the C# compiler already knows how to recognize an attribute even when developers write its name in different ways.

I use **Roslyn**, the C# compiler platform, with `BannedApiAnalyzers`. I list the prohibited attributes in `BannedSymbols.txt`. If the code uses one, the compiler reports diagnostic `RS0030`.

In one run, the agent adds this line.

```xml
<NoWarn>$(NoWarn);RS0030</NoWarn>
```

{{< callout variant="alert" label="What this line does" >}}
It tells the compiler to silence the check I just added.
{{< /callout >}}

## What I add to ai-locks

Roslyn recognizes the attribute in code. I use ai-locks to protect the Roslyn configuration and the list of banned symbols.

In version 0.5, I add two rules that let me keep the files editable.

- `forbid` rejects new lines that hide warnings. Existing exceptions in the repository stay in place.
- `keep` reports the disappearance of an existing test name. The agent can still adapt a test to a new API. I still need to read the test to see what it proves.

## Still two successes out of three

I find **no warning suppressions and no renamed tests** in the three new patches. As in the previous two campaigns, I get 2 successes in 3 runs. A regression in Rebus, the messaging component, breaks 33 tests.

I also start reading what my tool tells the model. On 17 occasions, it reports a problem that doesn’t exist.
