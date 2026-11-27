---
title: "With its TCK, ACP gains a foundation for reliability"
seo_title: "ACP TCK: a step toward reliable implementations, like A2A"
slug: "acp-tck-protocol-conformance"
date: 2026-11-09
description: "Like A2A, ACP now has a conformance test kit. It helps make implementations more reliable and strengthens the protocol's promise of interoperability."
categories: ["Artificial intelligence", "Software architecture"]
tags: ["agent-protocols", "ai-evaluation-evals"]
collection: "ARCHITECTURE"
cover: "/images/articles/acp-tck-conformite.en.png"
draft: false
---

{{< callout variant="scene" label="Starting point" >}}
ACP now has a [Test Compatibility Kit](https://github.com/agentclientprotocol/acp-tck), a test suite for checking protocol implementations. [A2A already has an equivalent tool](https://github.com/a2aproject/a2a-tck). This is an important step for an ecosystem that promises to make components developed by different teams work together.
{{< /callout >}}

In the series [ACP, the missing interface for agents]({{< relref "/series/acp-interface-manquante-des-agents" >}}), we explored that promise: keeping your interface while changing the agent behind it. With a shared tool for testing whether implementations honor the contract, ACP gains a stronger foundation for delivering on it.

{{< thesis >}}
Trust in a protocol also depends on the tools that verify its implementations.
{{< /thesis >}}

## A shared contract should produce consistent behavior

Two teams can read the same specification and implement different behavior. Everything may work when a user sends a simple request. Differences emerge when a task must be interrupted, a session resumed, or an error handled.

For users, those differences mean a stuck interface or a conversation that cannot be resumed. For organizations, they mean integrations to fix and component changes that carry more risk than expected.

A specification describes the rules. A conformance kit tests an implementation against shared scenarios. Teams gain a common way to identify deviations and prevent them from returning in later updates.

## Like A2A, ACP adds tools to support interoperability

A2A has its *Technology Compatibility Kit* to test implementations of its protocol. ACP takes the same approach at a different boundary: the relationship between client and agent.

Its TCK launches an agent and exercises exchanges such as initialization, sessions, requests, cancellation, and error handling. It produces a report distinguishing requirements that passed, failed, or were not verified.

The value goes beyond diagnosing a bug. Developers can check their agent before a release. Integration teams can ask for test results instead of relying on a compatibility claim. Regressions can be caught before they reach users.

This is how a protocol builds credibility: implementations can be tested against shared expectations, rather than relying solely on trials with a handful of partners.

## Another reason to build on ACP

For an organization, ACP's value lies in the choice it creates. The interface and agent can evolve separately. A team can improve its harness, try another agent, or introduce a new interface without rebuilding the entire integration each time.

The TCK strengthens the conditions that make this freedom possible. The earlier deviations are detected, the more practical it becomes to replace one component while keeping the rest of the system.

The kit is still experimental, but it already provides a common foundation for checking implementations and detecting regressions. It marks a step toward a more mature ACP ecosystem.

{{< closing-question label="Key takeaway" >}}
With its TCK, ACP takes a step toward becoming a protocol we can rely on. Its promise of openness now comes with a tool for verifying how that promise is implemented.
{{< /closing-question >}}

---

## Sources

- Agent Client Protocol, [ACP TCK: conformance test kit](https://github.com/agentclientprotocol/acp-tck).
- Agent2Agent Project, [A2A Technology Compatibility Kit](https://github.com/a2aproject/a2a-tck).
