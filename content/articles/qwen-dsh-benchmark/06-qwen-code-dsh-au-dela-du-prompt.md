---
title: "Copier le prompt ne copie pas le harness"
slug: "06-qwen-code-dsh-au-dela-du-prompt"
date: 2026-12-04
description: "Même prompt, conditions de travail différentes : séparer les consignes du fonctionnement du harness."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-systems-harness-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 6
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/06.fr.png"
draft: false
---

**12 tâches livrées avec le prompt habituel de dsh. 12 avec celui adapté de Qwen Code.**

Je voulais tester une explication simple aux différences entre les 2 harnesses : les consignes données au modèle pouvaient-elles suffire à les expliquer ?

Pour la tester, j’ai repris le prompt système de Qwen Code et l’ai adapté aux outils de dsh. Les instructions propres au produit ont été retirées, les noms d’outils remplacés, tandis que le reste du dispositif de dsh était conservé.

Le changement de consignes n’a pas amélioré le total. Le comportement du harness, lui, restait différent.

## Changer les consignes en gardant le même harness

Le test utilise Qwen Code 0.25.0 comme source du prompt. Les 2 campagnes dsh tournent à contexte 128k, cache KV q8, sur les mêmes 20 tâches, avec jusqu’à 4 essais indépendants de 1 heure.

| Configuration | Validées sur 20 | Au premier essai |
|---|---:|---:|
| dsh, persona habituelle | 12 | 8 |
| dsh, persona adaptée de Qwen Code | 12 | 7 |
| Qwen Code, cache q8 | 13 | 9 |

La persona désigne ici les consignes générales données au modèle : comment explorer le dépôt, modifier le code, vérifier le résultat et conduire son travail.

Le résultat ne signifie pas que les 2 campagnes ont suivi les mêmes chemins. Certaines tâches réussissent mieux ou plus tôt avec les nouvelles consignes, tandis que d’autres régressent. Ces déplacements ne produisent pas de gain global.

Surtout, **28 tentatives s’arrêtent sur une réponse trop longue dans chacune des 2 campagnes dsh**, sur 52 tentatives avec le prompt habituel et 55 avec le prompt adapté.

La copie de la persona n’a donc pas suffi à améliorer le résultat global, ni à supprimer ce défaut d’exécution.

Les outils et la gestion de la session restent ceux de dsh. C’est précisément l’intérêt de cette expérience : examiner ce que changent les consignes en conservant le mécanisme qui les exécute.

## Le prompt ne décide pas de tout ce qui arrive au modèle

Le modèle reçoit des instructions, mais il travaille aussi dans un dispositif qui détermine ce qu’il voit et quand il peut continuer.

| Les consignes peuvent demander… | Le harness doit aussi… |
|---|---|
| De garder les décisions importantes en mémoire | Choisir ce qui reste dans le contexte après compactage. |
| D’utiliser les bons outils | Exposer ces outils et leur renvoyer des résultats exploitables. |
| De poursuivre jusqu’à terminer | Autoriser une nouvelle étape après une réponse coupée. |

Le [comparatif du compactage](/articles/03-64k-128k-ce-qui-reste-en-tete/) l’illustre : dsh commence par tronquer de longues sorties d’outils et préserve les échanges récents lors du résumé, tandis que Qwen Code produit un état structuré de la session. Copier ses consignes ne copie pas cette gestion de l’historique.

Au moment de décider de la suite, le modèle ne dispose donc pas forcément des mêmes informations, même si les instructions générales se ressemblent.

## Le produit décide aussi quand le travail s’arrête

Sur une réponse atteignant la limite de sortie, Qwen Code sait demander une continuation. Dans la configuration dsh native du banc, cette fin de génération pouvait terminer le tour, puis toute la tentative en mode non interactif.

Une consigne « continue jusqu’à terminer » ne peut pas suffire si le programme s’arrête avant de redonner la main au modèle. Ce choix appartient au harness.

J’ai donc modifié ce mécanisme séparément, avec un plugin de reprise. C’est la campagne dont nous avons étudié la variance : 15 tâches livrées, dont 13 au premier essai, mais seulement une partie des progrès reliée à l’intervention du plugin. L’article suivant revient sur ce qui se passe concrètement lors de cette coupure et sur la manière de reprendre.

## Où chercher le gain

Dans ce benchmark, copier les consignes de Qwen Code a moins apporté que je ne pouvais l’espérer. Le Code Mode a montré qu’un prompt pouvait changer une habitude. Cette expérience montre que cela ne suffit pas à reproduire le fonctionnement d’un autre harness.

Pour améliorer le système, il faut aussi regarder ce qui se passe entre les réponses : quelles informations sont retirées, quels résultats sont transmis et quelles interruptions mettent fin au travail.

{{< pullquote >}}
Le prompt explique au modèle comment travailler. Le harness détermine les conditions dans lesquelles il peut réellement le faire.
{{< /pullquote >}}

## Sources

- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Journal du benchmark : extraits documentaires](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Résultats par tâche : native128qcp-qwen](/data/qwen-dsh-benchmark/native128qcp-qwen.json)
