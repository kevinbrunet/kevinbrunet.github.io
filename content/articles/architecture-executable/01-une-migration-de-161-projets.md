---
title: "Après 20 tâches de code, une migration de 161 projets"
slug: "une-migration-de-161-projets"
date: 2026-12-29
description: "Sur DeepSWE, un agent seul faisait presque aussi bien que plusieurs agents coordonnés. Est-ce encore vrai quand le travail dure plusieurs heures ?"
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 1
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/01.fr.png"
draft: false
---

À la fin de [mon article sur la planification](/articles/05-planifier-avant-ou-apres-avoir-travaille/), je laissais une question ouverte. Si je confie à un modèle local une migration complète vers .NET 10, à quel moment devient-il utile de répartir le travail entre plusieurs agents ?

Sur les 20 tâches de développement de DeepSWE, un agent seul avec un mécanisme de reprise en avait résolu 15. En laissant un premier agent commencer, puis un planificateur organiser la suite, j’arrivais à 16. Et au premier essai, l’agent seul avait même l’avantage, avec 13 réussites contre 7.

Si un seul agent arrive à corriger un bug dès sa première tentative, que peut lui apporter un planificateur ? Et si la tâche dure plusieurs heures ?

{{< thesis >}}
J’ai donc repris le benchmark en changeant la taille de la tâche.
{{< /thesis >}}

## Un seul chantier, autant de fois que nécessaire

Pour ce nouveau banc d’essai, j’ai choisi le dépôt d’Elsa Workflows 2.12. Ce moteur écrit en C# permet d’enchaîner des opérations et de reprendre leur exécution après une interruption. Sa solution regroupe 161 projets qui partagent des bibliothèques. Quand l’agent met à jour une dépendance pour faire compiler un projet, il peut en casser plusieurs autres.

Je repars à chaque essai de la même version du dépôt. Je donne trois heures à l’agent pour passer les 161 projets à .NET 10, corriger les dépendances NuGet vulnérables lorsqu’une version saine existe et préserver le comportement du logiciel.

Sur DeepSWE, je comptais combien de tâches chaque configuration arrivait à résoudre. Ici, je mesure **combien de fois elle arrive au bout de la même migration**, en combien de temps et avec quelles modifications.

## À quel moment un plan devient-il utile ?

Je fais tourner Qwen3.8-27B sur mon PC et je compare trois façons d’organiser son travail.

- Avec **DeepSeek Harness (dsh)**, un seul agent mène la migration.
- Avec **Modernize**, je lui demande de préparer un plan de mise à niveau .NET avant de l’exécuter.
- Avec **Cairn**, un premier agent commence sur l’ensemble de la demande. Le planificateur intervient ensuite, à partir de ce qui fonctionne déjà et de ce qui reste à faire.

Je lance cinq tours en alternant les trois configurations. Au terme des 15 essais, Modernize est le seul à réussir cinq fois sur cinq. À chaque fois, les 161 projets ciblent .NET 10, la solution compile et les 96 tests passent.

Pourtant, c’est Cairn que je vais garder. Il m’a fallu changer de modèle, essayer d’autres harnesses et regarder de près ce que faisait le premier agent pour me décider.

## Sources

- [Elsa 2.12, protocole et résultats des 15 essais](/data/architecture-executable/elsa-cve-mtp.txt)
- [Elsa, comparaison des patchs de migration](/data/architecture-executable/elsa-recapitulatif-essais.txt)
