---
title: "Pi optimise son classement. Moi, je récupère les régressions."
seo_title: "Agents IA et Pi : pourquoi les evals de non-régression sont indispensables"
slug: "pi-evals-non-regression"
date: 2026-12-29
description: "Trois migrations réussies sur trois, en moins de temps. En recomptant les avertissements, j’ai découvert ce qu’une phrase ajoutée par Pi avait changé."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-evaluation-evals", "ai-systems-harness-engineering", "ai-reliability"]
collection: "SYSTÈMES"
cover: "/images/articles/pi-evals-non-regression.fr.png"
draft: false
---

En 1 h 29, mon agent a terminé une migration qui lui prenait jusque-là un peu plus de deux heures. Tous les tests passent. C’est le meilleur temps des six essais que je viens de comparer.

C’est aussi la version du code que j’ai le moins envie de récupérer.

Il reste 617 avertissements de compilation, dont 181 sur la nullabilité. Quinze jours plus tôt, sur la même migration, l’agent avait laissé huit avertissements de nullabilité au premier essai et aucun aux deux suivants.

La consigne de les corriger figurait dans les six essais.

**Voilà pourquoi les evals de non-régression sont indispensables.** Si je m’étais contenté de vérifier que les tests passaient et de chronométrer la migration, j’aurais recommandé la mise à jour.

## Trois réussites sur trois, avant comme après

Je me sers d’Elsa Workflows 2.12 pour évaluer mes agents de code sur une tâche longue. Il faut migrer la solution vers .NET 10, corriger les vulnérabilités des dépendances, conserver les tests au vert et réduire les avertissements de compilation sans les masquer.

Le 28 décembre, j’ai mis à jour en même temps basalt, le moteur qui fait tourner Qwen4-35B-A3B sur ma RTX 5090, le pack qui contient les poids du modèle et Pi, le logiciel qui construit les requêtes et permet au modèle d’utiliser des outils.

Sur mes trois bancs de vitesse, le débit a progressé de 37 à 44 %. J’avais donc une explication toute trouvée au fait que la migration se termine plus vite.

Puis j’ai recompté les avertissements distincts dans les journaux de compilation.

| Migration d’Elsa | 15 décembre | 29 décembre |
|---|---:|---:|
| Essais acceptés | 3 sur 3 | 3 sur 3 |
| Durée médiane | 2 h 13 | 1 h 40 |
| Avertissements distincts | 348, 207, 288 | 471, 591, 617 |
| Dont avertissements de nullabilité | 8, 0, 0 | 181, 170, 181 |
| Fichiers C# modifiés dans les sources | 143, 207, 228 | 52, 22, 12 |

## Ce que Pi envoyait à mon modèle

J’ai testé chaque mise à jour séparément pour identifier l’origine de la régression. Les résultats pointaient vers Pi.

Pi est open source. J’ai donc pu examiner les changements apportés au code entre les versions 1.6 et 1.12. Dans la partie qui construit le prompt système, deux lignes ajoutaient désormais cette phrase pour mon modèle.

```text
<model>
You are powered by the model qwen4-35b-a3b (provider: local).
</model>
```

Le nom du modèle figurait déjà dans le champ `model` de la requête HTTP. Ce champ indique au serveur quel modèle appeler. Pi avait ajouté une phrase pour le dire aussi à Qwen.

J’ai commenté ces deux lignes dans une copie de Pi 1.12 et relancé la migration.

| Même moteur, même ancien pack de Qwen | Avertissements | Dont nullabilité | Fichiers C# modifiés |
|---|---:|---:|---:|
| Pi 1.12 | 622 | 181 | 40 |
| Pi 1.6 | 266 | 0 | 155 |
| Pi 1.12 sans la phrase | 239 | 0 | 141 |

Avec la phrase, les quatre migrations laissent entre 170 et 181 avertissements de nullabilité. Sans elle, les trois autres en laissent zéro.

## Evals de non-régression, le diable se cache dans les critères

Une eval de non-régression consiste à faire rejouer à l’agent une tâche représentative de votre travail et à comparer le résultat à celui d’une version de référence. L’objectif est de repérer ce que l’agent faisait bien et qu’il fait moins bien depuis la mise à jour.

Sur Elsa, je peux tirer trois conclusions des mêmes essais. Si je regarde les tests, les deux versions se valent. Si j’ajoute le temps d’exécution, je recommande la mise à jour. Si je regarde le travail qu’il me reste à faire, je reviens à la version précédente.

Et même là, il faut savoir quoi compter. Je peux faire disparaître les avertissements de nullabilité en désactivant le contrôle dans le projet. Si mon eval se contente de les compter, elle donnera la meilleure note possible à cette « correction ».

**À l’heure de l’IA, la mesure est le nerf de la guerre.** Quand je relis une migration, je sais où regarder pour voir si le problème a été corrigé ou si on a simplement fait taire le compilateur. C’est cette expertise qui fait la différence. Encore faut-il la traduire en critères que mon eval saura vérifier.

## Et maintenant, mon coup de gueule

Pourquoi diable Pi a-t-il jugé utile de dire à Qwen qu’il s’appelait Qwen ?

La [pull request nº 12969](https://github.com/earendil-works/pi/pull/12969), fusionnée le 10 décembre, donne le point de départ. Sur le *Harness Leaderboard* de Hugging Face, Pi passe de la 4ᵉ à la 19ᵉ place avec Qwen4-35B-A3B. L’essentiel de l’écart vient de DeepSWE. Les traces montrent que sous Pi, Qwen ne produit aucun token de raisonnement sur 48 % des appels, contre 11 % sous OpenCode.

L’auteur a démonté le prompt morceau par morceau. Dans sa réévaluation sur les consignes de DeepSWE, ajouter le nom du modèle fait passer la proportion d’appels sans raisonnement de 41 % à 3 %. J’aurais été ravi de lire ce résultat et d’essayer le réglage chez moi.

Ce qui me gonfle, c’est que **pour un problème repéré sur un benchmark avec un modèle, Pi a décidé de modifier le prompt système de tout le monde. Même quand je fournis mon propre prompt système.**

Et le plus beau dans l’histoire, c’est que l’auteur le précise lui-même. Sur Polyglot, il y a eu trop peu d’essais pour conclure que cette phrase aide l’agent à réussir davantage de tâches. Ça n’a pas empêché Pi de l’imposer à tout le monde.

Chez moi aussi, Qwen produit des réponses plus longues. Et à la fin, c’est moi qui récupère les 181 avertissements de nullabilité. Je me fiche assez royalement de la place de Pi sur DeepSWE.

Dans Pi 1.12, **aucune option ne permet de désactiver cet ajout**. Il faut que j’écrive du code pour qu’un outil auquel je fournis du texte accepte de l’envoyer tel quel.

{{< callout variant="key" label="Heureusement que Pi est open source" >}}
Avec un harness propriétaire, mes evals auraient détecté la régression. Mais j’aurais dû en chercher la cause sans pouvoir comparer le code des deux versions. Et une fois la cause identifiée, impossible de reprendre les sources pour y appliquer mon correctif. J’aurais dû bricoler un contournement plus sale et plus difficile à maintenir au fil des mises à jour.
{{< /callout >}}

Ajouter cette phrase au prompt système de tout le monde **sans prévoir la moindre option pour l’enlever**, c’est quand même problématique.
