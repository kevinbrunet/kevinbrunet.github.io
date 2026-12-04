---
title: "MTP : avancer de plusieurs tokens sans avancer à l’aveugle"
slug: "09-mtp-accelerer-la-generation"
date: 2026-12-04
description: "Presque deux fois plus de tokens par seconde avec MTP : mesures de débit, acceptation et coût mémoire."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-platform-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 9
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/09.fr.png"
draft: false
---

**De 56 à 105 tokens par seconde pour produire du code. De 56 à 121 pour produire un plan JSON.**

Cette fois, je n’avais changé ni le prompt ni l’organisation du travail. J’avais activé MTP, pour *Multi Token Prediction*, dans le serveur qui exécutait Qwen.

Le gain se situe dans la génération : proposer plusieurs tokens à l’avance, puis les vérifier ensemble pour éviter une partie des étapes séquentielles.

## Pourquoi produire du texte prend du temps

Un modèle autorégressif produit habituellement un token, l’ajoute au contexte, puis calcule le suivant. Un token peut représenter un mot, une partie de mot ou un signe de ponctuation.

Chaque nouveau token dépend de ceux qui précèdent. Pour en produire 1 000, il faut avancer 1 000 fois dans cette chaîne. Sur une carte graphique, ces petites étapes successives peuvent mal exploiter la capacité de calcul disponible.

L’idée du décodage spéculatif est de préparer une courte suite plausible, puis de faire vérifier plusieurs positions en un même passage du modèle principal. Traiter ces positions ensemble peut coûter moins cher que les générer séparément.

## Proposer vite, vérifier en bloc

Dans la configuration testée, llama.cpp utilise le mode `draft-mtp`. Il s’appuie sur les têtes MTP du modèle pour proposer la suite. [La documentation de llama.cpp décrit ce mécanisme de décodage spéculatif](https://github.com/ggml-org/llama.cpp/blob/master/docs/speculative.md).

Imaginons 3 tokens proposés : **A, B, C**. Le modèle principal les vérifie. Il peut accepter A et B, refuser C, puis poursuivre à partir de la partie validée. Les propositions situées après un refus ne sont pas conservées telles quelles.

| Étape | Ce qui se passe |
|---|---|
| **Proposition** | Le mécanisme MTP prépare plusieurs tokens à l’avance. |
| **Vérification** | Le modèle principal contrôle les propositions en bloc. |
| **Continuation** | La génération avance avec les tokens acceptés et reprend au point où la proposition ne convient plus. |

La vérification porte sur les tokens à générer. Elle ne juge pas si le code produit compile ou satisfait la demande : ce sera le rôle des outils et des tests.

**Le gain vient des étapes de génération économisées, après paiement du coût de proposition et de vérification.** Si les propositions sont souvent refusées, ce travail supplémentaire rapporte peu.

## Ce que j’ai mesuré

Les premières mesures comparent 4 configurations : sans spéculation, puis avec un maximum de **1, 2 ou 3 tokens proposés**. Chaque configuration reçoit 3 demandes, répétées 2 fois : écrire du code, analyser un long contexte de code et produire un plan JSON. Cela donne **24 générations**. Un tableau complémentaire de mesures, fourni le 4 décembre, étend la comparaison jusqu’à **6 tokens proposés** pour chercher où le gain plafonne. Les données brutes archivées couvrent les 24 générations initiales, de la référence à 3 tokens proposés.

Le banc utilise Qwen3.8-27B dans llama.cpp, à 128k de contexte, cache KV q4 et une seule conversation à la fois.

Voici les débits arrondis en tokens par seconde. L’accélération moyenne est la moyenne des facteurs calculés pour les 3 demandes :

| Maximum de tokens proposés | Code court | Long contexte (37k) | Plan JSON | Accélération moyenne | Acceptation |
|---|---:|---:|---:|---:|---:|
| **Sans MTP** | **56** | **51** | **56** | **×1,00** | — |
| **1** | **85** | **78** | **86** | **×1,52** | **78 %** |
| **2** | **99** | **89** | **109** | **×1,81** | **67 %** |
| **3** | **105** | **95** | **121** | **×1,96** | **57 %** |
| **4** | **104** | **97** | **119** | **×1,95** | **49 %** |
| **5** | **102** | **95** | **117** | **×1,91** | **43 %** |
| **6** | **91** | **86** | **105** | **×1,72** | **36 %** |

## Pourquoi proposer davantage finit par ralentir

**Le gain plafonne à 3 ou 4 tokens proposés.** À 5, il commence à reculer. À 6, le recul devient net sur les 3 demandes.

La colonne « acceptation » montre la part des tokens proposés qui sont retenus. Avec un maximum de 3 tokens, elle atteint **57 %**. Avec 6, elle tombe à **36 %**. On prépare des suites plus longues, mais une part croissante de ce travail est rejetée. Le coût de proposition et de vérification finit par dépasser le bénéfice des tokens supplémentaires acceptés.

**Je retiens donc 3 tokens : presque 2 fois le débit initial, sans gain moyen supplémentaire en passant à 4.** Le bon réglage est celui qui économise le plus de temps au total.

## Générer 2 fois plus vite ne divise pas toute la requête par 2

Avant de générer, le serveur doit traiter le texte reçu : la demande, le code et l’historique. Cette phase s’appelle le **prefill**.

Sur le premier appel avec le long contexte, il traite environ **36 700 tokens d’entrée**. Avec MTP, le débit de cette phase baisse d’environ **11 %**.

Le temps complet de l’appel passe pourtant de **52,3 à 35,1 secondes**, soit environ **un tiers de temps économisé**. L’accélération de la génération compense le surcoût à l’entrée.

Pour un agent de code, le temps total comprend aussi les lectures, la compilation et les tests. MTP accélère la partie consacrée à produire les réponses et le raisonnement. Plus cette partie occupe la session, plus le gain de génération a de poids sur le temps de travail.

## Le gain consomme un peu de la mémoire libérée par q4

Les relevés au démarrage passent de **28 453 MiB sans MTP à 30 155 MiB avec 3 tokens proposés** : environ **1,7 Gio supplémentaires**. La configuration tient sur la carte utilisée.

On retrouve le choix de l’article précédent : la mémoire disponible peut servir au contexte, aux conversations simultanées ou à l’accélération d’une conversation. Ici, q4 et MTP permettent de combiner un contexte de 128k avec une génération nettement plus rapide.

## Moins attendre la génération

Dans une tentative limitée à 1 heure, attendre moins longtemps les générations peut laisser davantage de place pour modifier, tester et corriger. Le banc MTP mesure la vitesse. Les 24 sorties ne sont pas évaluées par les tests DeepSWE.

Le gain est particulièrement intéressant pour ce modèle, qui produit de longues générations de raisonnement et de code. MTP réduit le temps passé à les attendre. Les lectures de fichiers, la compilation et les tests conservent leur propre coût : c’est la part de génération dans le temps total qui détermine l’accélération de la session.

{{< pullquote >}}
Avec 3 tokens proposés, MTP produit presque 2 fois plus de tokens par seconde sur la même machine. En proposer 6 fait moins bien : le gain vient du travail de génération réellement économisé.
{{< /pullquote >}}

## Sources

- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Banc MTP : mesures des 24 générations](/data/qwen-dsh-benchmark/mtp-generations.json)
- [MTP : tableau complémentaire de 1 à 6 tokens proposés, 4 décembre 2026](/data/qwen-dsh-benchmark/mtp-extension.txt)
