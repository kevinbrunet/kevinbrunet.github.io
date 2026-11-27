---
title: "With A2A Serve, an ACP agent becomes accessible to other agents"
seo_title: "ACP and A2A: A2A Serve opens harnesses to other agents"
slug: "acp-a2a-serve-harness-other-agents"
date: 2026-11-27
description: "A2A Serve connects ACP-compatible agents to the A2A ecosystem. The same harness can serve a user and receive work delegated by another agent."
categories: ["Artificial intelligence", "Software architecture"]
tags: ["agent-protocols", "ai-systems-harness-engineering"]
collection: "ARCHITECTURE"
cover: "/images/articles/acp-a2a-serve.en.png"
draft: false
---

{{< callout variant="scene" label="Starting point" >}}
You use an agent from your editor. It knows your project, has its tools, and knows how to ask for permission before acting. Now you would like another agent to be able to assign it a task.

[A2A Serve](https://github.com/a2aproject/a2a-serve) builds that bridge: it drives an ACP-compatible agent and exposes it through A2A.
{{< /callout >}}

In the series [ACP, the missing interface for agents]({{< relref "/series/acp-interface-manquante-des-agents" >}}), we argued that the harness carries the way work gets done, while the interface can change. Our [article on the TCK]({{< relref "/articles/acp-tck-conformite-protocole.en.md" >}}) showed how ACP is gaining the means to make that contract reliable.

With A2A Serve, another possibility is taking shape: making that same harness accessible to agents that delegate work to it.

{{< thesis >}}
A harness that helps a user can also become a capability other agents can call on.
{{< /thesis >}}

## A bridge between two ways of working

ACP organizes an interactive session. The client sends a request, receives progress updates, displays actions, and answers permission requests. That client can be an editor or a program driving the agent.

A2A organizes delegation to an independent agent. It allows callers to discover its capabilities and assign it a task that it takes responsibility for executing. The [ACP documentation](https://agentclientprotocol.com/get-started/related-protocols) distinguishes these two interaction models.

[A2A Serve connects them](https://a2aproject.github.io/a2a-serve/advanced/architecture/). On the network side, it receives A2A exchanges. On the execution side, it communicates with the agent through ACP and translates session updates into task updates.

```text
Requesting agent → A2A → A2A Serve → ACP → Executing agent
```

The connection takes the form of an adapter between the two protocols. An agent that already supports ACP can participate in an A2A exchange without its team rebuilding the entire execution engine.

## Reuse a harness instead of rebuilding a specialist

Imagine an agent preparing a software release. It identifies documentation that needs updating and delegates that task to an agent specializing in the relevant repository.

That specialist already has its instructions, tools, and checks. Until now, a developer invoked it through an interface. With an A2A Serve gateway, it can also receive work from a coordinating agent. This scenario illustrates the architecture the project makes possible.

The value lies in reusing an existing capability. The team can evolve its instructions and checks in the harness, then use them through whichever entry point is configured.

For an organization, this extends the separation between interface, harness, and model. A capability built to assist a colleague can gradually become part of a broader process in which several agents share the work.

## Keep control when the requester changes

A2A Serve provides caller identification, execution in an isolated environment, and the forwarding of approval requests. Delegating a task can therefore retain a human decision point when the agent wants to perform an action that requires approval.

The project is still in development ahead of version 1.0, but it already provides a concrete implementation of this connection between ACP and A2A. For a team, the next step is to choose which capability to expose, to whom, and with which permissions.

{{< closing-question label="Key takeaway" >}}
ACP makes the harness accessible from multiple interfaces. A2A Serve extends that access to other agents. The value accumulated in instructions, tools, and checks can serve a purpose beyond the conversation where it originated.
{{< /closing-question >}}

---

## Sources

- Agent2Agent Project, [A2A Serve: project overview](https://github.com/a2aproject/a2a-serve).
- A2A Serve, [architecture of the ACP-to-A2A gateway](https://a2aproject.github.io/a2a-serve/advanced/architecture/).
- Agent Client Protocol, [how ACP relates to other protocols](https://agentclientprotocol.com/get-started/related-protocols).
