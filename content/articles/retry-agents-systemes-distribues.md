---
title: "Retry et agents IA : les vieilles leçons des systèmes distribués"
seo_title: "Retry des agents IA : idempotence et résultat inconnu"
slug: "retry-agents-systemes-distribues"
date: 2026-10-26
description: "Un timeout ne prouve pas qu’une action a échoué. Pour reprendre sans créer de doublons, les agents doivent gérer l’intention, l’incertitude et la preuve des effets."
categories: ["Intelligence artificielle", "Architecture logicielle"]
tags: ["ai-systems-harness-engineering", "ai-reliability"]
collection: "ARCHITECTURE"
cover: "/images/articles/retry-agents-systemes-distribues.fr.png"
draft: false
---

{{< callout variant="scene" label="Le ticket créé deux fois" >}}
Un agent doit ouvrir un ticket dans Azure DevOps. Il appelle l’outil MCP `create_work_item`. Le serveur crée le ticket **#1842**, puis la connexion tombe avant que la réponse atteigne l’agent.

L’agent voit une erreur. Azure DevOps contient déjà le ticket.

L’agent relance l’appel. Le ticket **#1843** apparaît.
{{< /callout >}}

Le piège tient en une confusion : **absence de réponse ≠ absence d’effet**. Un timeout décrit ce que l’appelant a pu observer. Il ne dit pas nécessairement ce que le système distant a exécuté.

Le retry consiste à répéter un appel après un incident. Il peut résoudre une panne transitoire. Il peut aussi produire un deuxième effet indésirable. Avant de recommencer, il faut donc déterminer ce qui autorise la répétition.

{{< thesis >}}
La reprise d’un agent doit préserver les effets métier attendus, même lorsque la réponse se perd ou que le modèle change de stratégie.
{{< /thesis >}}

## Les correctifs des agents retrouvent un vieux problème

Les notes de version de Claude Code d’octobre 2026 donnent trois exemples complémentaires :

- La version [2.1.305](https://github.com/anthropics/claude-code/releases/tag/v2.1.305) corrige une reprise de workflow qui relançait des agents `pipeline()` et `parallel()` déjà terminés. Leurs résultats sont récupérés dans le journal de l’exécution.
- La version [2.1.307](https://github.com/anthropics/claude-code/releases/tag/v2.1.307) corrige des doubles envois d’appels HTTP MCP après une fermeture de connexion. Le retry est désormais réservé aux outils en lecture seule ou idempotents.
- La version [2.1.309](https://github.com/anthropics/claude-code/releases/tag/v2.1.309) améliore les reprises sur un nouveau runner : Claude voit l’appel interrompu avec la mention *outcome unknown*, résultat inconnu.

Ces changements concernent trois responsabilités différentes : restaurer un travail achevé, décider si un appel peut être répété et représenter honnêtement l’incertitude. Ils ne constituent pas une garantie générale d’unicité des effets externes.

Un **harness**, l’environnement logiciel qui organise le travail du modèle et ses outils, doit savoir ce qui a été demandé, ce qui est confirmé et ce qui reste à établir. Les systèmes distribués rencontrent cette difficulté depuis longtemps.

Un consommateur de messages peut traiter une commande, puis tomber avant d’en accuser réception. Le broker la redistribue. Le traitement risque alors de se produire une deuxième fois.

Les garanties de livraison rendent ce compromis explicite :

| Garantie | Compromis |
|---|---|
| **At-most-once** | Éviter le rejeu, au risque de perdre une exécution. |
| **At-least-once** | Répéter pour obtenir une confirmation, en acceptant des doublons à gérer. |
| **Exactly-once** | Garantir une exécution ou un effet unique dans un périmètre précisément défini. |

Une garantie transactionnelle à l’intérieur d’un broker ne s’étend pas automatiquement au ticket créé dans une API externe. C’est à cette frontière que notre #1842 peut devenir #1843.

## Faire du résultat inconnu un état explicite

Un outil qui ne distingue que `success` et `error` laisse une ambiguïté essentielle. Pour notre ticket, la connexion a bien été interrompue. Cela ne permet pas de conclure que la création a échoué.

Après une interruption, le système doit pouvoir distinguer :

| État | Ce que le système sait |
|---|---|
| **Non exécuté, avec preuve** | L’action n’a pas commencé ou a été rejetée avant tout effet. |
| **Exécuté, avec preuve** | L’effet attendu est confirmé par un résultat vérifiable. |
| **Échec confirmé** | L’opération est terminée sans le résultat attendu. Les éventuels effets partiels doivent être précisés. |
| **Résultat inconnu** | L’action a peut-être produit son effet. Les informations disponibles ne permettent pas de conclure. |

Ces états évoluent avec les preuves. Une action inconnue peut devenir confirmée lorsqu’une consultation retrouve le ticket #1842. Le système peut alors réutiliser son identifiant.

Mais une recherche vide ne suffit pas toujours à conclure l’inverse : l’index peut être en retard, ou la création encore en cours. **Réconcilier**, c’est comparer l’intention à un état distant faisant autorité, en tenant compte de ces délais.

```text
Appel interrompu → résultat inconnu → réconciliation
                                       |
                +----------------------+--------------------+
                |                      |                    |
         Effet confirmé        Non-exécution prouvée   Encore indéterminé
                |                      |                    |
       Réutiliser le résultat    Retry envisageable   Attendre ou escalader
```

Le résultat inconnu n’est pas une erreur de classement à éliminer au plus vite. Il décrit une situation réelle que la reprise doit prendre en charge.

## Ce que l’agent ajoute : la même intention sous une autre forme

L’idempotence signifie que répéter la même opération produit le même effet pertinent qu’une seule exécution. Encore faut-il définir ce qui reste « le même » lorsque le modèle reformule sa demande.

Après le timeout sur `create_work_item(title="Corriger l’erreur 500")`, l’agent peut essayer `create_work_item(title="Investigation erreur serveur")`. Les arguments changent. L’intention métier reste d’ouvrir **un seul ticket de suivi pour cet incident**.

Dans un workflow où l’incident et l’étape « créer le ticket de suivi » sont déjà identifiés, on peut enregistrer une opération avant le premier appel. Le harness lui attribue un identifiant durable, qu’il conserve lors des reprises. Voici un exemple de modélisation avec trois identifiants. Leurs noms et leurs valeurs sont illustratifs :

```text
intent_id   = incident-482/open-tracking-ticket
attempt_id  = attempt-0002
external_id = ADO-1842
```

Dans cet exemple, `intent_id` désigne l’opération métier enregistrée. `attempt_id` distingue chaque envoi. `external_id` désigne le ticket réellement créé, lorsque son identifiant est connu.

Générer un UUID pour l’opération est simple. Déterminer qu’un nouvel appel appartient à cette même opération demande un rattachement explicite dans le workflow. Si le modèle décide librement de créer un ticket sous un autre titre ou avec un autre outil, le harness ne reconnaît pas automatiquement l’équivalence. Une comparaison de texte ou un jugement du LLM ne suffit pas à garantir l’absence de doublon.

Une clé d’idempotence doit rester stable entre les tentatives d’une même intention. Le serveur doit appliquer sa déduplication de manière atomique avec l’effet concerné, ou fournir une garantie équivalente. Son contrat doit aussi préciser comment traiter une même clé accompagnée de paramètres différents : le changement de titre ne doit pas déclencher silencieusement une seconde création.

Une clé régénérée après chaque timeout ne protège rien contre ce doublon. À l’inverse, une clé aussi large que « corriger le bug » risque de confondre plusieurs actions légitimes. Le périmètre utile est précis : créer le ticket de suivi de l’incident 482 dans le projet X.

{{< pullquote >}}
Un identifiant stable permet de suivre une opération enregistrée. Il ne suffit pas à reconnaître toutes les reformulations d’une intention.
{{< /pullquote >}}

C’est la difficulté propre aux agents : après un échec, ils peuvent changer d’outil, déléguer ou inventer une autre voie vers le même effet. La proposition suppose donc que le workflow impose le passage par l’opération enregistrée. Sans ce rattachement, la déduplication sémantique reste un problème ouvert pour cette architecture.

## Le harness doit faire respecter la décision de reprise

Pour décider d’un retry, quatre questions suffisent à structurer l’examen : quelle preuve possède-t-on ? Quelle idempotence l’outil garantit-il ? Quels effets peut-il produire ? Quelle politique autorise leur répétition ?

| Situation | Décision de reprise |
|---|---|
| Lecture pure interrompue | Retry borné, avec espacement des tentatives. |
| Écriture protégée par une clé d’idempotence | Réutiliser la même clé selon le contrat du serveur. |
| Écriture au résultat inconnu, avec consultation fiable | Réconcilier avant de répéter. |
| Écriture non idempotente, sans réconciliation fiable | Suspendre le retry automatique et demander un arbitrage. |
| Sous-agent terminé, résultat durablement enregistré | Restaurer son résultat. |
| Échec métier définitif : droits, validation, contrainte | Corriger la cause ou arrêter. |

Le modèle peut proposer une investigation. Le harness doit appliquer les transitions autorisées, les droits et les budgets. Renommer un outil ou reformuler ses paramètres ne doit pas permettre de contourner la règle.

Les annotations MCP `readOnlyHint` et `idempotentHint` apportent des indications utiles, mais la [spécification](https://modelcontextprotocol.io/specification/2025-06-18/schema#toolannotations) rappelle qu’elles ne garantissent pas le comportement décrit. Pour un outil sensible, il faut vérifier le contrat et son implémentation.

Un retry autorisé reste borné : nombre de tentatives, délai global, backoff exponentiel et jitter pour espacer les appels et éviter leur synchronisation. Plusieurs couches qui réessaient indépendamment peuvent multiplier la charge au moment où le service distant est déjà en difficulté.

## Du ticket à une architecture de reprise

Voici une proposition de conception pour un workflow qui rattache explicitement les appels à des opérations métier enregistrées. Elle ne décrit pas l’implémentation interne des produits cités.

```text
Modèle : propose une intention
              |
Registre durable : identité, cible, état, politique
              |
Décision : exécuter / réconcilier / escalader
              |
Adaptateur d’outil : MCP, API ou shell
              |
Journal des tentatives + vérification des effets
              |
Résultat confirmé ou incertitude explicite pour le modèle
```

Reprenons le ticket, cette fois avec ces responsabilités en place.

**Avant l’appel**, le registre conserve l’intention et sa clé. Cet enregistrement doit survivre à un changement de runner ou à une compaction du contexte. L’adaptateur connaît les garanties réelles de l’API : déduplication, consultation de statut, délais et éventuelle annulation.

**Quand la connexion tombe**, le journal conserve la tentative et son issue inconnue. Il distingue « demande envoyée », « réponse reçue » et « effet confirmé ». Le harness empêche une nouvelle création tant que sa politique ne l’autorise pas.

**Lors de la reprise**, une consultation peut retrouver #1842 grâce à un identifiant de corrélation stable, si l’intégration le permet. Le registre associe alors l’intention à ce ticket. En l’absence de preuve suffisante, l’action reste en attente ou part vers un arbitrage explicite.

Cette organisation reprend des mécanismes connus. L’[Idempotent Receiver](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html) gère les messages répétés. Une [Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html) lie l’enregistrement d’un message à une transaction locale, puis organise son émission. Elle ne rend pas atomique la création dans une API externe : le destinataire peut encore devoir dédupliquer.

Une [saga](https://microservices.io/patterns/data/saga.html) prévoit des compensations entre étapes. Mais fermer le ticket #1843 ne retire pas les notifications qu’il a déjà déclenchées. **Compenser un effet ne signifie pas effacer son histoire.**

La même discipline s’applique aux sous-agents. Un sous-agent peut avoir terminé et créé le ticket sans que son parent ait reçu son résultat. Le journal doit distinguer la fin de son calcul, la persistance du résultat, la confirmation de ses effets et la remise au parent. Restaurer un résultat évite du travail inutile. Pour vérifier l’unicité, il faut aussi examiner les opérations externes.

## Tester la coupure au mauvais moment

Le test décisif de notre exemple consiste à couper la connexion **après la création du ticket, avant la réception de la réponse**. La reprise doit retrouver #1842 ou conserver l’incertitude. Elle ne doit pas créer #1843 par défaut.

Il faut aussi éprouver le système quand le runner s’arrête, quand l’état distant devient visible avec retard, quand deux tentatives arrivent simultanément et quand un sous-agent termine juste avant la disparition de son parent. L’invariant à vérifier est métier : une intention de suivi ne doit pas produire plusieurs tickets indésirables.

Le taux d’erreur technique ne suffit pas à observer cette propriété. Un harness peut afficher beaucoup d’appels réussis tout en créant des doublons. Le suivi doit relier :

- **L’exécution** : intention, tentative, outil, runner, durée et résultat reçu.
- **La décision** : preuve disponible, règle appliquée et motif du retry ou de sa suspension.
- **L’effet vérifié** : identifiant distant, état observé et résultat de réconciliation.

Les indicateurs utiles portent alors sur les issues inconnues, le temps nécessaire pour les résoudre, les effets dupliqués et les interventions humaines. Il faut préciser leurs fenêtres de mesure : compter seulement les doublons détectés ne démontre pas l’absence des autres.

## Reprendre sans perdre l’invariant

Le ticket #1842 résume le problème : l’effet existe alors que l’agent n’en a pas la preuve. Lui donner davantage d’autonomie ne résout pas cette ambiguïté. Cela peut multiplier les chemins par lesquels il tentera de créer le même ticket.

Les systèmes distribués fournissent les bases : identité stable, journal durable, déduplication et réconciliation. L’agentique exige de les appliquer à une intention qui peut survivre aux reformulations du modèle et aux délégations.

Un harness robuste rend l’incertitude visible et contrôle les actions qu’elle autorise. C’est ainsi qu’il peut préserver l’invariant : un incident, un ticket de suivi.

{{< closing-question label="La question à poser à votre harness" >}}
Si la connexion tombe juste après un effet externe, comment votre agent établit-il ce qui s’est passé avant d’agir à nouveau ?
{{< /closing-question >}}

## Sources

- [Anthropic : Claude Code 2.1.305](https://github.com/anthropics/claude-code/releases/tag/v2.1.305).
- [Anthropic : Claude Code 2.1.307](https://github.com/anthropics/claude-code/releases/tag/v2.1.307).
- [Anthropic : Claude Code 2.1.309](https://github.com/anthropics/claude-code/releases/tag/v2.1.309).
- [Model Context Protocol : ToolAnnotations, spécification du 18 juin 2025](https://modelcontextprotocol.io/specification/2025-06-18/schema#toolannotations).
- [Enterprise Integration Patterns : Idempotent Receiver](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html).
- [Chris Richardson : Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html).
- [Chris Richardson : Saga](https://microservices.io/patterns/data/saga.html).
