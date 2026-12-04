---
title: "Local Qwen: what the experiments changed"
seo_title: "Local Qwen benchmark: harness, context, KV cache and oracle"
description: "Ten episodes across 20 DeepSWE tasks to understand how the harness, context, tools and server change a local model’s work."
weight: 9
draft: false
---

One local model, an RTX 5090 and 20 development tasks in real software repositories. I compared dsh and Qwen Code, then varied context, tools, planning, truncation recovery and server settings.

These ten episodes follow the experiments in their explanatory order: protocol, variance, context, Code Mode, planning, prompt, recovery, q4 KV cache, MTP and the oracle's role.

Scores come with budgets, observations and the limits of each comparison. A higher success rate does not by itself establish a gain from the mechanism tested. The thread throughout the series is understanding what actually allowed work to progress.
