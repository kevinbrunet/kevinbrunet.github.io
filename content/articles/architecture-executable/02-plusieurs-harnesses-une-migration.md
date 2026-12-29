---
title: "Pourquoi j’ai retenu Cairn avec pi"
slug: "plusieurs-harnesses-une-migration"
date: 2026-12-29
description: "Modernize part en tête avec Qwen3.8. Avec Qwen4, je peux enfin comparer plusieurs solutions qui terminent régulièrement la migration."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 2
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/02.fr.png"
draft: false
---

Je fais migrer le même dépôt d’Elsa quinze fois par Qwen3.8-27B. Je change le *harness*, le logiciel qui organise le travail du modèle, lui donne accès aux outils et gère sa conversation.

| Sur 5 essais par harness | .NET 10, compilation et 96 tests | Dont audit NuGet sans alerte |
|---|---:|---:|
| Modernize | 5 | 4 |
| Cairn avec dsh | 3 | 3 |
| dsh seul | 2 | 2 |

Modernize prévoit une étape pour corriger les dépendances vulnérables. Au quatrième essai, l’audit NuGet signale encore **34 vulnérabilités**. En incluant cet audit dans le verdict, je passe de cinq à quatre réussites pour Modernize. Cairn reste à trois.

## Ce qui change avec Qwen4

Je passe ensuite de Qwen3.8-27B sur llama.cpp à Qwen4-35B-A3B sur [Basalt](/articles/basalt-vs-llama-cpp/). Je garde la même tâche, les mêmes contrôles et les trois heures par essai.

| Temps médian de l’agent, hors vérification | Qwen3.8, 5 essais | Qwen4, 3 essais |
|---|---:|---:|
| Modernize | 141 min | 51 min |
| Cairn avec dsh | 168 min | 54 min |

Avec Qwen4, les deux configurations réussissent chacune **3 essais sur 3**, audit compris. Le modèle et le serveur ont changé ensemble. Je peux mesurer le gain de temps, sans en attribuer toute la cause à Qwen4.

Je poursuis avec Qwen Code, qui réussit 3 essais sur 4. OpenCode en réussit 3 sur 3 après l’ajout d’une relance automatique, avec une médiane de 116 minutes. Sans cette relance, un premier essai s’était arrêté sur une question que personne n’était là pour lire.

## Ce que les chronomètres ne disent pas

Avec Modernize, l’agent a parfois commencé à modifier le code pendant la préparation du plan. Pour vérifier que le scénario prévu s’exécutait réellement, j’ai dû interdire les écritures tant qu’aucune tâche n’était ouverte.

Avec Cairn, je peux voir ce que le planificateur apporte. Lors du troisième essai, au bout de 30 minutes, le premier agent a déjà fait compiler la solution. Cairn confie alors à un agent la correction des dépendances vulnérables et à un autre le diagnostic des tests d’intégration bloqués.

C’est le découpage que je cherchais à observer sur DeepSWE. Les deux tâches deviennent évidentes une fois la première tentative terminée. J’aurais eu du mal à les prévoir en regardant la liste des 161 projets.

## Ce qui a fait pencher la balance

Cairn me permet de remplacer dsh par pi en gardant le même planificateur. Je reprends [la version de pi qui masque les anciennes sorties d’outils](/articles/agents-code-44-lignes-benchmark/). Sur DeepSWE, je comptais 6 à 14 compactages de contexte par tour avec pi seul, contre 1 à 4 avec le masquage.

{{< callout variant="key" label="Le choix du harness" >}}
**Avec Cairn et pi, j’obtiens 6 réussites sur 6, sans alerte NuGet. La durée médiane tombe à 32 minutes.** C’est la configuration la plus rapide de mes essais sur Elsa. Je la garde pour la suite.
{{< /callout >}}

Et ma question sur le travail en parallèle ? Il n’a servi qu’une fois sur six. Le plus souvent, le premier agent avait déjà fini.

Restait à savoir ce qu’il avait fait en une demi-heure. Dans quatre des six patchs, je retrouve la même version d’Entity Framework qu’au départ.

## Sources

- [Elsa 2.12, protocole et résultats des 15 essais](/data/architecture-executable/elsa-cve-mtp.txt)
- [Essais Qwen4 sur Elsa, traces et mesures](/data/architecture-executable/basalt-qwen4-inkling.txt)
