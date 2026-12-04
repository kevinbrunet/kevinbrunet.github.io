---
title: "Une réponse coupée ne devrait pas perdre toute la tentative"
slug: "07-reprendre-une-reponse-coupee"
date: 2026-12-04
description: "Comment une limite sur une réponse arrête toute une tentative, et ce que la reprise restaure réellement."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-reliability"]
series: ["qwen-dsh-benchmark"]
series_order: 7
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/07.fr.png"
draft: false
---

**28 tentatives sur 52 arrêtées parce qu’une réponse était trop longue. Parmi elles, 26 sans aucune modification du dépôt.**

C’est ce que montrait la campagne dsh native à 128k. L’agent pouvait encore avoir du temps pour travailler, mais une limite sur une seule réponse mettait fin à toute sa tentative.

Avant de demander au modèle de mieux résoudre les tâches, il fallait déjà lui permettre de continuer.

## La limite d’une réponse devient celle d’une tâche

Les réponses étaient plafonnées à 16 384 tokens de sortie, raisonnement compris. Qwen pouvait consacrer une longue génération à explorer des options avant de produire un appel d’outil.

La coupure ne concernait qu’environ **1 réponse sur 160**. Ce taux pouvait sembler faible. Mais une tentative comprend de nombreuses réponses, et une seule coupure suffisait à l’arrêter. À l’échelle du travail demandé, le problème touchait **plus de la moitié des tentatives**.

Qwen Code disposait d’un mécanisme de récupération. J’en ai adapté le principe dans dsh : détecter l’interruption, redonner la fin du texte coupé et demander de poursuivre directement, avec une limite de sortie temporairement relevée.

| Sans reprise | Avec reprise |
|---|---|
| Réponse coupée → fin du tour → **fin de la tentative** | Réponse coupée → demande de continuation → **retour au travail** |

## La première relance ne relançait pas vraiment

La première version du plugin ajoutait une instruction dans le tour courant. Le modèle pouvait reprendre et appeler un outil, puis le programme s’arrêtait à nouveau : le tour gardait son état « terminé sur limite de tokens ».

Il fallait ouvrir un nouveau tour et faire attendre le programme qui pilotait l’agent. Changer le message de continuation ne pouvait pas corriger ce défaut : la relance devait aussi exister dans le fonctionnement du harness.

Dans la configuration du banc, la sortie de reprise pouvait monter à 22 000 tokens, en restant bornée par la place disponible. Les reprises successives étaient limitées. Le but était de poursuivre le travail, sans déplacer inutilement le seuil de compactage par une réserve de sortie démesurée.

## 15 tentatives ont pu aller au bout après correction

Le plugin intervient dans **17 tentatives sur 42**. 2 sont perturbées par son défaut initial.

Après correction, le journal relève :

| Tentatives avec une coupure récupérée | Résultat |
|---|---:|
| Poursuivies jusqu’à un patch évalué | **15/15** |
| Dont patch validé par les tests | **3/15** |
| Encore arrêtées par la coupure de réponse | **0/15** |

La reprise a donc régulièrement restauré une possibilité de terminer. Elle a transformé une minorité de ces situations en réussite. Les autres patches avaient encore des défauts à résoudre.

Le total de la campagne passe de **12 à 15 tâches livrées**, et de **8 à 13 dès le premier essai**. Comme l’a montré l’[article sur la variance](/articles/02-la-variance-l-ennemi-invisible/), cette hausse mêle l’effet de la reprise et une bonne série du modèle. La campagne conserve aussi les 2 essais touchés par le défaut initial.

## Les cas où le mécanisme est visible

3 trajectoires montrent ce que la continuation a permis :

| Cas | Sans reprise, dans les 2 références | Avec reprise | Coupures récupérées dans l’essai gagnant |
|---|---|---|---:|
| **1** | Échec après 4 essais dans chaque référence | Réussite au **1er essai** | **1** |
| **2** | Échec après 4 essais dans chaque référence | Réussite au **4e essai** | **3** |
| **3** | Réussite aux essais 4 et 2 | Réussite au **1er essai** | **3** |

Dans ces essais, le modèle a pu produire un résultat validé après une interruption qui aurait arrêté le travail dans le fonctionnement précédent.

## Une référence à conserver pour les prochains tests

Task-loop relance aussi des workers arrêtés. Comparer son organisation à un agent natif privé de reprise mélange donc la coordination et la résistance aux coupures.

Les prochains tests doivent donner aux configurations comparées une gestion de l’interruption aussi proche que possible. Sinon, une méthode peut paraître meilleure simplement parce qu’elle laisse l’agent continuer.

La campagne suivante sur la [durée des tentatives](/articles/10-oracle-corriger-sans-apprendre-le-test/) observe encore des arrêts sur limite de sortie malgré la reprise activée, dont un sans patch au troisième tour. Activer le mécanisme ne suffit donc pas : les logs doivent confirmer que l’agent a réellement pu poursuivre.

{{< pullquote >}}
Une limite de longueur de réponse ne devrait pas décider à elle seule qu’une tâche est perdue. Avant de juger ce que le modèle sait faire, il faut lui laisser la possibilité d’aller au bout.
{{< /pullquote >}}

## Sources

- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Journal du benchmark : extraits documentaires](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Résultats par tâche : native128-qwen](/data/qwen-dsh-benchmark/native128-qwen.json)
- [Résultats par tâche : native128or-qwen](/data/qwen-dsh-benchmark/native128or-qwen.json)
- [Mesure des durées : protocole, horloge équivalente et résultats des trois tours](/data/qwen-dsh-benchmark/duree-des-essais.txt)
