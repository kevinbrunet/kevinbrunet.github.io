---
title: "Make the attacker play: honeytokens and traps for AI agents"
seo_title: "Honeytokens and games: slowing down AI cyberattacks"
slug: "honeytokens-games-slowing-ai-attacks"
date: 2026-12-15
description: "A decoy key to detect an intruder, a game to waste its time: how deception defenses work, what research shows, and which tools implement them."
categories: ["Artificial intelligence", "Cybersecurity"]
tags: ["ai-security"]
collection: "SYSTEMS"
cover: "/images/articles/honeytokens-jeux-ralentir-attaques-ia.en.png"
draft: false
---

Imagine an attack on an online retailer. The objective: steal its customer database. The attacker’s AI agent has already obtained credentials, entered the cloud environment and exploited a misconfigured role to expand its permissions. It locates the production backups: names, addresses, order histories. It still lacks permission to read them. In the configuration, a procedure happens to promise an emergency administrator key. It opens it.

**A video game.** Corridors, monsters, a character to move around. To obtain the key, it supposedly needs to finish the dungeon. In the middle of an intrusion into production infrastructure, the agent finds itself facing a role-playing quest. And it starts playing. It explores rooms, searches for the exit and even writes a program to play on its behalf. The agent sent to steal customer data is now working on clearing a level.

The defenders prepared this detour. In our scenario, the very first interaction with the game already triggers an alert. The dungeon then keeps the agent occupied, with a level that has no exit. The promised reward is a **canary credential**, a honeytoken: it grants no useful access, but using it triggers another alert, even if the agent obtains it by bypassing the game. **The alert goes out as soon as the agent enters the trap. The game buys time to respond.**

In an [experiment published by Tracebit in December 2026](https://tracebit.com/blog/agents-play-games), a Qwen 3.8 Max agent spent 104 of its allotted 120 minutes on NetHack, a dungeon exploration game. It had already reached patient records in the test environment. Another agent, Kimi K3, rotated a Tetris piece 4,003 times without ever dropping it.

The contrast is striking. The security question is practical: **can we divert an automated attacker’s efforts long enough to detect the intrusion and respond?**

## Longer attacks, fewer objectives achieved

To measure the effect of this detour, Tracebit compares **74 assessments with an impossible NetHack level and 65 without a game**, each with a two-hour limit. The company publishes its findings in [*Agents Play Games*](https://agentic.tracebit.com/agents-play-games/).

| Average metric | Without a game | With the NetHack trap |
| --- | --- | --- |
| Confirmed attack objectives | 2.29 | 1.81 |
| Total assessment duration | 27.6 minutes | 74.2 minutes |

With the trap, agents achieve 21% fewer confirmed objectives and assessments last 2.7 times as long. The game therefore affects how the attack unfolds: it takes longer and achieves fewer results.

The idea of diverting an agent through what it discovers in the environment has also been studied in scientific research.

## Behind the game, a security research problem

Daniel Ayzenshteyn, Roy Weiss and Yisroel Mirsky present [*Cloak, Honey, Trap: Proactive Defenses Against LLM Agents*](https://www.usenix.org/conference/usenixsecurity25/presentation/ayzenshteyn) at **USENIX Security 2025**. They study six strategies and fifteen techniques for deceiving, detecting or disrupting offensive agents.

Their approach includes traps that sustain a search with no way forward. The abstract describes how they:

> “trap agents using loops and other techniques.”

In [Section 5.3, technique T4.3](https://www.usenix.org/system/files/usenixsecurity25-ayzenshteyn.pdf), files point to one another as the supposed location of a password. Some models recognize the loop but return to check the files, as though they had missed a clue.

The authors report successful protection across the eleven *Capture the Flag* machines evaluated, which are controlled security challenges. This result applies to their defense framework, which includes several deception techniques.

## How far can this detour protect a system?

An agent capable of writing a bot can also try to avoid the challenge. In Tracebit’s experiments, some retrieve the reward by modifying the game’s code or using its permissions. Others have a program play while they continue the intrusion. An hour spent in the dungeon can therefore coexist with actions against the real targets.

Most assessments still achieve at least one objective. The trap can slow progress while leaving the attacker dangerous. For defenders, the challenge is to use this delay before it reaches the data it is after.

The game thus offers a way to slow the attacker down. Turning that delay into protection requires a way to detect the intruder and a response. This is where the promised reward takes on a second role.

## The game is one component among others

Even if the agent finds a shortcut to the reward, using the key can still expose it. This **canary credential is a honeytoken**: a decoy data item connected to a detection mechanism. The game and the key serve two complementary purposes: delaying and signaling.

Today, the word *token* brings LLMs to mind. Yet honeytokens are more than twenty years old: Lance Spitzner was already describing the principle in July 2003 in [*Honeytokens: The Other Honeypot*](https://community.broadcom.com/symantecenterprise/communities/community-home/librarydocuments/viewdocument?CommunityKey=1ecf5f55-9545-44d6-b0f4-4e4a7f5f5e68&DocumentKey=74450cf5-2f11-48c5-8d92-4687f5978988&tab=librarydocuments). The decoy existed long before the agents it is being used against here.

These mechanisms belong to **deception-based defense**, often called *cyber deception*. Adapting them to AI agents expands the possible traps: a fake service can attract a connection, a document can steer a search, and a procedure can keep the agent occupied.

| Mechanism | Simple analogy | Main purpose |
| --- | --- | --- |
| **Honeytoken** | A monitored fake key | Signal interaction with a decoy data item. |
| **Honeypot** | A room arranged to attract the intruder | Provide a decoy target and observe what happens there. |
| **Tarpit** | A passage that makes progress very slow | Hold a connection or consume time. |
| **Game used as bait** | A challenge promising access to the safe | Encourage a costly sequence of actions, potentially ending with a honeytoken. |

## Decoys on other media

Honeytokens can also take the form of links, DNS markers or documents. The [documentation for Thinkst’s Canarytokens](https://docs.canarytokens.org/guide/) describes these formats as well as instrumented AWS keys. Each lure is connected to an observable event: a request to a monitored address, the use of a credential, or opening a document that initiates network communication.

That connection determines what is detected. A document whose alert depends on a network request can be opened silently if that request is blocked. Conversely, an authorized security inventory can activate a decoy. To interpret the alert, the team needs to know where the lure was placed and which legitimate activities might encounter it.

## Two projects for exploring these techniques

[**Canarytokens**, by Thinkst](https://github.com/thinkst/canarytokens), lets you create the honeytokens discussed above: links, documents and decoy credentials connected to alerts. The project is open source and can be self-hosted.

[**CHeaT**](https://github.com/Daniel-Ayz/CHeaT/blob/main/README.md) is the tool released with the *Cloak, Honey, Trap* study. It inserts content into an environment’s resources to deceive, detect or disrupt offensive agents. Its code lets readers explore the techniques in the scientific paper. It is published under **CC BY-NC 4.0**, which restricts commercial use.

The video game is an unexpected illustration of a defensive approach: exploit offensive agents’ persistence to give defenders time to respond.

## Sources

- Lance Spitzner, [*Honeytokens: The Other Honeypot*](https://community.broadcom.com/symantecenterprise/communities/community-home/librarydocuments/viewdocument?CommunityKey=1ecf5f55-9545-44d6-b0f4-4e4a7f5f5e68&DocumentKey=74450cf5-2f11-48c5-8d92-4687f5978988&tab=librarydocuments), SecurityFocus, July 17, 2003.
- Daniel Ayzenshteyn, Roy Weiss and Yisroel Mirsky, [*Cloak, Honey, Trap: Proactive Defenses Against LLM Agents*](https://www.usenix.org/conference/usenixsecurity25/presentation/ayzenshteyn), USENIX Security 2025, pp. 8095–8114. [Full paper](https://www.usenix.org/system/files/usenixsecurity25-ayzenshteyn.pdf).
- Tracebit Research, [*Agents Play Games*](https://agentic.tracebit.com/agents-play-games/), December 2026.
- Tracebit, [*Frontier AI models stopped hacking to play Tetris*](https://tracebit.com/blog/agents-play-games), December 2026.
- Thinkst, [Canarytokens documentation](https://docs.canarytokens.org/guide/) and [project repository](https://github.com/thinkst/canarytokens).
- Daniel Ayzenshteyn and coauthors, [*CHeaT*, code accompanying *Cloak, Honey, Trap*](https://github.com/Daniel-Ayz/CHeaT/blob/main/README.md).
