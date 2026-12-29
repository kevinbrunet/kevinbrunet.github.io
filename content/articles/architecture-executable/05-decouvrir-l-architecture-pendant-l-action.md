---
title: "Ce que l’agent a fait du fichier en quarantaine"
slug: "decouvrir-l-architecture-pendant-l-action"
date: 2026-12-29
description: "La première intervention d’ai-locks m’a montré pourquoi il fallait laisser à l’agent la possibilité d’explorer."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 5
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/05.fr.png"
draft: false
---

Entity Framework signale que le modèle C# diffère du dernier état enregistré dans les migrations de la base. Pour comprendre pourquoi, l’agent lance une commande qui génère une migration de diagnostic.

C’est aussi ce que je pourrais faire à sa place. Cette commande produit la liste des opérations qu’Entity Framework voudrait appliquer à la base. En lisant les opérations proposées, je peux remonter au réglage qui les a provoquées.

Mais la commande modifie aussi le fichier de référence et crée deux fichiers dans un dossier que je viens de protéger.

## Lire la migration sans la livrer

Ai-locks restaure la référence, déplace les deux nouveaux fichiers en quarantaine et explique pourquoi l’historique doit rester intact.

Dans la trace, l’agent reconnaît la contrainte. Il propose de lire le fichier en quarantaine, le compare à l’état d’origine et repère notamment une différence sur les champs obligatoires. Il corrige alors le modèle C#.

{{< pullquote >}}
La migration a servi au diagnostic. Elle ne figure pas dans le patch.
{{< /pullquote >}}

Si j’avais interdit la commande, j’aurais privé l’agent d’un moyen d’enquêter. Si j’avais effacé les fichiers, j’aurais détruit le résultat de son enquête.

## Ce que la première version protège réellement

Sur les 3 essais avec ai-locks 0.4, je compte 18 restaurations, toutes liées à des migrations de diagnostic. Les dossiers protégés restent intacts. L’analyseur de trimming reste activé.

Dans le troisième patch, je découvre pourtant **246 attributs de suppression**. L’agent a ajouté des annotations dans le code C# pour demander à l’analyseur de taire certains avertissements.

Protéger la configuration ne suffisait donc pas. Il me fallait aussi un moyen de reconnaître ces annotations dans le code.

## Sources

- [Essais Qwen4 sur Elsa, traces et mesures](/data/architecture-executable/basalt-qwen4-inkling.txt)
