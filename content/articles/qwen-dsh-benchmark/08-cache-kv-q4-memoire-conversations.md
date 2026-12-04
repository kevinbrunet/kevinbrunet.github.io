---
title: "Le cache q4 : que faire de la mémoire libérée ?"
slug: "08-cache-kv-q4-memoire-conversations"
date: 2026-12-04
description: "Le cache KV q4 libère de la mémoire pour le contexte ou la concurrence, sans dégradation détectée à 128k dans ces essais."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-platform-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 8
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/08.fr.png"
draft: false
---

**À 256k de contexte, Qwen ne chargeait plus sur ma carte graphique avec le cache q8. Avec le cache q4, il chargeait.**

Le modèle était le même. Les poids occupaient toujours la même place. J’avais réduit la précision des valeurs utilisées pour conserver les calculs de la conversation.

Ce changement ouvrait 2 possibilités : garder davantage de contexte, ou faire tenir davantage de conversations en parallèle. Il fallait vérifier ce qu’il coûtait en qualité.

## La conversation occupe aussi de la mémoire

La mémoire du GPU accueille les poids du modèle, mais aussi des données propres aux conversations en cours.

Le **cache KV** conserve des résultats intermédiaires des calculs d’attention sur les tokens déjà traités. Le serveur les réutilise pour produire la suite. Plus la fenêtre de contexte prévue est grande, plus il faut réserver de place à ce cache.

Passer de q8 à q4 consiste à représenter ses valeurs avec moins de précision. Elles prennent moins de place, comme des nombres que l’on arrondirait pour les stocker plus économiquement.

**Le texte de la conversation reste entier.** On ne remplace pas les échanges par un résumé, comme lors du compactage. Les poids du modèle restent eux aussi inchangés, au format Q6_K_XL dans mes essais.

## Plus de 4 gigaoctets de marge

Le budget calculé pour le cache de ce modèle à 256k donne :

| Format du cache KV | Mémoire du cache à 256k |
|---|---:|
| **q8** | **Environ 9,1 Go** |
| **q4** | **Environ 4,8 Go** |
| **Économie** | **Environ 4,3 Go** |

Les poids occupent déjà environ **25,9 Go**. Quelques gigaoctets changent donc ce qui tient sur la carte.

Le chargement le confirme : la configuration à 256k échoue en q8 et démarre en q4, avec environ **31,6 Go de mémoire GPU occupée**. Les premiers essais utilisent ensuite un historique dépassant réellement 128k.

Après le passage de 64k à 128k, c’est une autre façon de repousser le moment où le harness doit compacter. On conserve plus longtemps les informations disponibles au lieu de choisir lesquelles résumer ou retirer.

## La précision réduite change-t-elle les résultats ?

Une valeur arrondie peut modifier les calculs suivants et donc les tokens choisis. Le gain mémoire ne suffit pas : il faut vérifier si le modèle résout toujours les tâches.

J’ai comparé q8 et q4 **à 128k**, en gardant la même configuration dans chaque paire de campagnes : mêmes poids, même harness, mêmes 20 tâches et même budget d’essais.

| Harness | Tâches livrées en q8 | En q4 |
|---|---:|---:|
| **Qwen Code** | **13/20** | **16/20** |
| **Task-loop, premier worker** | **16/20** | **15/20** |
| **dsh natif** | **12/20** | **13/20** |
| **Graphe de raisonnement avec preuves** | **12/20** | **14/20** |

Le 16/20 de Qwen Code pouvait donner envie de déclarer q4 meilleur. Mais task-loop perd une tâche, et les écarts doivent être lus avec la variance observée dans cette série.

L’analyse regroupe **80 comparaisons harness/tâche**, sur les mêmes 20 tâches. Au premier essai, 11 comparaisons favorisent seulement q8 et 16 seulement q4. Le test apparié donne `p = 0,44`. La livraison dans le budget complet ne fait pas davantage apparaître de différence significative.

**Je retiens donc le gain de mémoire sans dégradation détectée sur ces essais.** Le chargement à 256k établit la faisabilité matérielle. Les comparaisons de qualité portent sur 128k.

## Une autre utilisation : plusieurs conversations à la fois

La place libérée peut aussi servir à faire avancer plusieurs conversations en parallèle.

Les poids sont chargés une fois, tandis que chaque conversation a besoin de son cache. Le serveur peut regrouper le traitement de plusieurs séquences et mieux utiliser le GPU. [llama.cpp propose le décodage parallèle et le continuous batching](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md).

L’intérêt économique est concret : **la même machine peut produire davantage de travail sur une durée donnée**. Plusieurs conversations peuvent aussi correspondre à plusieurs essais indépendants, que l’oracle départagera ensuite.

Le gain recherché est le débit total. Si chaque conversation ralentit un peu, mais que l’ensemble livre davantage de tâches par heure, l’utilisation de la machine s’améliore.

C’est la prochaine mesure à faire avec la mémoire économisée : augmenter le nombre de conversations simultanées et comparer les **tâches validées par heure**, le temps d’attente et la consommation. Les campagnes q4/q8 ont testé la qualité à contexte égal. Elles n’ont pas mesuré ce gain de concurrence.

## Choisir où employer la marge

Sur une machine locale, le budget mémoire impose des choix : taille du modèle, longueur du contexte et nombre de conversations qui peuvent avancer ensemble.

Dans mes essais, q4 a rendu possible une fenêtre qui ne chargeait pas en q8, sans perte de qualité détectée dans les comparaisons à 128k.

{{< pullquote >}}
La mémoire libérée permet de garder plus de travail en tête ou de faire avancer plus de tentatives. C’est une capacité supplémentaire obtenue avec la même carte graphique.
{{< /pullquote >}}

## Sources

- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Journal du benchmark : extraits documentaires](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Cache KV : quatre paires de campagnes par tâche](/data/qwen-dsh-benchmark/q4-q8-campaigns.json)
