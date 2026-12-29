---
title: "My guardrail raised 17 false alarms"
slug: "elsa-false-alarms"
date: 2026-12-29
description: "Ai-locks reports a missing test. When I read the file, the test is right there."
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 7
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/07.en.png"
draft: false
---

Pi can run several tools in parallel. The first one finishes. My check starts. At that very moment, the second tool is rewriting a test file.

Ai-locks reads the file between writes and reports a missing test. Moments later, the file is complete.

{{< pullquote >}}
I’ve asked the agent to fix a problem that’s already gone.
{{< /pullquote >}}

## When should I check the files?

Timing accounts for 14 of the 17 false alarms. In ai-locks 0.5.1, I move the check to the end of each batch of parallel calls. I also narrow a rule that was picking up the analyzer’s name even in comments.

I record no false alarms in the next 3 runs. Then, in a later campaign, an agent creates a temporary test to investigate a problem and deletes it when the investigation is over.

In one hour, my tool tells it **39 times** that the test is missing.

## Who decides a test should stay?

My `keep` rule was meant to preserve the tests I’d handed to the agent. But its baseline kept changing with the repository. Writing a draft had created an obligation to keep it.

In version 0.5.2, I anchor the baseline to the last state I explicitly accepted or, by default, the starting state of the run. The agent can throw away its drafts.

Those fixes forced me to specify what a file should contain and when to read it. Meanwhile, one test presented a different problem. It was present, had the right name and still contained its assertion. **It never finished.**
