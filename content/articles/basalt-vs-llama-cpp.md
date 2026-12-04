---
title: "Basalt vs llama.cpp : les différences pour faire tourner une IA en local"
seo_title: "Basalt vs llama.cpp : différences, performances et lequel choisir"
slug: "basalt-vs-llama-cpp"
date: 2026-12-04
description: "llama.cpp mise sur la compatibilité. Basalt se concentre sur les GPU NVIDIA Blackwell. Voici ce qui les distingue et dans quels cas s’intéresser à chacun."
categories: ["Intelligence artificielle", "Architecture logicielle"]
tags: ["ai-platform-engineering"]
collection: "ARCHITECTURE"
cover: "/images/articles/basalt-vs-llama-cpp.fr.png"
draft: false
---

## Côté vitesse : Basalt face à llama.cpp

Le projet Basalt publie une comparaison directe sur **Inkling 2 Mini, avec une seule RTX 5090 à 400 W**. Les deux moteurs reçoivent les mêmes tokens d’entrée, avec les mêmes longueurs et températures de génération.

| Type de réponse | llama.cpp | Basalt | Rapport des débits |
| --- | ---: | ---: | ---: |
| Conversation | 94,5 tokens/s | 347 tokens/s | × 3,7 |
| Sortie structurée | 92,5 tokens/s | 628 tokens/s | × 6,8 |
| Texte courant | 94,5 tokens/s | 296 tokens/s | × 3,1 |

**Sur ces tests, Basalt génère donc environ 3 à 7 fois plus vite.** Le gain le plus élevé concerne les sorties structurées, où son mécanisme de proposition réussit davantage de prédictions.

Les configurations diffèrent : Basalt utilise son paquet NVFP4/MXFP8 avec décodage spéculatif, llama.cpp un GGUF IQ4_NL sans cette accélération. Le tableau compare les performances de ces deux configurations complètes, sans isoler le gain du moteur ni établir une qualité identique.

Source : [comparatif publié par Basalt pour Inkling 2 Mini](https://github.com/jesdga95/basalt/blob/main/docs/models/inkling2.md#speed), avec llama.cpp au commit `29b52d398`, modèle entièrement chargé sur le GPU et Flash Attention activée. Rapports calculés à partir des débits publiés. Ces résultats proviennent de l’équipe Basalt.


Pour exécuter un LLM en local, llama.cpp offre une grande liberté de matériel et de modèles. Basalt explore une autre voie : se concentrer sur les GPU NVIDIA Blackwell pour en tirer davantage de performances.

Les deux projets proposent un moteur d’inférence et un serveur utilisable par vos applications : [llama.cpp](https://github.com/ggml-org/llama.cpp) d’un côté, [Basalt](https://github.com/jesdga95/basalt) de l’autre.

Leur différence principale tient à leur ambition. **llama.cpp cherche à fonctionner sur beaucoup de machines. Basalt se concentre sur les GPU NVIDIA Blackwell pour en exploiter les capacités.**

## La comparaison en un regard

| | llama.cpp | Basalt |
| --- | --- | --- |
| **Approche** | Un moteur polyvalent, utilisable sur de nombreux matériels | Un moteur spécialisé pour NVIDIA Blackwell |
| **Matériel** | Processeur seul, Mac avec GPU Apple, GPU NVIDIA, AMD ou Intel selon la configuration | GPU Blackwell, comme la RTX 5090, ou machines compatibles comme le DGX Spark |
| **Systèmes** | Linux, Windows et macOS | Linux et Windows sur les plateformes prises en charge |
| **Modèles** | Un large choix d’architectures prises en charge, avec des fichiers GGUF | Une sélection de modèles, préparés dans des fichiers `.basalt` |
| **Mémoire** | Peut répartir le travail entre processeur et carte graphique | Peut utiliser la RAM pour certains grands modèles, avec des règles propres à chacun |
| **Connexion à une application** | Serveur avec API compatible OpenAI et Anthropic | Serveur avec API compatible OpenAI et Anthropic |
| **Intérêt principal** | Garder de la liberté sur le matériel et les modèles | Explorer les performances d’une configuration Blackwell ciblée |

Ces différences sont décrites dans les [plateformes de Basalt](https://github.com/jesdga95/basalt/blob/main/docs/platforms.md), son [format de modèle](https://github.com/jesdga95/basalt/blob/main/docs/model-file.md), ainsi que les guides de [compilation](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md) et du [serveur llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md).

## llama.cpp : la liberté de changer de machine

L’intérêt de llama.cpp se voit vite si vous avez plusieurs ordinateurs. Vous pouvez l’utiliser sur un Mac, sur un PC équipé d’une carte graphique ou sur une machine qui ne dispose que de son processeur.

La vitesse dépendra du matériel, mais vous restez dans le même environnement logiciel. Vous pouvez aussi choisir parmi les modèles dont llama.cpp prend en charge l’architecture.

C’est une base pratique pour découvrir l’IA locale, essayer plusieurs modèles ou équiper des postes différents. Vous avez davantage de latitude pour adapter le modèle à la machine disponible.

## Basalt : se concentrer sur une machine pour aller plus vite

Basalt resserre le périmètre : une famille de GPU et une sélection de modèles. Ce choix permet de travailler des optimisations adaptées à cet ensemble.

Il prépare notamment des fichiers `.basalt` qui peuvent réunir le modèle et des composants d’accélération. Selon le modèle, un mécanisme propose plusieurs morceaux de réponse à l’avance, puis le modèle principal les vérifie. Lorsque les propositions sont bonnes, la génération peut avancer plus vite. Cette technique s’appelle le **décodage spéculatif**.

llama.cpp propose lui aussi du décodage spéculatif. La différence se situe donc dans la façon dont le moteur, le modèle et ses composants sont préparés et optimisés ensemble.

En contrepartie, Basalt impose de vérifier que votre carte et votre modèle sont pris en charge. **Posséder un GPU NVIDIA ne suffit pas : Basalt cible Blackwell.**

## Lequel choisir ?

**Vous avez un Mac, un GPU AMD, un ancien GPU NVIDIA ou vous voulez utiliser le processeur seul ?** llama.cpp correspond à ce besoin de compatibilité.

**Vous voulez essayer de nombreux modèles et changer facilement de matériel ?** llama.cpp offre le périmètre le plus large des deux.

**Vous avez une station Blackwell et votre modèle est pris en charge par Basalt ?** Basalt mérite un essai à côté de llama.cpp. C’est dans cette situation que sa spécialisation présente un intérêt direct.

Pour cet essai, quelques questions suffisent : la réponse commence-t-elle plus vite ? S’affiche-t-elle plus rapidement ? Reste-t-elle aussi bonne ? Le modèle tient-il confortablement en mémoire ?

{{< thesis >}}
llama.cpp privilégie la polyvalence. Basalt privilégie l’optimisation d’un ensemble matériel et modèle plus précis. Le premier élargit vos possibilités, le second mérite votre attention si votre configuration correspond à sa cible.
{{< /thesis >}}

## Sources

- [Basalt : présentation du projet](https://github.com/jesdga95/basalt).
- [Basalt : matériel et systèmes pris en charge](https://github.com/jesdga95/basalt/blob/main/docs/platforms.md).
- [Basalt : fichiers modèles et composants intégrés](https://github.com/jesdga95/basalt/blob/main/docs/model-file.md).
- [Basalt : comparaison Inkling 2 Mini avec llama.cpp sur RTX 5090](https://github.com/jesdga95/basalt/blob/main/docs/models/inkling2.md#speed).
- [llama.cpp : présentation du projet](https://github.com/ggml-org/llama.cpp).
- [llama.cpp : matériels et compilation](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md).
- [llama.cpp : serveur et fonctionnalités](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md).
