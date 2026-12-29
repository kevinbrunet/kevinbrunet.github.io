---
title: "Les décisions que j’ai gardées et celles que j’ai confiées à l’agent"
slug: "bilan-du-dispositif"
date: 2026-12-29
description: "Sur le même problème, mon modèle local a trouvé deux solutions différentes. Les trois essais ont passé mes contrôles."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 9
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/09.fr.png"
draft: false
---

Lors d’un des premiers essais, l’agent a supprimé 56 fichiers qui décrivaient comment faire évoluer les bases de données des utilisateurs d’Elsa.

Lors du dernier, ai-locks est intervenu huit fois dans les dossiers qui contiennent ces fichiers. À la fin de l’essai, l’historique était intact et l’agent avait terminé la migration vers .NET 10.

Entre les deux, j’ai dû répondre à une question que je ne m’étais pas posée en préparant le benchmark. **Quelles décisions est-ce que je prends en tant qu’architecte, et lesquelles est-ce que je laisse à l’agent ?**

## Ce que j’ai décidé avant de lancer l’agent

Je savais que je voulais préserver l’historique des bases déjà installées. En revanche, j’ignorais quelles incompatibilités l’agent allait rencontrer en mettant à jour les 161 projets.

Il aurait été dommage de lui interdire de générer une migration de base de données. C’est précisément ce qui lui a permis, lors d’un essai, de comprendre pourquoi le modèle C# ne correspondait plus à l’état enregistré.

Avec ai-locks, j’ai pu prendre une décision plus précise. L’agent peut faire l’expérience. Si elle touche à l’historique, l’outil le restaure, met les nouveaux fichiers de côté et explique pourquoi. L’agent garde le résultat de son expérience pour chercher une correction dans le code.

## Ce que je lui ai laissé décider

Le test bloqué de l’épisode précédent m’a donné l’occasion de comparer les solutions trouvées par le modèle pour un même problème.

Lors des deux premiers essais, l’agent a ajouté la vérification manquante directement dans le code qui initialise les composants. Au troisième, il a créé un service dédié qui vérifie leur présence au démarrage et indique lesquels manquent.

Je n’avais prévu aucune de ces deux solutions. J’avais donné à Cairn le moyen de repérer le test bloqué et de confier son diagnostic à l’agent. **Les trois fois, l’agent a corrigé le logiciel et conservé le test qui révélait le défaut.**

## Trois essais, trois migrations validées

Je suis reparti trois fois du même dépôt avec Qwen4-35B-A3B en local, Cairn et pi. Pour la première fois depuis que j’avais renforcé les exigences, j’ai obtenu trois réussites de suite.

À chaque essai, les 161 projets ciblent .NET 10, les 96 tests passent et l’audit NuGet ne signale plus de dépendance vulnérable. Il reste des avertissements, mais je peux les examiner. L’analyseur est toujours actif et je n’ai retrouvé dans aucun des trois patchs les suppressions que j’avais interdites.

Au départ, je comparais les harnesses pour savoir lequel aiderait le mieux mon modèle à terminer une grosse tâche. J’ai gardé Cairn avec pi parce que cette configuration était la plus rapide sur la demande initiale. J’ai ensuite passé l’essentiel de mes efforts à préciser ce que j’étais prêt à accepter à l’arrivée.

{{< thesis >}}
**C’est ce que j’appelle une architecture exécutable.** La décision de préserver l’historique des bases, je l’ai prise une fois. Au dernier essai, elle s’est appliquée huit fois pendant que l’agent travaillait. Et c’est lui qui a trouvé comment terminer la migration en la respectant.
{{< /thesis >}}

## Sources

- [Essais Qwen4 sur Elsa, traces et mesures](/data/architecture-executable/basalt-qwen4-inkling.txt)
- [Elsa, comparaison des patchs de migration](/data/architecture-executable/elsa-recapitulatif-essais.txt)
