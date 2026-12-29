---
title: "Le test qui passait parce qu’il n’attendait pas"
slug: "controler-pendant-le-travail"
date: 2026-12-29
description: "En corrigeant un avertissement, l’agent révèle un défaut du logiciel. J’avais écrit le contrôle capable de le guider, mais il intervenait trop tard."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 8
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/08.fr.png"
draft: false
---

Dans le dépôt d’Elsa, un test doit vérifier qu’au démarrage, l’application signale l’absence d’un composant indispensable.

Le test appelle `Assert.ThrowsAsync` pour vérifier que l’opération lève l’exception prévue. Il manque un mot, `await`, pour attendre le résultat de cette vérification.

Le test pouvait donc finir avant de savoir si l’exception avait été levée. L’analyseur xUnit le signale. L’agent ajoute le mot manquant. Et le test attend désormais une exception qui ne vient jamais.

## Deux essais, zéro appel à mon contrôle

J’avais écrit un script qui compile la solution, vérifie les règles et donne le nom des tests bloqués au-delà d’un certain délai. Je l’avais branché sur le message par lequel l’agent déclare avoir terminé.

Pendant deux essais, l’agent relance la suite de tests en lui accordant toujours plus de temps. Il atteint la limite de l’essai sans jamais envoyer ce message.

{{< callout variant="key" label="Le rôle de Cairn" >}}
C’est là que je retrouve l’intérêt du planificateur de Cairn. **Chaque fois qu’il décide de la suite, je peux lui donner l’état du projet.** Je lance donc aussi mon script à ce moment-là.
{{< /callout >}}

Dans [mon précédent benchmark](/articles/10-oracle-corriger-sans-apprendre-le-test/), je gardais les tests cachés pour l’évaluation. Ici, le rapport vient des tests déjà disponibles dans le dépôt, ceux que l’agent peut lancer lui-même.

## Comment l’agent débloque le test

Dès le premier essai, le rapport nomme le test bloqué. Cairn ouvre une tâche pour en chercher la cause.

L’agent conserve `await`. Il modifie le code de démarrage pour vérifier que le composant est enregistré et lever l’exception prévue s’il manque.

Le rapport suivant ne signale plus de test manquant.

Au début du benchmark, j’avais demandé que les 96 tests continuent à passer. L’un d’eux vient de gagner quelque chose que mon compteur ne sait pas mesurer. **Il vérifie enfin ce qu’il promettait.**

## Sources

- [Essais Qwen4 sur Elsa, traces et mesures](/data/architecture-executable/basalt-qwen4-inkling.txt)
