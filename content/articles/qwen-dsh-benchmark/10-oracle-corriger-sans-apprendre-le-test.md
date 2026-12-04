---
title: "Pourquoi je ne renvoie pas les tests de l’oracle au harness"
slug: "10-oracle-corriger-sans-apprendre-le-test"
date: 2026-12-04
description: "Corriger avec les tests de travail, sélectionner avec un oracle et réserver des cas pour évaluer la généralisation."
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-evaluation-evals", "ai-reliability"]
series: ["qwen-dsh-benchmark"]
series_order: 10
collection: "ARCHITECTURE"
cover: "/images/articles/qwen-dsh-benchmark/10.fr.png"
draft: false
---

Je lance plusieurs essais et je retiens le premier dont le patch passe les tests de l’oracle. Il serait tentant de se dire : après tout, puisque je connais les raisons de l’échec, pourquoi ne pas les donner à l’essai suivant ? Il pourrait éviter les mêmes erreurs et réussir plus vite.

L’agent utilise déjà les tests unitaires, les tests d’intégration, la compilation et l’analyse statique pour se corriger. Pourquoi s’arrêter là ?

**Parce qu’on peut devenir meilleur pour passer les contrôles sans devenir meilleur pour l’usage.** Ce risque existe quand on renvoie les erreurs, mais aussi quand on sélectionne les propositions qui obtiennent le meilleur score. Les 2 méthodes n’agissent cependant pas de la même façon.

## Les tests restent déterministes. Les programmes proposés changent.

Un test déterministe donne le même verdict pour le même code, la même entrée et le même environnement. L’arrivée d’un agent ne change pas cela.

Ce qui varie, c’est le code qu’il propose. À partir de la même demande, 2 exécutions peuvent explorer des fichiers différents, choisir d’autres implémentations et oublier d’autres cas limites.

On peut donc agir à 2 endroits : **aider une exécution à corriger sa proposition**, ou **lancer plusieurs exécutions et sélectionner un résultat acceptable**.

## Dans la boucle, le retour aide à corriger… et indique ce qui est récompensé

Prenons un lecteur CSV auquel on ajoute la prise en charge des champs entre guillemets. Un test révèle qu’une virgule à l’intérieur d’un champ est interprétée comme un séparateur.

Renvoyer cette erreur est utile. L’agent peut comprendre la règle et revoir l’analyse des champs. Mais il peut aussi ajouter une correction qui traite cet exemple sans gérer les guillemets échappés ou les champs contenant un saut de ligne.

Le test devient vert dans les 2 cas. Il faut d’autres cas pour distinguer la règle correctement implémentée d’une succession de corrections particulières.

Plus on répète les corrections contre les mêmes contrôles, plus on peut se spécialiser sur ce qu’ils vérifient. **Le score progresse. Le comportement sur les usages qu’ils oublient peut rester mauvais, voire se dégrader.** C’est le surajustement, ou *overfitting*, aux contrôles.

La **loi de Goodhart** décrit ce piège : une mesure utilisée comme cible peut perdre sa valeur pour évaluer ce que l’on cherchait vraiment. J’en parle dans [« Le voyant est vert. La mission reste inachevée. »](/articles/goodhart-dans-la-boucle/).

Cette adaptation peut se produire dans la conversation, sans modifier les poids du modèle. [Pan et ses coauteurs](https://arxiv.org/abs/2402.06627) l’étudient dans des boucles de retour : par exemple, des publications optimisées pour l’engagement deviennent plus toxiques. Les retours permettent d’améliorer l’indicateur, tout en produisant des effets qu’il ne mesure pas.

Dans la campagne partielle de mon benchmark, transmettre les diagnostics entre essais donne **12 tâches livrées sur les 16 communes**, contre **8 sans ces diagnostics**. Le score avec diagnostics est meilleur. Reste à vérifier le résultat sur d’autres usages.

## Ce que mesure un bit d’information

Pour comprendre la force de ces retours, partons d’une pièce équilibrée. Pile et face sont aussi probables. Apprendre le résultat d’un lancer apporte **1 bit d’information** : on tranche entre 2 possibilités.

2 lancers indépendants donnent 4 suites possibles : pile-pile, pile-face, face-pile et face-face. Connaître la suite apporte **2 bits**. 3 lancers donnent 8 suites : **3 bits**. 10 lancers donnent 1 024 suites : **10 bits**.

Le **nat** mesure l’information avec une autre base de logarithme. C’est une conversion d’unité : **1 bit vaut environ 0,69 nat. 1 nat vaut environ 1,44 bit**.

La divergence de Kullback–Leibler, ou **KL**, mesure combien on change une distribution de probabilités. Imaginons que je lance la pièce, mais que je ne conserve que les piles : les résultats retenus s’écartent des lancers initiaux de **1 bit**, soit **0,69 nat**. Je n’ai pas changé la pièce. J’ai changé ce que je garde.

Le lien avec notre sujet est là : les retours changent les propositions que l’agent envisage ensuite. La sélection change celles que l’on retient.

## La boucle accumule de l’information

Imaginons maintenant **1 024 stratégies de résolution aussi probables au départ**. Un retour permet d’en éliminer la moitié. Un deuxième apporte une information nouvelle qui élimine encore la moitié.

| Retours dans cet exemple | Stratégies restantes | Information apportée | Déplacement en nats |
|---|---:|---:|---:|
| **1 retour** | **512** | **1 bit** | **0,69** |
| **5 retours** | **32** | **5 bits** | **3,47** |
| **10 retours** | **1** | **10 bits** | **6,93** |

Ici, chaque retour divise les possibilités par 2. Dans une session réelle, l’information apportée dépend du diagnostic : répéter la même erreur apprend moins que révéler un nouveau cas limite.

Revenons au lecteur CSV. Une erreur sur la virgule, une autre sur les guillemets et une troisième sur les sauts de ligne peuvent orienter les corrections successives. L’agent construit ses nouvelles propositions avec ces indices.

**C’est ce qui rend le retour puissant. C’est aussi ce qui permet de s’adapter fortement aux limites du contrôle.** Si les diagnostics révèlent seulement quelques exemples, l’agent peut devenir très efficace sur ces exemples sans avoir construit un lecteur CSV correct.

## La sélection change le résultat livré, sans guider l’essai suivant

L’autre possibilité est de laisser plusieurs exécutions résoudre la demande indépendamment. L’oracle exécute ses tests et sélectionne une proposition acceptable, sans transmettre les erreurs aux suivantes.

Pour le CSV, certaines exécutions auront produit un analyseur incomplet, d’autres une implémentation plus générale. L’oracle permet de retenir une proposition qui passe ses contrôles. Les générations restent variables. La sélection évite de livrer une proposition au hasard.

La sélection exerce néanmoins une pression : plus on cherche, plus on peut retenir une proposition qui satisfait très bien les critères sans satisfaire tous les usages.

Pour le **meilleur de N échantillons indépendants**, classés par une note sans ex æquo, [Gao, Schulman et Hilton](https://arxiv.org/abs/2210.10760) utilisent le calcul suivant :

```text
KL = ln(N) − (N − 1) / N
```

| Propositions parmi lesquelles on choisit | KL en nats | Équivalent en bits |
|---|---:|---:|
| **5** | **0,81** | **1,17** |
| **100** | **3,62** | **5,22** |
| **Environ 2 800** | **Environ 6,93** | **Environ 10** |

Le déplacement croît lentement : doubler N ajoute moins de 0,69 nat. Dans leur expérience, la qualité réelle monte d’abord, puis redescend si l’on pousse trop la sélection sur le score approché.

Ce calcul porte sur un classement du meilleur de N. Notre oracle accepte ou refuse, avec arrêt au premier succès.

Les nats quantifient le déplacement. Pour savoir si celui-ci aide ou nuit, il faut regarder ce que le contrôle vérifie. Si tous les patchs oublient les guillemets échappés et que l’oracle ne les teste pas, il peut laisser passer ce défaut dès le premier essai, sans forte sélection.

## Pourquoi ne pas tout faire par sélection ?

Parce qu’il faudrait parfois énormément d’essais.

Dans notre exemple de boucle, 10 retours informatifs apportaient 10 bits. Pour atteindre le même déplacement avec le meilleur de N, il faut environ **2 800 propositions**.

Supposons maintenant qu’un agent privé de retours n’ait que **1 % de chances** de produire un patch correct par exécution. Avec des essais indépendants et un oracle parfait, 4 essais donnent seulement **3,9 % de chances** d’en trouver un. Il en faut environ **300 pour atteindre 95 %**.

**La sélection peut trouver une bonne proposition. Les retours peuvent aider chaque tentative à en produire une.** Renoncer à toute correction rend la sélection très coûteuse lorsque les bonnes propositions sont rares.

## Le hasard peut aussi fournir un faux champion

Reprenons le CSV. Imaginons que l’on garde **le lecteur le plus rapide parmi ceux qui passent les tests**. Le jeu de tests contient uniquement des champs sur une seule ligne.

La plupart des propositions gèrent aussi les champs sur plusieurs lignes. Mais **1 % des propositions** prennent un raccourci : elles découpent d’abord le fichier ligne par ligne. Elles passent les tests et sont plus rapides, mais cassent les fichiers réels contenant un saut de ligne dans un champ.

Puisque le sélecteur récompense leur vitesse, il suffit qu’une de ces propositions apparaisse pour qu’elle gagne :

| Propositions générées | Chance de rencontrer le raccourci défectueux et de le sélectionner |
|---|---:|
| **5** | **4,9 %** |
| **100** | **63,4 %** |
| **300** | **95,1 %** |

Le générateur n’a reçu aucun retour. Les tests donnent toujours les mêmes verdicts. Pourtant, **plus on cherche le meilleur score, plus on finit par sélectionner le défaut que le score récompense**. On a presque assuré la victoire d’une mauvaise solution en multipliant les candidats.

C’est la même formule que pour trouver une bonne proposition rare. Le hasard fournit les 2. Le sélecteur décide laquelle devient le résultat livré. Si un angle mort avantage un raccourci, une recherche plus large peut surtout rendre sa découverte plus probable.

Ce classement explique le danger de la sursélection. Dans notre benchmark, on s’arrête au premier patch accepté : on ne poursuit pas la recherche pour battre le score des propositions déjà acceptées. L’oracle doit néanmoins vérifier les usages importants, dont les champs sur plusieurs lignes dans cet exemple.

## Calculer le partage entre corrections et nouveaux essais

Les nats expliquent comment on déplace les propositions. Pour répartir le calcul, il faut une autre mesure : **la probabilité qu’une tentative réussisse après un temps donné de travail et de corrections**.

Notons `p(t)` cette probabilité et `N` le nombre de tentatives. Par exemple, avec **240 minutes au total pour résoudre une tâche**, on peut consacrer **60 minutes à chacun de 4 essais**, ou **30 minutes à chacun de 8 essais**. Avec des tentatives indépendantes et un oracle qui identifie correctement les réussites :

```text
Probabilité d’au moins une réussite = 1 − (1 − p(t))^N
```

Allonger une tentative lui laisse davantage de temps pour corriger, mais réduit le nombre de nouveaux départs. Le bon partage dépend du gain obtenu grâce à ce temps supplémentaire. Pour le trouver, il faut mesurer la progression sur chaque tâche, puis additionner les chances de livraison attendues avec le budget choisi.

## Nous avons mesuré la progression pendant les essais

J’ai lancé cette expérience avec dsh à 128k et la reprise après coupure. Le dépôt est sauvegardé pendant chaque tentative, puis les sauvegardes passent devant l’oracle sans que ses diagnostics reviennent à l’agent. Chaque tour rejoue les tâches indépendamment, même si un tour précédent a réussi. Le premier tour utilise le temps réel sans MTP. Les deux suivants utilisent MTP et une horloge équivalente : le temps de génération est ramené à celui estimé sans MTP, le traitement des entrées est ajusté et le temps des outils est conservé. Les durées ci-dessous suivent cette convention, pour comparer le même budget de travail.

La campagne est terminée : **3 tours, soit 48 tentatives sur 16 tâches**. Les 4 tâches sur lesquelles cette configuration n’avait jamais réussi ont été écartées.

| Temps écoulé dans chaque tentative | Sauvegardes validées sur 48 tentatives |
|---|---:|
| **10 minutes** | **0** |
| **20 minutes** | **6** |
| **30 minutes** | **18** |
| **45 minutes** | **26** |
| **60 minutes** | **28** |

Pour vérifier si attendre davantage aide, **32 essais disposent d’un plafond de 120 minutes par essai**. Les **21 qui réussissent sont déjà corrects à 60 minutes**. La prolongation n’apporte aucune réussite supplémentaire. Aucun patch correct ne redevient incorrect aux échéances suivantes.

**Ici, le problème observé après 1 heure est un plateau. À 10 minutes, au contraire, on coupe avant qu’un seul essai ait produit un patch validé.**

## Comment répartir 240 minutes pour résoudre une tâche ?

Je fixe maintenant **le même budget total : 240 minutes par tâche**. Ce que je fais varier, c’est **la limite de chaque essai**. Un essai plus court laisse davantage de temps pour repartir.

L’analyse estime les livraisons attendues sur les 16 tâches à partir des réussites mesurées et de l’historique de la configuration. Elle compte le temps réellement consommé : si l’agent s’arrête avant sa limite, le temps restant peut servir à un nouvel essai.

| Limite d’un essai | Budget total pour chaque tâche | Tâches livrées attendues sur 16 |
|---|---|---:|
| **30 minutes** | **240 minutes** | **15,23** |
| **45 minutes** | **240 minutes** | **15,53** |
| **60 minutes** | **240 minutes** | **15,47** |
| **120 minutes** | **240 minutes** | **15,02** |

**45 minutes par essai arrive en tête. 60 minutes donne pratiquement le même résultat.** Les nombres du tableau sont les livraisons estimées pour chaque répartition du budget.

Entre 30 et 45 minutes, **8 tentatives supplémentaires deviennent correctes**. Entre 45 et 60, seulement **2**. Ensuite, plus aucune. Prolonger apporte donc de moins en moins, tandis qu’un nouvel essai peut explorer une autre approche.

Le compromis retenu est donc **45 minutes maximum par essai, puis un nouveau départ, dans les 240 minutes disponibles pour la tâche**. Cela permet environ **5 à 6 essais**, selon les arrêts anticipés. Prolonger une même approche à 120 minutes laisse moins de nouveaux départs sans apporter de réussite après 60 minutes dans cette expérience.

## Le compromis utilisé dans le benchmark

Les campagnes comparatives associent les 2 mécanismes :

| Pendant une tentative | Entre les tentatives |
|---|---|
| Tests unitaires, d’intégration, compilation et autres contrôles donnent des diagnostics. L’agent corrige. | L’oracle applique ses tests cachés. Il accepte le patch ou déclenche un nouvel essai indépendant, sans transmettre ses diagnostics. |

Les campagnes comparatives initiales autorisaient **4 essais de 60 minutes**, avec arrêt au premier patch accepté. L’expérience de durée affine ce choix : **sur ces tâches, des essais de 45 minutes emploient un peu mieux le même budget total**.

## Le dernier contrôle, c’est l’usage

Un lecteur CSV peut passer tous les tests disponibles et échouer sur des fichiers réels : encodages différents, volumes plus importants ou combinaisons de champs oubliées.

On peut **échantillonner des fichiers de production et les rejouer sur la version retenue**, en vérifiant les résultats attendus. Une partie de ces cas peut servir à développer et corriger. Une autre doit rester réservée jusqu’à l’évaluation finale.

On retrouve la séparation classique du machine learning :

| En machine learning | Dans notre dispositif |
|---|---|
| **Entraînement** : les données servent à construire le modèle | Les diagnostics servent à construire et corriger les propositions. |
| **Validation** : les résultats servent à choisir entre des variantes | L’oracle sert à sélectionner entre les exécutions. |
| **Test** : des données réservées évaluent le résultat retenu | Des cas de production gardés à part évaluent le patch sélectionné. |

L’adaptation passe ici par les corrections du code et les choix du harness. La règle reste la même : **ce qui a servi à construire ou sélectionner ne fournit plus une évaluation indépendante du résultat**. La [documentation de scikit-learn explique cette séparation et le risque de fuite de données](https://scikit-learn.org/stable/common_pitfalls.html#data-leakage).

Supposons que le lecteur échoue sur un fichier de production réservé. Si je donne ce fichier à l’agent pour qu’il corrige, il devient un cas de travail. Le repasser au vert confirme la correction de cet exemple. Pour savoir si le lecteur généralise, il faut encore des fichiers qu’il n’a pas utilisés pour se corriger.

L’étanchéité concerne aussi le pilote du système : si je compare 10 prompts sur les mêmes cas « réservés » et garde celui qui réussit le mieux, ces cas ont servi à sélectionner. Ils sont devenus un jeu de validation. Les fichiers proches issus d’un même lot doivent également rester ensemble pour éviter de retrouver presque le même exemple des 2 côtés.

En production, un **canary** permet d’exposer la nouvelle version à une petite partie du trafic et de comparer ses résultats à ceux de la version de référence avant de généraliser. C’est une façon de vérifier si le gain sur les tests tient dans l’usage. [Google SRE décrit ce principe de déploiement limité et comparé](https://sre.google/workbook/canarying-releases/).

Le rejeu de cas réservés et le canary permettent ainsi de confronter le patch à l’usage, avant et pendant son exposition au trafic réel.

On retrouve 3 rôles : **les retours pour corriger, l’oracle pour sélectionner, les cas réservés et la production pour évaluer ce qui tient réellement**. Les erreurs découvertes enrichissent ensuite les tests de travail, et de nouveaux cas alimentent l’évaluation suivante.

{{< pullquote >}}
Le but est de produire un meilleur logiciel. Le passage au vert aide à y parvenir. L’usage permet de voir ce qu’il restait à vérifier.
{{< /pullquote >}}

## Sources

- [Gao, Schulman et Hilton, *Scaling Laws for Reward Model Overoptimization*, ICML 2023](https://arxiv.org/abs/2210.10760)
- [Pan et al., *Feedback Loops With Language Models Drive In-Context Reward Hacking*, ICML 2024](https://arxiv.org/abs/2402.06627)
- [Banc orh : protocole et vérifieur](/data/qwen-dsh-benchmark/protocole-orh.txt)
- [Résultats et comparaisons des campagnes](/data/qwen-dsh-benchmark/comparaisons.txt)
- [Résultats par tâche : all-qwen](/data/qwen-dsh-benchmark/all-qwen.json)
- [Résultats par tâche : all-qwen-indep](/data/qwen-dsh-benchmark/all-qwen-indep.json)
- [Mesure des durées : protocole, horloge équivalente et résultats des trois tours](/data/qwen-dsh-benchmark/duree-des-essais.txt)
