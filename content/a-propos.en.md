---
title: "About"
layout: "about"
url: "/en/about/"
seo_title: "Software Architect — Agentic AI Systems & AI Reliability"
description: "Software architect with 18 years of experience: agentic AI systems, harnesses, evals and reliability. An approach grounded in business needs and risk."
---

I am **Kévin Brunet, a software architect**, with **18 years of experience in software development and the architecture of business systems**. My background is rooted in complex information systems, production constraints and the teams that keep them running. C# and .NET are part of that engineering foundation.

Today, I work on **agentic AI systems**, with a particular focus on their reliability and deployment to production. The same questions run through this work and my earlier experience: how do we integrate the system into the business, verify what it does, limit its authority and understand its failures?

What interests me is what technology allows us to build, how it addresses a need and what it entails once in production.

## Architecture must work in the real world

Architecture decisions must account for the business, budget, existing systems and organization. They must also remain understandable to the people who build, operate and evolve the system.

My role often involves bringing these constraints to the same table. I look for a solution that is robust enough to last, but no more complex than necessary. The right choice is not always the most elegant on paper. It is the one a team can explain, implement and take responsibility for over time.

I value principles, models and lessons from experience. They provide a foundation for thinking. They do not replace contextual analysis or the need to examine what happens in practice.

## Different business contexts

I have worked in sectors including healthcare, payroll, energy, insurance and retail. These experiences taught me a great deal because their systems carry different risks and face different constraints.

In healthcare, there are patient risks, fine-grained access rights, the requirements of France's Ségur digital health programme and extensive regulation. Payroll involves working across time, managing retroactive changes, calculating backwards and sometimes changing the past without losing its traceability. Energy raises questions of continuity and operational control. Insurance must assess and price a risk before its actual cost is known, a challenge also found in cybersecurity. Retail handles large volumes of data, as healthcare does, but especially demands responsiveness: everything changes quickly, and the right product must be offered at the right price and time.

I encounter many of these challenges again in AI: risk, access rights, regulation, time, traceability, volume and responsiveness. Those experiences give me a practical framework for addressing them.

## Putting AI in the right place

An AI agent does not remain a simple feature for long. As soon as it accesses data, uses tools or acts for a user, it becomes part of the information system.

I focus on the transition from demonstration to real-world use. This is where identity, delegation, memory, security, observability and human oversight become essential. Without them, we may have a convincing prototype, but not a system an organization can rely on.

## What I’m exploring today

In a payroll system, I need to explain why an employee received a particular amount. When an AI agent acts on someone’s behalf, I still need to account for the outcome. The model adds a complication. Given the same request, it may choose a different course of action on the next attempt.

**How can we build a reliable system around a model whose decisions can vary from one run to the next?**

I approach that question from six angles.

- **[Architecture](/en/topics/ai-systems-harness-engineering/)**. Which responsibilities belong to the agent, and which should stay with the applications that already enforce the business rules?
- **[Security](/en/topics/ai-security/)**. If I ask an agent to summarize one record, what stops it from opening another record I also have permission to read?
- **[Reliability](/en/topics/ai-reliability/)**. All the tests pass. How do I know the agent fixed the bug the user reported?
- **[Observability](/en/topics/ai-observability/)**. When an agent makes a mistake, can I reconstruct what it saw, which tools it called and what actually changed?
- **[Performance](/en/series/qwen-dsh-benchmark/)**. If a model generates twice as many tokens per second, does the team get a working fix sooner? At what cost?
- **[Governance](/en/topics/ai-risk-governance/)**. When can an agent act on its own? Which decisions need human approval given the consequences of a mistake?

I study existing architectures, read research papers and run experiments of my own. Sometimes the measurements change my mind. In the [lab](/en/lab/), I share how I ran the tests, what I observed and which questions remain open.

## Making mechanisms visible

I write to share what I observe and make technical subjects easier to discuss. A fibre cabinet, a video game or a situation experienced on a project can sometimes explain coupling, visibility or responsibility better than a long theoretical discussion.

I do not try to make complexity disappear. I try to distinguish necessary complexity from what we create ourselves, then find the words and diagrams that make it easier to discuss.

Here you will find articles on software architecture, evolving information systems, AI agents, security and team organization. They are intended both for the people who build these systems and for those who make decisions about them.

The common thread is simple: **understand how a system works so that we can trust it.**
