---
title: "Faut-il planifier avant de connaître le problème ?"
slug: "05-planifier-avant-ou-apres-avoir-travaille"
date: 2026-12-04
description: "Plans, workers et délégation : ce que le modèle doit découvrir avant de pouvoir organiser efficacement le travail."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["agentic-ai"]
series: ["qwen-dsh-benchmark"]
series_order: 5
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/05.fr.png"
draft: false
---

Demander un plan avant de coder paraît raisonnable. Mais pour découper correctement une modification, encore faut-il savoir où elle intervient, ce que le code fait déjà et quelles difficultés vont se présenter.

Dans mes essais, je demandais parfois au modèle d’organiser le travail avant de lui donner les moyens de le comprendre. J’ai donc essayé l’ordre inverse : laisser un agent commencer, puis organiser la suite à partir de ce qu’il avait réellement découvert.

## 3 manières d’organiser la même demande

Un worker est un agent qui travaille sur le dépôt. Le Planner, ou orchestrateur, lui donne un objectif, lit son compte rendu et décide de la suite.

| Organisation testée | Comment le travail avance |
|---|---|
| **Graphe de raisonnement expérimental** | Le Planner confie des tâches aux workers et conserve questions, affirmations et preuves dans un graphe. Il réorganise la suite à partir de leurs résultats. |
| **Task-loop** | Un orchestrateur enchaîne les workers à partir de leurs comptes rendus, sans tenir de graphe. Des variantes imposent les étapes ou laissent le découpage libre. |
| **Task-loop, premier worker** | Un agent commence sur toute la demande pendant environ **20 minutes**, avant l’intervention de l’orchestrateur. Celui-ci décide ensuite comment poursuivre et combien de temps donner aux workers suivants. |

Dans la dernière variante, les fichiers déjà modifiés restent disponibles. Le plan s’appuie sur un début de travail : ce qui fonctionne, ce qui bloque et ce qu’il reste à vérifier.

**Commencer à agir sert aussi à découvrir ce qu’il faudra planifier.**

## Ce que donnent ces organisations

| Organisation | Validées sur 20 | Au premier essai |
|---|---:|---:|
| Graphe avec preuves, cache q8 | 12 | 7 |
| Graphe avec preuves, cache q4 | 14 | 9 |
| Task-loop premier worker, cache q8 | 16 | 7 |
| Agent unique avec reprise, cache q8 | 15 | 13 |

Task-loop atteint 16 tâches livrées en autorisant jusqu’à 4 tentatives. Mais l’agent unique avec reprise en livre 15, dont **13 dès le premier essai, contre 7 pour task-loop**. L’organisation obtient un bon total sans montrer qu’elle résout plus sûrement les demandes au premier départ.

Agir avant de planifier reste une piste intéressante. Cette comparaison ne permet pas de lui attribuer le score : les variantes changent aussi les passations, les contextes et les relances, et leur écart final reste dans l’incertitude du benchmark.

## Laisser choisir le temps n’a pas suffi

Les workers limités à 10 minutes pouvaient passer l’essentiel de leur temps à explorer, puis devaient rendre compte juste avant de produire un changement utile.

J’ai donc laissé le Planner choisir lui-même la durée :

| Variante du graphe | Tâches livrées sur 20 | Dès le premier essai |
|---|---:|---:|
| Découpage en étapes, sans choix libre de la durée | **11** | **6** |
| Planner autorisé à choisir la durée | **10** | **6** |

Cette liberté supplémentaire n’améliore pas les résultats observés.

Le problème ne se réduit donc pas à un mauvais minuteur. Choisir le temps suppose de comprendre le travail. Découper une fonctionnalité suppose de trouver des frontières permettant d’implémenter et de vérifier quelque chose de cohérent.

L’expérience suivante sur la [durée des tentatives](/articles/10-oracle-corriger-sans-apprendre-le-test/) éclaire ce coût : sur 48 tentatives d’un agent seul avec reprise, **aucun patch n’est validé à 10 minutes, contre 18 à 30 minutes et 26 à 45 minutes**. 15 minutes supplémentaires n’ajoutent que 2 réussites. Prolonger au-delà de l’heure n’en ajoute aucune. Le meilleur rendement estimé est à 45 minutes. Les tours avec MTP utilisent une horloge équivalente sans MTP pour comparer les durées. La mesure porte sur des tentatives complètes, pas sur les sous-tâches d’un worker. Elle montre pourquoi multiplier les départs très courts peut consommer le budget sans laisser le temps d’aboutir.

## Pour planifier, il faut déjà savoir quelque chose du dépôt

J’ai aussi testé le Planner seul, avec et sans inventaire du code. Sans cet inventaire, ses plans citent **2 fichiers sur les 75 touchés par les solutions de référence**. Avec l’inventaire et les outils de consultation, ils en citent **53 sur 75**.

On passe de plans qui parlent très peu des fichiers concernés à des tâches capables de désigner des endroits précis où intervenir. Cela ne prouve pas encore que les modifications réussiront : les plans ne sont pas exécutés dans cette expérience. Mais cela montre combien l’information disponible change la pertinence du découpage.

Un premier temps de travail peut apporter davantage qu’un inventaire : le modèle rencontre les erreurs, découvre les interactions et éprouve une première approche. Ce sont ces éléments que je voulais donner au Planner avant de lui demander de répartir la suite.

## Le harness organise, mais le modèle sait-il déléguer ?

Nous avons aussi proposé au modèle un arbre de branches et les outils du Team mode. Dans plusieurs essais ciblés, il travaille seul malgré leur présence. Un ordre plus direct déclenche un fork d’exploration qui fonctionne, puis le parent reprend le reste lui-même.

Les plugins imposent donc une partie de la coordination que le modèle n’engage pas spontanément : démarrer un worker, l’arrêter, récupérer son compte rendu et demander la suite. C’est une émulation utile pour tester des relais. Elle ne donne pas automatiquement au modèle la capacité de choisir une bonne décomposition.

Cela rejoint le problème du [Code Mode dans l’article précédent](/articles/04-code-mode-un-outil-ne-suffit-pas/) : **donner un outil au modèle ne lui donne pas la compétence pour l’utiliser efficacement**. Ici, il doit reconnaître ce qui mérite d’être délégué, définir une tâche cohérente, transmettre le bon contexte et évaluer le résultat. Ces choix demandent probablement un apprentissage plus profond qu’une consigne dans le prompt. Un entraînement spécifique à la planification et à la délégation paraît donc nécessaire pour exploiter pleinement ces outils, même si ce benchmark n’en mesure pas l’effet.

## Ce que cet échantillon permet de dire

Nos tâches sont des corrections et des ajouts délimités dans du code existant. Sur ce terrain, les organisations testées n’ont pas établi de gain net face à un agent unique suffisamment équipé.

2 explications restent ouvertes : le modèle maîtrise encore mal la planification et la délégation, mais ces tâches peuvent aussi offrir trop peu de bénéfices au découpage pour en rembourser le coût. Sur une correction ou un ajout délimité qui tient dans le contexte, un agent peut garder le fil seul.

Une migration de .NET Framework 4.8 vers .NET 10 pose une autre question : comment suivre les changements, leurs dépendances et les vérifications sur un chantier plus long ? L’organisation peut alors servir à maintenir le fil au-delà d’une intervention ponctuelle. C’est ce que nous examinerons dans un autre benchmark.

Le constat porte donc sur ces 20 tâches et les organisations testées. Les mesures de durée ajoutent un point concret : il faut laisser le temps au travail d’aboutir, et changer le découpage ou le minuteur ne suffit pas à rendre une organisation efficace. Pour comprendre quand planifier et déléguer devient utile, il faut aussi regarder la nature du travail.

{{< pullquote >}}
L’intérêt d’un plan dépend du travail à accomplir, de ce que le modèle en sait et de sa capacité à l’organiser. Ces 20 tâches donnent un premier résultat, pas une règle pour tous les chantiers.
{{< /pullquote >}}

## Sources

- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Journal du benchmark : extraits documentaires](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Mesure des durées : protocole, horloge équivalente et résultats des trois tours](/data/qwen-dsh-benchmark/duree-des-essais.txt)
