---
title: "20 tâches, un modèle local : le protocole du benchmark"
slug: "01-le-protocole-du-benchmark"
date: 2026-12-04
description: "Le protocole de 20 tâches DeepSWE pour comparer les harnesses, le contexte, les outils et les réglages de Qwen local."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-evaluation-evals"]
series: ["qwen-dsh-benchmark"]
series_order: 1
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/01.fr.png"
draft: false
---

Comment tirer le meilleur d’un modèle de code grâce au harness ? C’est la question que j’ai voulu explorer en faisant travailler Qwen local sur des demandes de développement.

Le harness organise son travail : il lui présente les outils, gère sa conversation et décide comment poursuivre lorsqu’il manque de contexte ou qu’une réponse s’interrompt. Il peut aussi lui faire établir un plan ou répartir le travail entre plusieurs agents.

Ces choix promettent d’aider le modèle. Je voulais mesurer lesquels lui permettent réellement de terminer davantage de tâches, avec quel temps et quelles ressources.

## Faire évoluer du code qui existe déjà

J’ai utilisé DeepSWE v1.1, un benchmark qui demande aux agents de travailler dans de véritables dépôts logiciels. Les tâches portent sur des corrections et des ajouts fonctionnels : accepter des alias de champs dans une bibliothèque, prendre en charge le HTML, proposer une autocomplétion asynchrone ou étendre la syntaxe d’un interpréteur.

L’agent doit comprendre l’existant, trouver où intervenir, modifier le code et vérifier son résultat. La nouvelle fonctionnalité doit fonctionner tout en préservant les comportements déjà présents.

C’est un terrain concret pour observer où il avance et où il perd du temps. A-t-il les informations nécessaires ? Passe-t-il trop longtemps à explorer ? Son plan l’aide-t-il à produire ? Réussit-il à reprendre un travail interrompu ?

## Comparer les façons de faire travailler le modèle

Le modèle principal est Qwen3.8-27B, exécuté en local sur une RTX 5090. J’ai aussi testé Qwen3.8 Flash-Next, notamment pour comparer les outils natifs au Code Mode avec un second modèle. Plus volumineux, il utilise aussi la mémoire et le processeur de la machine, ce qui le rend plus lent dans cette configuration. Il intervient dans une partie des expériences, tandis que le 27B sert de fil conducteur à la série.

La machine donne un cadre pratique à l’expérience : sa mémoire et sa vitesse déterminent la quantité de travail que l’on peut lui demander.

J’ai comparé DeepSeek Harness, ou dsh, et Qwen Code, puis essayé différentes organisations et différents réglages autour du modèle.

Les questions sont simples à formuler. Est-ce qu’une conversation plus grande aide davantage qu’un découpage entre agents ? Le modèle utilise-t-il mieux ses outils lorsqu’il peut les composer dans un programme ? Vaut-il mieux lui demander un plan immédiatement ou le laisser commencer à travailler ? Que gagne-t-on en lui permettant de continuer après une réponse coupée ?

Voici les familles d’expériences explorées :

| Expérience | Fonctionnement |
|---|---|
| **dsh et Qwen Code** | Faire travailler le même modèle dans 2 harnesses, qui lui présentent les outils et gèrent sa conversation différemment. |
| **Taille du contexte et compactage** | Donner au modèle davantage de place pour conserver ses échanges, puis observer comment chaque harness retire ou résume les informations lorsque cette place manque. |
| **Code Mode** | Permettre au modèle d’écrire un programme qui enchaîne plusieurs appels d’outils, les parallélise et filtre leurs résultats avant de les lui renvoyer. |
| **Mstar** | Mettre une méthode de travail documentée à disposition du modèle, puis lui demander explicitement d’en suivre les procédures. |
| **Boucle de workers et graphe de raisonnement expérimental** | Faire travailler des agents successifs sur le même dépôt, avec transmission par comptes rendus ou par un graphe conservant questions, affirmations et preuves. |
| **Planification, arbres de questions et délégation** | Demander au modèle de découper le travail, avant ou après une première exploration, et lui permettre de confier certaines recherches à d’autres agents. |
| **Relecture critique et registre de preuves** | Ajouter une étape qui confronte les affirmations de l’agent aux observations et aux tests, pour vérifier ce qui est réellement terminé. |
| **Reprise après coupure** | Détecter une réponse interrompue par sa limite de longueur et relancer le modèle pour qu’il poursuive au lieu d’abandonner toute la tentative. |
| **Cache KV q8/q4** | Réduire la précision des données intermédiaires conservées pour la conversation afin de diminuer leur occupation mémoire, en vérifiant l’effet sur les réussites. |
| **Multi Token Prediction — MTP** | Faire proposer plusieurs tokens à l’avance, puis les vérifier ensemble pour accélérer la génération. |

Un worker est un agent chargé d’une partie du travail. Selon l’organisation, il transmet un compte rendu au suivant ou enregistre ses résultats dans le graphe. Certaines pistes ont donné lieu à des campagnes sur les 20 tâches, d’autres à des essais ciblés. Les tests de planification seule et de vitesse MTP examinent une capacité précise, sans mesurer directement une tâche de code livrée.

Le fil directeur consiste à reprendre les mêmes demandes pour observer ce que le harness change dans la manière de les résoudre.

## 20 tâches pour pouvoir multiplier les comparaisons

Chaque tentative dispose de 1 heure au maximum. Chaque configuration peut essayer jusqu’à 4 fois une même tâche, avec arrêt au premier succès.

Sur 20 tâches, cela représente déjà un plafond de 80 heures de résolution pour un seul harness. Répéter ce travail sur les 113 tâches de DeepSWE, puis sur chaque variante, aurait fortement limité le nombre d’expériences réalisables. J’ai donc retenu 20 tâches pour pouvoir comparer plusieurs pistes avec la machine disponible.

Chaque nouvel essai repart du même état initial du dépôt, sans les modifications ni les diagnostics de la tentative précédente. Cela permet d’observer ce que plusieurs chances apportent à une configuration. À l’intérieur d’un essai, les agents peuvent en revanche partager le code modifié et se transmettre des informations : c’est justement une des organisations que l’on teste.

## Juger le code produit

L’agent peut lancer les tests disponibles pendant son travail. À la fin, son patch est soumis à un vérifieur séparé, avec des tests qui ne lui ont pas été fournis.

Ces contrôles examinent le comportement demandé et les régressions. Le verdict permet d’accepter la proposition, de la rejeter ou de signaler que la vérification n’a pas pu aboutir.

Le code laissé dans le dépôt est évalué même si l’agent atteint la limite de temps. Ce qui compte est le résultat produit. Un agent peut avoir terminé une correction avant d’avoir fini de la raconter.

## Mesurer la réussite et le chemin pour l’obtenir

Je regarde d’abord combien de tâches sont validées dès le premier essai, puis combien le sont en autorisant les tentatives suivantes. Une configuration peut obtenir une bonne couverture finale tout en demandant davantage de reprises.

Le temps, les ressources consommées et les traces expliquent ensuite ce résultat. Ils permettent de voir si l’agent a passé son heure à implémenter, à relire le dépôt, à remplir une méthode ou à résumer sa conversation. Les essais sur la mémoire et la vitesse de génération complètent cette recherche : ils examinent comment mieux employer la même machine.

Au fil des campagnes, j’ai modifié les outils et les consignes, puis repris les mesures. Cette série raconte ce que ces expériences m’ont appris sur les harnesses et sur la manière dont le modèle s’en sert.

La première leçon est arrivée avec une série de réussites particulièrement encourageante. **J’avais changé quelque chose. Restait à savoir si c’était bien ce qui avait amélioré les résultats.**

## Sources

- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Journal du benchmark : extraits documentaires](/data/qwen-dsh-benchmark/journal-extraits.txt)
