---
title: "64k ou 128k : le temps passé à se souvenir"
slug: "03-64k-128k-ce-qui-reste-en-tete"
date: 2026-12-04
description: "Ce que le passage de 64k à 128k change dans le compactage, la mémoire du travail et le coût des passations."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-systems-harness-engineering"]
series: ["qwen-dsh-benchmark"]
series_order: 3
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/03.fr.png"
draft: false
---

**7 à 11 compressions en 1 heure. Aucune tâche livrée sur les 2 entamées avec Qwen Code à 64k.**

Le modèle travaillait pourtant. Il lisait, raisonnait, produisait de longs résumés. Mais une partie de son activité servait à faire tenir son propre travail dans la conversation.

En passant à 128k, les 3 premières tâches sont livrées dès le premier essai, avec 2 compressions chacune. Le modèle est le même. Ce qui change, c’est la place disponible pour garder le problème en tête.

## Pourquoi 64k se remplit si vite

La fenêtre de contexte contient tout ce que le modèle reçoit pour produire sa prochaine réponse : la demande, les instructions, les outils disponibles, les fichiers lus et l’historique du travail. Le harness doit aussi garder une marge pour la suite.

Dans la configuration de Qwen Code testée, les réserves ramènent la limite d’entrée à environ 42,5k tokens. Les instructions système et les outils en occupent déjà environ 16k. La compression démarre vers 33 à 37k : on est loin de disposer de 64k pour explorer le dépôt.

Quand cette limite approche, le harness fait résumer l’historique et remplace une partie des échanges par ce résumé. C’est le compactage. Le modèle récupère de la place, mais il a passé du temps à produire cette nouvelle représentation du travail.

Et le répit est court. À 64k, les compressions observées ramènent le contexte vers 22 à 28k. Quelques lectures et quelques réponses plus tard, il faut recommencer.

**Lire → compacter → reprendre → remplir à nouveau le contexte → compacter encore.**

Dans un essai limité à 1 heure, cette boucle peut absorber le temps qui devait servir à implémenter et tester.

## À 128k, le modèle peut continuer plus longtemps

J’ai arrêté le réglage à 64k après 7 essais sur 2 tâches, puis relancé Qwen Code à 128k.

| Observation dans Qwen Code | À 64k | À 128k |
|---|---|---|
| Fréquence du compactage | **7 à 11 fois par heure** | **2 fois par essai sur les 3 premières tâches** |
| Résultat au début de la campagne | **0 tâche livrée sur les 2 entamées** | **3 tâches livrées sur 3, dès le premier essai** |

Les 2 observations ne couvrent pas le même nombre de tâches. Elles montrent surtout ce qui a changé dans le déroulement du travail.

Sur le premier essai à 128k, le journal relève une seule compression après 33 minutes, déclenchée vers 98,6k tokens. Parmi 8 appels produisant de longues réponses, 7 portent désormais sur le raisonnement et l’écriture de code plutôt que sur des résumés.

Le modèle dispose enfin de séquences de travail plus longues avant de devoir réorganiser sa mémoire.

J’ai ensuite repris dsh natif à 128k pour examiner le contexte dans le même harness. Sur les 20 tâches, les réussites au premier essai passent de **4 à 8**, et les livraisons dans le budget complet de **10 à 12**. Après l’épisode sur la variance, je garde la même prudence : ce score seul n’établit pas l’ampleur du gain. Les traces montrent en revanche pourquoi le manque de contexte peut coûter si cher.

## dsh et Qwen Code ne libèrent pas la place de la même façon

Le nombre de tokens ne raconte donc qu’une partie de l’histoire. Le harness choisit aussi quand intervenir et ce qu’il retire de la conversation.

| Dans les versions testées | dsh | Qwen Code |
|---|---|---|
| Première façon de libérer de la place | Tronquer les sorties d’outils trop longues, en conservant leur début et leur fin, **sans appel au modèle** | Faire produire par le modèle un **résumé structuré de la session** : objectif, fichiers, décisions, reste à faire |
| Traitement de l’historique | Si la troncature ne suffit pas, résumer l’ancien historique en gardant **les 16 % les plus récents intacts** | Remplacer l’ancien historique par cet état synthétique |
| Si le contexte dépasse encore la limite | Mécanisme de résumé et nouvelle tentative après l’erreur | Un essai à 64k s’est arrêté, car le contexte restait trop grand après compression |

Dans dsh, supprimer le milieu d’une longue sortie d’outil peut suffire à éviter un résumé. Cela économise un appel au modèle, mais retire aussi de l’information. Dans Qwen Code, la synthèse cherche à conserver un état cohérent du travail, au prix d’une génération supplémentaire et d’une sélection de ce qui mérite d’être retenu.

Le journal complet conservé par dsh permet de retrouver des informations, mais celles qui ont quitté le contexte ne sont plus directement sous les yeux du modèle : il faut aller les rechercher.

**À fenêtre égale, 2 harnesses peuvent donc donner au même modèle des souvenirs différents du même travail.**

## Résumer, c’est choisir ce que le modèle pourra encore utiliser

Un résumé peut conserver l’objectif général et perdre le détail qui permet d’avancer : l’erreur exacte, un fichier déjà modifié, une piste éliminée ou la raison d’une décision.

Le même problème apparaît lorsqu’on passe le relais à un autre worker. Dans les essais de task-loop, certains résumés de secours décrivent encore une phase d’exploration alors que le code est déjà écrit ou commité. Le suivant doit redécouvrir le travail réalisé. Le dépôt a conservé le code, mais le compte rendu ne lui permet pas de savoir immédiatement où il en est.

**Compacter une conversation et transmettre un compte rendu posent la même question : quelle information sera encore disponible pour la prochaine action ?**

L’étude de Brian Sam-Bodden, [*What Context Does a Coding Agent Actually Need to Act?*](https://arxiv.org/abs/2607.09691), éclaire ce risque. L’emplacement du code à modifier est fourni, puis sa représentation varie. Les résumés permettent de répondre correctement à **4 questions comportementales sur 45**, contre **27 avec le code source**. Une explication lisible du code peut donc perdre des détails nécessaires pour agir dessus.

Factory examine directement la continuité après compression. Dans son [évaluation de 3 méthodes](https://factory.com/news/evaluating-compression), les chercheurs demandent ce que l’agent sait encore après compactage : l’erreur exacte, les fichiers modifiés, la prochaine action et les décisions prises. Le suivi des fichiers et des artefacts reste la dimension la plus faible des 3 méthodes, avec des notes de **2,19 à 2,45 sur 5** attribuées par un juge LLM.

Un résumé peut donc conserver le récit général tout en perdant les informations nécessaires pour continuer. Dans [*The Complexity Trap*](https://arxiv.org/abs/2508.21433), masquer d’anciennes observations d’outils réduit les coûts tout en égalant, voire en dépassant légèrement, les taux de résolution des résumés LLM dans les configurations étudiées.

Ces résultats plaident pour la stratégie de dsh : retirer d’abord une partie des longues sorties d’outils, puis préserver les échanges récents intacts lorsqu’un résumé devient nécessaire. Le modèle garde davantage de détails sous leur forme d’origine et évite certaines générations de résumés. Ces études confortent cette approche, sans comparer directement les 2 harnesses.

## Plus de contexte, moins de travail à reconstruire

L’idéal serait de pouvoir garder toute l’information utile en tête, sans limite de place. Le problème est qu’au moment de compacter, on ne sait pas toujours quel détail sera décisif pour la suite.

Passer à 128k donne davantage de marge avant de devoir faire ce choix. Le code lu, les erreurs rencontrées et les décisions prises peuvent rester disponibles plus longtemps sous leur forme d’origine. C’est autant de résumés à éviter et d’informations à ne pas redécouvrir.

**L’intérêt du contexte supplémentaire est de pouvoir avancer plus longtemps avec ce que l’on a déjà compris.**

## Organiser le travail prend aussi de la place

C’est finalement l’enseignement de ce premier benchmark : **sur ces 20 tâches, les organisations testées n’ont pas démontré de gain par rapport à un agent disposant d’un contexte suffisant et capable de poursuivre après une coupure.** Garder le problème en tête restait la référence à battre.

Une méthode ajoute ses instructions, ses étapes, ses plans et ses comptes rendus. Tout cela doit tenir avec le code et les observations nécessaires à la résolution.

Les 2 essais de Mstar en mode actif illustrent ce coût. Le modèle charge de nombreuses procédures et références, puis les recharge après compactage. Les 10 à 11 compactages prennent environ **30 à 35 minutes sur l’heure disponible**. Les 2 essais se terminent sans implémentation métier.

Déléguer ajoute encore des opérations : découper le problème, expliquer la tâche, transmettre les décisions, puis comprendre et vérifier le travail rendu. Le worker suivant doit reconstruire une partie de ce que le précédent savait déjà. Chaque passation prend du temps et peut perdre de l’information.

Quand le problème tient dans un seul contexte, cette organisation peut donc coûter davantage qu’elle ne rapporte. Dans ce benchmark, agrandir le contexte a changé les conditions de travail avant que nos méthodes de coordination n’apportent un avantage établi.

{{< pullquote >}}
Déléguer, c’est déjà complexifier. Il faut que le bénéfice du découpage rembourse le coût de ne plus avoir tout en tête.
{{< /pullquote >}}

## Sources

- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Journal du benchmark : extraits documentaires](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Résultats par tâche : all-qwen-indep](/data/qwen-dsh-benchmark/all-qwen-indep.json)
- [Résultats par tâche : native128-qwen](/data/qwen-dsh-benchmark/native128-qwen.json)
