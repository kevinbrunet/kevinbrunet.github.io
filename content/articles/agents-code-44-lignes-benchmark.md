---
title: "Quand le code coûte une minute, l’expertise fait la différence"
proposed_titles:
  - "Quand le code coûte une minute, l’expertise fait la différence"
  - "Claude a écrit les 44 lignes en une minute. Encore fallait-il savoir lesquelles lui demander."
  - "Agents de code : une minute pour coder, 40 heures pour savoir si ça marche"
seo_title: "Agents de code : benchmark de context-mode, rtk et du masquage"
slug: "agents-code-44-lignes-benchmark"
date: 2026-12-10
description: "Réduire les compactages de pi : deux extensions publiées, puis un masquage de 44 lignes. Le benchmark montre quelle approche répond au besoin."
categories: ["Intelligence artificielle", "Architecture logicielle"]
tags: ["ai-evaluation-evals", "ai-systems-harness-engineering"]
collection: "ARCHITECTURE"
cover: "/images/articles/agents-code-44-lignes-benchmark.fr.png"
draft: false
---

Mon agent dispose d’une fenêtre de contexte limitée : il ne peut pas conserver indéfiniment ses lectures de fichiers et ses résultats de tests. Quand elle se remplit, pi s’interrompt pour résumer la conversation et libérer de la place. Ce compactage prend du temps et peut perdre une information utile. Je cherche à le déclencher moins souvent.

L’idée paraît simple : faire entrer moins de texte pour retarder le moment où la fenêtre se remplit. Deux extensions proposent d’agir sur les sorties d’outils.

Avec [context-mode](https://github.com/mksglu/context-mode), les commandes s’exécutent à part et leurs sorties complètes restent dans un index local. L’agent reçoit un résultat court et peut rechercher les détails nécessaires. La promesse : garder les gros volumes hors de sa conversation, tout en les laissant accessibles.

Avec [pi-rtk-optimizer](https://github.com/MasuRii/pi-rtk-optimizer), les commandes passent par rtk, qui filtre et condense leurs sorties. L’extension réduit aussi les retours trop longs. La promesse : retirer le bruit en conservant les informations utiles à l’agent.

Ces approches répondent à un vrai problème. Je veux savoir si elles réduisent les compactages sur mon modèle et mes tâches, sans gêner le travail de l’agent.

Je teste aussi une autre piste : garder les sorties récentes avec leurs détails et leur format d’origine, puis masquer les plus anciennes. Claude écrit l’extension en environ une minute. Elle tient en 44 lignes.

**La minute de code n’était pas le défi. Le défi, c’était de savoir quelles lignes demander à Claude, et pourquoi.**

Une extension connue donne une piste à essayer. Le benchmark dit si son mécanisme répond à mon besoin.

J’ai comparé les quatre modes sur 20 tâches DeepSWE, avec validation par les tests.

Qwen4-35B-A3B tourne en local avec Basalt sur une RTX 5090. Budget : 45 minutes par essai, au plus 4 essais par tâche, arrêt au premier succès.

Pi seul, context-mode, rtk et masquage : 3 tours chacun, soit 12 tours au total.

Moyennes par tour. Les fourchettes montrent la variation entre tours.

| Mode | Livrées sur 20 | Temps par tour | Pic médian de conversation | Compactages par tour | € par tâche livrée |
|---|---:|---:|---:|---:|---:|
| pi seul | 16,7 | 3,25 h | 79 à 96k | 6 à 14 | 0,74 € |
| pi + context-mode | 16,0 | 3,90 h | 88 à 109k | 9 à 17 | 1,06 € |
| pi + rtk | 17,3 | 3,42 h | 84 à 85k | 6 à 8 | 0,75 € |
| pi + masquage | 18,0 | 2,73 h | 56 à 66k | 1 à 4 | 0,81 € |

**Pi seul** livre entre 16 et 18 tâches selon le tour.

**Context-mode** garde les sorties complètes à part, mais ne réduit ici ni les conversations ni les compactages, avec un temps moyen plus élevé.

**Rtk** filtre environ 60 commandes par essai, mais le nombre de compactages reste proche de pi seul.

**Le masquage** est le seul mode qui réduit nettement les conversations et le recours au compactage.

**Le changement est net : 56 à 66k tokens de pic médian avec masquage, contre 79 à 96k sans lui.** Les compactages passent de **6 à 14 à seulement 1 à 4 par tour**. La part des essais dépassant 100k tokens tombe de 38 % à 10 %.

Le masquage obtient aussi le meilleur score moyen : 18,0 tâches livrées sur 20, contre 16,7 pour pi seul.

Pour comprendre ce résultat, il faut repartir de la limite que pi cherche à gérer.

Fichiers lus, commandes, résultats de tests : leurs sorties restent dans la conversation et sont renvoyées à chaque requête. Ici, le modèle dispose d’une fenêtre de 128k tokens. Une fois cette place consommée, il faut réduire l’historique pour pouvoir continuer à travailler.

Par défaut, pi demande au modèle de produire un résumé. Cela ajoute une étape de génération pendant laquelle le travail sur le code attend. Et le résumé remplace les échanges détaillés par une sélection d’informations. Avant de le produire, pi tronque même chaque sortie d’outil à 2 000 caractères.

**Le compactage permet de continuer, au prix d’une pause et d’une perte de détails.** Une ligne écartée peut pourtant expliquer l’échec du test suivant. Mon objectif est de libérer de la place avant d’en arriver là, en préservant les informations encore utiles.

Context-mode et rtk cherchent à retarder ce seuil en réduisant les sorties dès leur arrivée. **Raccourcir tout de suite, c’est choisir ce que le modèle ne verra pas**, avant de savoir quels détails serviront à la suite.

Avec rtk, le modèle reçoit une représentation condensée plutôt que la sortie habituelle de la commande. Mon hypothèse est que ce changement de format brouille les repères acquis pendant son entraînement.

L’autre piste vient de Lindenbauer et ses coauteurs. Dans [« The Complexity Trap »](https://arxiv.org/abs/2508.21433), ils comparent le résumé au masquage des anciennes sorties d’outils. Dans leurs expériences préliminaires avec SWE-agent, ces sorties représentent environ 84 % des tokens d’un tour : c’est là qu’il y a de la place à récupérer.

**L’utilité d’une sortie évolue avec le travail.** Le résultat du test que je viens de lancer sert à décider de la prochaine correction. Celui d’avant la modification du code décrit déjà un état dépassé. Le masquage repose sur ce pari : les anciennes sorties deviennent moins utiles, tandis que les récentes méritent de garder tous leurs détails.

L’extension remplace donc chaque ancienne sortie par `Old tool output omitted (N lines).`, soit « Ancienne sortie d’outil omise (N lignes) », avec le nombre de lignes retirées. Les résultats récents restent complets, dans leur format d’origine. Les messages de l’agent restent présents et la session enregistrée conserve les sorties originales. Le compactage reste actif comme filet de sécurité.

**Le principe : préserver la précision du présent et accepter de perdre du détail dans le passé.**

**Il reste à préserver le cache de préfixe.** Le serveur peut réutiliser le calcul du début de la conversation tant que ce début reste identique. Modifier un ancien message oblige à recalculer la partie qui suit.

Une fenêtre glissante qui masquerait une sortie supplémentaire à chaque tour casserait donc continuellement cette réutilisation.

J’ai choisi d’avancer par paliers de 10 tours. Entre deux paliers, le début reste stable et le cache continue de servir. Selon le moment, les sorties des 10 à 19 derniers tours restent complètes.

**Enfin, le modèle doit suivre le fonctionnement prévu.** Context-mode suppose que l’agent ira chercher les détails cachés avec ses outils de recherche. Ici, les outils `ctx_*` ne représentent qu’environ 4 % des appels. Qwen4 relance des commandes ou relit des fichiers. Les étapes supplémentaires mangent le bénéfice attendu.

Context-mode et rtk peuvent convenir à d’autres modèles ou usages. Ici, leur réduction des sorties ne suffit pas à réduire les compactages. C’est ce besoin précis qui guide mon choix.

**Le masquage a une contrepartie : environ 10 fois plus d’entrée hors cache.** À chaque palier, le préfixe change. Le serveur recalcule ce qu’il aurait autrement réutilisé.

En local, ces tokens consomment du calcul sans être facturés à l’unité. Ce surcroît ne pénalise pas le temps global mesuré.

Pour le cloud, le compte rendu applique une grille Scaleway Paris : 0,25 € par million de tokens d’entrée, 0,05 € pour l’entrée en cache et 1,50 € pour la sortie. C’est une simulation de facture à partir des consommations locales.

On additionne ces postes sur tous les essais, échecs compris, puis on divise par les tâches livrées : **0,81 € avec masquage, contre 0,74 € avec pi seul**. La différence calculée est de **0,07 € par tâche livrée**.

Une conversation plus petite ne garantit donc pas une facture plus basse. Il fallait choisir ce compromis entre détails conservés, place occupée et réutilisation du cache, puis vérifier son intérêt sur mes tâches.

Une fois ce fonctionnement défini, Claude a écrit les 44 lignes en environ une minute. La variante était prête à être testée en environ 13 minutes, vérifications comprises.

**Une minute pour écrire le code. Environ 40 heures de GPU pour comparer les quatre modes.**

**Écrire du code devient facile. Savoir quoi écrire reste difficile.** Ici, l’idée vient d’un travail de recherche partagé. J’ai pu en tirer une petite extension parce que le mécanisme était compris et le besoin délimité. Sans cet apport, demander 44 lignes à Claude ne m’aurait pas donné la bonne solution.

Je garde donc trois réflexes :

- **Mesurer sur mes tâches.** Partir d’une référence sans extension et répéter les essais pour connaître la variation naturelle.
- **Comprendre le mécanisme avant de choisir l’outil.** Savoir quelle information est dégradée, à quel moment, et comment le modèle l’exploite.
- **Garder ce qui est prouvé.** Ici, le masquage réduit les conversations et les compactages.

Vous pouvez demander à Claude de coder presque n’importe quelle optimisation. **L’expertise, c’est de savoir laquelle lui demander.**

Sources : [compte rendu des quatre modes pi sur DeepSWE](https://github.com/kevinbrunet/BYOAI/blob/main/06-etat-de-lart/harness-qwen-local/pi-modes-deepswe.md), [code de l’extension de masquage](https://github.com/kevinbrunet/BYOAI/blob/main/06-etat-de-lart/harness-qwen-local/code/pi-obs-mask/obs-mask.js), [Lindenbauer et al., « The Complexity Trap », arXiv 2508.21433](https://arxiv.org/abs/2508.21433).
