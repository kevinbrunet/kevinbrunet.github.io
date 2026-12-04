---
title: "La variance, l’ennemi invisible"
slug: "02-la-variance-l-ennemi-invisible"
date: 2026-12-04
description: "Une hausse de score ne suffit pas à prouver un gain. Intervalles de confiance, comparaison appariée et lecture des traces."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-evaluation-evals"]
series: ["qwen-dsh-benchmark"]
series_order: 2
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/02.fr.png"
draft: false
---

13 tâches sur 20 réussies dès le premier essai. Les 2 campagnes de référence sans mon nouveau plugin en réussissaient 8 et 7.

J’avais ajouté une reprise après coupure à mon agent de code. Le résultat semblait confirmer que j’avais trouvé une amélioration importante. C’était même le meilleur total au premier essai de toutes les campagnes comparées.

J’aurais pu m’arrêter là et annoncer une superbe découverte : quelques lignes dans le harness, et beaucoup plus de tâches réussies du premier coup.

C’était oublier le piège du caractère probabiliste du modèle. Même sans rien changer, une nouvelle campagne peut produire une meilleure série. Quand cette série arrive juste après une modification, nous avons spontanément envie de lui en attribuer le mérite.

Il restait à comprendre quelle part de ce résultat venait réellement de ma modification.

## Une explication qui semblait tenir

Le plugin répondait à un problème concret. Quand une réponse devenait trop longue, dsh pouvait arrêter toute la tentative. Le modèle avait encore du temps pour travailler, mais le harness ne lui donnait plus l’occasion de continuer.

La reprise devait récupérer ces essais perdus. Mais le résultat le plus frappant était la réussite immédiate : **13 tâches sur 20 passaient dès le premier essai, contre 8 et 7 dans les 2 références. Presque 2 fois plus qu’avec la seconde référence.**

Ces tâches étaient résolues en une tentative, sans avoir à repartir de zéro une deuxième, troisième ou quatrième fois. Ma modification semblait donc rendre l’agent beaucoup plus fiable dès le premier départ. Avec les essais supplémentaires, le total montait à 15 tâches validées, contre 12 dans chacune des références. Tout paraissait confirmer la découverte.

## 20 tâches, ce n’est pas encore une mesure précise

13 réussites sur 20, cela donne 65 %. Mais une seule tâche représente déjà 5 points de score. Quelques trajectoires favorables suffisent à déplacer fortement le résultat.

La première question est : **avec seulement 20 tâches, à quel point mon taux de réussite est-il mesuré précisément ?** L’intervalle de confiance de Wilson sert à chiffrer cette incertitude. Il évite de traiter les 65 % observés comme une performance connue avec précision.

Voici sa formule à 95 %, avec `k` réussites, `n` observations, `p = k / n` et `z = 1,96` :

```text
centre = (p + z² / (2n)) / (1 + z² / n)
marge  = z × √(p(1 − p) / n + z² / (4n²)) / (1 + z² / n)
intervalle = [centre − marge ; centre + marge]
```

Appliquée aux réussites au premier essai, elle donne :

| Campagne | Résultat observé | Intervalle à 95 %, arrondi |
|---|---:|---:|
| Avec reprise | 13/20, soit 65 % | 43 à 82 % |
| Première référence | 8/20, soit 40 % | 22 à 61 % |
| Deuxième référence | 7/20, soit 35 % | 18 à 57 % |

Le résultat est très large : derrière les 65 % affichés, l’intervalle va d’environ 43 à 82 %. 20 observations donnent encore peu de précision. Ce calcul binomial reste un repère pour cet échantillon de tâches de difficultés différentes.

La deuxième question est : **l’avance de la nouvelle configuration est-elle assez nette pour être difficile à expliquer par le hasard ?** C’est ce que l’on cherche à évaluer avec le test de McNemar. Comme les campagnes portent sur les mêmes tâches, il compare leurs résultats tâche par tâche. Les réussites communes et les échecs communs ne les départagent pas. Ce sont les tâches dont le résultat change qui renseignent sur l’avantage éventuel.

Face à la première référence, 7 tâches réussissent au premier essai uniquement avec la modification, et 2 uniquement sans elle. Le gain net de 5 réussites repose donc sur **9 tâches qui changent de résultat : 7 dans un sens, 2 dans l’autre**.

Supposons que la modification n’apporte aucun avantage et que chaque changement ait autant de chances de favoriser une configuration que l’autre. Sur 9 changements, une répartition aussi déséquilibrée que 7 contre 2, ou davantage, dans un sens ou dans l’autre, se produirait encore environ **18 % du temps**. C’est le sens du résultat `p ≈ 0,18` du test exact de McNemar.

Un résultat qui surviendrait aussi souvent sans avantage réel reste trop facile à obtenir par fluctuation pour conclure. Avec le seuil conventionnel de 5 %, on demanderait un déséquilibre suffisamment marqué pour survenir moins de 5 % du temps dans cette situation. **7 contre 2 est encourageant, mais sur 9 changements seulement, cela ne suffit pas à distinguer un gain du harness d’une bonne série du modèle.**

**Le score donne envie d’y croire. La quantité de données ne permet pas encore de conclure avec la même assurance.**

## Quand le calcul manque, regarder ce qui s’est passé

Pour réduire cette incertitude, il faudrait répéter les campagnes, y compris sans aucune modification, et accumuler davantage d’essais indépendants. L’intervalle se resserre approximativement comme l’inverse de la racine du nombre d’observations : diviser sa largeur par 2 demande environ 4 fois plus de données.

Mais 20 tâches, 4 essais possibles par tâche et 1 heure par essai représentent déjà jusqu’à 80 heures pour un seul harness. L’arrêt au premier succès réduit ce coût, sans rendre les répétitions gratuites. Je n’avais pas la puissance de calcul pour multiplier suffisamment les campagnes.

J’ai donc complété les scores par une analyse des logs de sortie. L’objectif était de comprendre où ma modification était intervenue et ce qu’elle avait permis de poursuivre.

## Ce que les traces ont montré

Pendant la campagne, après 14 tâches, j’ai demandé de séparer « vraiment corrigé » et « simple chance ».

Il fallait reprendre les essais un par un. Une réponse avait-elle été coupée ? Le plugin avait-il relancé le travail ? La continuation avait-elle permis de produire un patch accepté ?

Cette lecture a changé l’explication du score :

| Parmi les tâches dont le résultat s’améliore | Ce que les logs révèlent | Rôle de la reprise |
|---|---|---|
| **3 tâches** | Reprise déclenchée dans les **3 essais gagnants** | Le mécanisme a permis de poursuivre le travail jusqu’à un patch validé. |
| **5 tâches** | **0 coupure dans les 5 essais décisifs** | **La reprise n’a pas servi dans ces essais.** |

Le piège apparaît sur **5 tâches dont le résultat s’améliore sans que la reprise ait servi**. L’une avait même échoué 4 fois dans la référence avant de passer immédiatement dans la nouvelle campagne. Le score progressait, mais le mécanisme ajouté n’était jamais intervenu dans ces 5 essais décisifs.

À l’inverse, les logs montraient bien 3 réussites après une reprise : 2 tâches jusque-là non livrées et une livrée plus tôt. Le mécanisme était utile sur ces essais, mais cela n’expliquait pas toute la hausse du score.

**Le résultat spectaculaire donnait à la modification le crédit de réussites auxquelles elle n’avait pas participé.**

## Une modification peut recevoir le crédit d’une bonne série

Le modèle peut explorer le dépôt autrement, choisir une autre implémentation ou penser à un cas limite qu’il avait manqué auparavant. Des tentatives successives peuvent donc donner des résultats différents avec la même configuration. C’est cette variabilité que l’on appelle ici la variance.

Lorsqu’une bonne série suit une modification, nous avons une explication toute trouvée. Nous connaissons le changement, nous espérons qu’il fonctionne et nous voyons le score monter.

Dans cette expérience, le passage de 7 ou 8 réussites immédiates à 13 était réel. Cela ne permettait pas d’attribuer tous les progrès à la reprise.

Le mécanisme aidait sur des cas identifiables. La bonne série lui donnait une apparence d’efficacité plus large.

## Continuer à mesurer quand le résultat nous plaît

Une série favorable peut nous faire conserver une modification sans bénéfice réel. Une série défavorable peut nous faire supprimer une amélioration utile. La difficulté est de reconnaître cette fluctuation lorsqu’elle confirme ce que nous espérions.

Il faut laisser la comparaison aller au bout, reprendre les mêmes tâches avec les mêmes budgets et regarder les trajectoires derrière les résultats. Rejouer une configuration inchangée permet aussi d’estimer sa fluctuation naturelle avant de juger les écarts produits par une modification.

L’expérience suivante sur la durée en donne un autre exemple : **2 tours avec MTP, sur les mêmes 16 tâches et avec le même dispositif, livrent 13 tâches puis 8**. Si j’avais arrêté la mesure après le premier, j’aurais pu attribuer ce bon résultat à l’accélération du serveur. Le second tour montre combien cette explication aurait été fragile.

Accumuler des essais réduit l’incertitude. Examiner les traces apporte autre chose : vérifier si l’explication proposée correspond à ce qui s’est réellement passé.

Les logs ne remplacent pas les répétitions ni les intervalles de confiance. Une reprise suivie d’un succès ne prouve pas, à elle seule, que l’essai aurait échoué sans elle. En revanche, les traces permettent de repérer les essais sauvés d’un arrêt et ceux où le mécanisme n’a même pas servi. Elles empêchent d’attribuer toute une bonne série à une explication trop séduisante.

{{< pullquote >}}
Une bonne série peut suffire à nous faire croire à une découverte. C’est justement quand le score nous donne raison qu’il faut vérifier ce qui l’a fait monter.
{{< /pullquote >}}

## Sources

- [intervalle de Wilson, NIST](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm)
- [test exact de McNemar, statsmodels](https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html)
- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Journal du benchmark : extraits documentaires](/data/qwen-dsh-benchmark/journal-extraits.txt)
- [Résultats par tâche : native128-qwen](/data/qwen-dsh-benchmark/native128-qwen.json)
- [Résultats par tâche : native128or-qwen](/data/qwen-dsh-benchmark/native128or-qwen.json)
- [Résultats par tâche : native128qcp-qwen](/data/qwen-dsh-benchmark/native128qcp-qwen.json)
- [Mesure des durées : protocole, horloge équivalente et résultats des trois tours](/data/qwen-dsh-benchmark/duree-des-essais.txt)
