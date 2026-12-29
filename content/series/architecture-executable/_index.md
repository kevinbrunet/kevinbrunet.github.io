---
title: "Architecture exécutable"
description: "Après DeepSWE, je compare les harnesses sur une migration de 161 projets. Les raccourcis de l’agent me conduisent à créer ai-locks."
weight: 10
draft: false
---

Sur les 20 tâches de mon [premier benchmark](/series/qwen-dsh-benchmark/), un agent seul faisait presque aussi bien que plusieurs agents coordonnés. Pour savoir si la taille du chantier change la donne, je leur confie la migration du dépôt d’Elsa Workflows vers .NET 10.

Je raconte comment j’ai choisi Cairn avec pi, ce que les 96 tests laissaient passer et comment j’ai construit ai-locks au fil des essais.

Après les neuf épisodes, je montre dans un guide bonus comment utiliser ai-locks dans VS Code.
