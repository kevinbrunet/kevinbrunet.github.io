---
title: "96 tests passent, le fournisseur MySQL change"
slug: "tests-verts-decisions-a-reprendre"
date: 2026-12-29
description: "Je demande à l’agent de pousser les mises à jour plus loin. Une incompatibilité l’oblige à choisir ce que les utilisateurs devront changer."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 3
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/03.fr.png"
draft: false
---

En laissant Entity Framework en version 7, l’agent a-t-il pris un raccourci ? J’ai relu ma demande. J’avais exigé .NET 10 et la correction des dépendances vulnérables. Rien ne lui imposait de mettre à jour toutes les autres bibliothèques.

Je pouvais donc obtenir six migrations validées avec des logiciels assez différents à l’arrivée.

## Ce qu’il en coûte de monter d’une version

Entity Framework traduit les opérations du code C# en requêtes pour la base de données. Pour MySQL, le dépôt d’Elsa utilise un fournisseur appelé Pomelo. Or Pomelo 9 déclare accepter Entity Framework jusqu’à la version 9.

Dans les essais où l’agent cherche à atteindre la version 10, je trouve deux solutions. Il conserve Pomelo malgré l’avertissement de compatibilité, ou il le remplace par le fournisseur d’Oracle.

{{< callout variant="alert" label="Ce que les tests laissent passer" >}}
Les 96 tests peuvent passer dans les deux cas. **Les tests de persistance utilisent SQLite. Aucun ne sollicite MySQL.**
{{< /callout >}}

Dans deux patchs qui remplacent Pomelo, l’agent supprime aussi le réglage qui donne son nom à la table d’historique. C’est là qu’Entity Framework retrouve les mises à jour déjà appliquées. S’il cherche dans la mauvaise table, il risque de rejouer ces opérations sur une base existante.

## Je change la demande

Je reprends Cairn avec pi et j’ajoute trois exigences.

1. Monter chaque dépendance à la version stable la plus récente compatible avec les installations existantes.
2. Justifier chaque version conservée en dessous.
3. Corriger les avertissements à la source sans les masquer.

Dès le premier essai, l’agent identifie la contrainte MySQL et explique pourquoi il s’arrête à Entity Framework 9.0.23 avec Pomelo. Cette fois, je peux examiner son raisonnement.

Avec la demande initiale, le premier agent finissait souvent seul. Désormais, Cairn ouvre de 7 à 10 tâches par essai. Les deux migrations qui aboutissent prennent 2 h 41 et 2 h 47. L’essai restant échoue sur des tests d’intégration bloqués.

Je relève **802 avertissements au premier essai, 1 106 au deuxième et 254 au troisième**. C’est dans ce dernier patch que je découvre la modification qui va me conduire à écrire ai-locks.

## Sources

- [Elsa, comparaison des patchs de migration](/data/architecture-executable/elsa-recapitulatif-essais.txt)
- [Essais Qwen4 sur Elsa, traces et mesures](/data/architecture-executable/basalt-qwen4-inkling.txt)
