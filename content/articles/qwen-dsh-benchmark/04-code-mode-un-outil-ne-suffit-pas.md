---
title: "Le Code Mode ne s’apprend pas en ajoutant un outil"
slug: "04-code-mode-un-outil-ne-suffit-pas"
date: 2026-12-04
description: "Composer des outils dans un programme demande une stratégie que la seule disponibilité du Code Mode ne garantit pas."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-systems-harness-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 4
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/04.fr.png"
draft: false
---

**Le modèle savait écrire le programme. Il ne savait pas en tirer systématiquement parti pour travailler mieux.**

C’était la difficulté rencontrée avec le Code Mode. Je lui donnais la possibilité de regrouper ses actions, de les lancer en parallèle et de filtrer leurs résultats. Il continuait pourtant souvent à écrire un programme pour une seule lecture, puis un autre pour la suivante.

L’outil était disponible. La manière de travailler qui devait le rendre intéressant n’était pas acquise.

## Ce que le Code Mode change

Dans le mode natif de dsh, Qwen appelle directement les outils de lecture, de recherche ou de modification. Dans le Code Mode testé, il utilise `run_code` pour écrire du TypeScript qui appelle ces outils.

Il peut regrouper des lectures, exécuter des opérations indépendantes en parallèle, boucler et traiter les résultats dans le programme.

Pour 3 fichiers dont il sait déjà avoir besoin, l’enchaînement attendu devient :

**1 programme → 3 lectures → sélection des passages utiles → retour au modèle.**

Chaque aller-retour évité économise une nouvelle génération et le traitement du contexte qui l’accompagne. Filtrer les résultats évite aussi de remplir la conversation avec des sorties inutiles. C’est particulièrement intéressant après ce que nous avons vu sur le coût du compactage.

J’ai comparé les 2 modes sur les mêmes 20 tâches, avec une fenêtre de 64k et jusqu’à 4 essais indépendants de 1 heure.

| Modèle | Outils natifs | Code Mode |
|---|---:|---:|
| Qwen 27B | 10/20 validées | 6/20 |
| Flash-Next | 11/20 | 9/20 |

Sur les 2 modèles, le Code Mode ne livre aucune tâche supplémentaire par rapport au natif et en perd respectivement 4 et 2. Le nombre de tâches reste insuffisant pour établir ces écarts au test apparié retenu. Mais le bénéfice attendu n’apparaît pas dans les résultats. J’ai donc regardé comment les modèles utilisaient réellement cette possibilité.

## Le regroupement reste minoritaire

Sur la campagne complète, l’analyse du journal compte au moins 2 appels d’outils dans 29 % des programmes du 27B et 19 % de ceux de Flash-Next. La majorité enveloppe donc une seule action.

Le 27B réduit son volume total de tokens d’environ 14 %, mais augmente ses tokens de sortie d’environ 17 %. Ses coupures à la limite de génération passent de 16 à 22. Certaines économies de volume accompagnent des essais interrompus prématurément.

Le Code Mode ajoute un langage de composition. Pour le rentabiliser, le modèle doit encore choisir les bons regroupements et les bons résultats à renvoyer.

## La consigne change le comportement, sans garantir le gain

Nous avons alors ajouté une instruction explicite : regrouper les lectures, recherches et commandes indépendantes dans un même programme. Le test porte sur les 5 tâches du premier bloc, avec les 2 modèles.

| Sur le bloc de 5 tâches | Qwen 27B | Flash-Next |
|---|---:|---:|
| Programmes avec plusieurs appels, avant → après consigne | **33 % → 45 %** | **14 % → 28 %** |
| Tours du modèle, avant → après consigne | **1 009 → 838** | **592 → 592** |
| Tâches livrées, avant → après consigne | **3/5 → 3/5** | **3/5 → 3/5** |

Les 2 modèles regroupent davantage leurs appels. Flash-Next commence même à utiliser `Promise.all`, qui permet de lancer des opérations indépendantes en parallèle. Il savait donc produire cette forme de programme, mais ne la choisissait pas spontanément.

Chez le 27B, la consigne réduit aussi le nombre de tours et le volume de tokens d’environ 15 %. Elle a donc un effet concret sur le déroulement du travail.

Chez Flash-Next, le nombre de tours reste identique. Il pouvait déjà émettre plusieurs appels dans une même réponse en mode natif. Ici, il regroupe notamment des programmes qu’il envoyait déjà dans un même tour : la présentation change sans supprimer l’aller-retour au modèle.

**Regrouper davantage d’appels n’est utile que si cela évite du travail : des tours, des lectures ou des résultats inutiles.** Sur ce petit bloc, les mêmes 3 tâches sont livrées dans chaque variante, pour chacun des modèles.

## Une compétence à acquérir

Ma lecture est que certaines méthodes doivent être apprises en profondeur pour devenir une stratégie de travail fiable. Savoir écrire du TypeScript ne suffit pas : il faut reconnaître les actions indépendantes, prévoir celles qui peuvent être regroupées et choisir ce que le programme doit renvoyer.

Le prompt peut déclencher une partie de ces comportements, comme le montre la consigne de regroupement. Dans ces essais, il n’a pas suffi à faire du Code Mode une meilleure façon de résoudre les tâches. Un entraînement spécifique serait une piste pour aller plus loin, qui n’a pas été évaluée ici.

Les coupures de réponses ont également pénalisé les campagnes : tester une reprise fiable serait nécessaire pour distinguer cette fragilité du bénéfice éventuel de la composition.

{{< pullquote >}}
Ajouter un outil donne au modèle une possibilité. Savoir quand et comment l’utiliser efficacement est une compétence supplémentaire.
{{< /pullquote >}}

## Sources

- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Journal du benchmark : extraits documentaires](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Résultats par tâche : all-flashnext](/data/qwen-dsh-benchmark/all-flashnext.json)
- [Résultats par tâche : all-flashnext-ptc](/data/qwen-dsh-benchmark/all-flashnext-ptc.json)
- [Résultats par tâche : all-qwen-indep](/data/qwen-dsh-benchmark/all-qwen-indep.json)
- [Résultats par tâche : all-qwen-ptc](/data/qwen-dsh-benchmark/all-qwen-ptc.json)
- [Résultats par tâche : group-flashnext-ptc](/data/qwen-dsh-benchmark/group-flashnext-ptc.json)
- [Résultats par tâche : group-qwen-ptc](/data/qwen-dsh-benchmark/group-qwen-ptc.json)
