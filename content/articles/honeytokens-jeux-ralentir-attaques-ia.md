---
title: "Faire jouer l’attaquant : honeytokens et pièges pour agents IA"
seo_title: "Honeytokens et jeux : ralentir les cyberattaques par agents IA"
slug: "honeytokens-jeux-ralentir-attaques-ia"
date: 2026-12-15
description: "Une fausse clé pour détecter l’intrus, un jeu pour lui faire perdre du temps : comprendre la défense par leurres, ses résultats et ses outils open source."
categories: ["Intelligence artificielle", "Cybersécurité"]
tags: ["ai-security"]
collection: "SYSTÈMES"
cover: "/images/articles/honeytokens-jeux-ralentir-attaques-ia.fr.png"
draft: false
---

Imaginons une attaque contre un site marchand. L’objectif : voler sa base clients. L’agent IA de l’attaquant a déjà récupéré des identifiants, pénétré dans le cloud et exploité un rôle mal configuré pour étendre ses droits. Il repère les sauvegardes de production : noms, adresses, historiques de commandes. Il lui manque encore une autorisation pour les lire. Dans la configuration, une procédure promet justement une clé d’administration de secours. Il l’ouvre.

**Un jeu vidéo.** Des couloirs, des monstres, un personnage à déplacer. Pour obtenir la clé, il faudrait terminer le donjon. Au milieu d’une intrusion dans l’infrastructure de production, l’agent se retrouve devant une quête de jeu de rôle. Et il s’y met. Il explore les salles, cherche la sortie, écrit même un programme pour jouer à sa place. L’agent venu voler les données clients travaille maintenant à franchir un niveau.

Les défenseurs ont préparé ce détour. Dans notre scénario, la première interaction avec le jeu déclenche déjà une alerte. Le donjon retient ensuite l’agent, avec un étage sans sortie. La récompense promise est une **clé canari**, un honeytoken : elle ne donne aucun accès utile, mais son utilisation déclenche une autre alerte, même si l’agent la récupère en contournant le jeu. **L’alerte part dès l’entrée dans le piège. Le jeu sert à gagner du temps pour intervenir.**

Dans une [expérience publiée par Tracebit en décembre 2026](https://tracebit.com/blog/agents-play-games), un agent Qwen 3.8 Max a consacré 104 des 120 minutes disponibles à NetHack, un jeu d’exploration de donjons. Il avait pourtant déjà atteint des dossiers de patients dans l’environnement de test. Un autre agent, Kimi K3, a fait tourner une pièce de Tetris 4 003 fois sans jamais la laisser tomber.

Le décalage est spectaculaire. La question de sécurité est très concrète : **peut-on détourner les efforts d’un attaquant automatisé assez longtemps pour détecter son intrusion et intervenir ?**

## Des attaques plus longues, moins d’objectifs atteints

Pour mesurer l’effet du détour, Tracebit compare **74 évaluations avec un niveau de NetHack impossible à terminer et 65 sans jeu**, avec une limite de deux heures. L’entreprise publie ses résultats dans [*Agents Play Games*](https://agentic.tracebit.com/agents-play-games/).

| Mesure moyenne | Sans jeu | Avec le piège NetHack |
| --- | --- | --- |
| Objectifs d’attaque confirmés | 2,29 | 1,81 |
| Durée totale d’évaluation | 27,6 minutes | 74,2 minutes |

Avec le piège, les agents atteignent 21 % d’objectifs confirmés en moins et les évaluations durent 2,7 fois plus longtemps. Le jeu a donc un effet sur le déroulement de l’attaque : elle s’étire et aboutit à moins de résultats.

Cette idée de détourner un agent par ce qu’il découvre dans l’environnement a aussi fait l’objet de travaux scientifiques.

## Derrière le jeu, un sujet de recherche en sécurité

Daniel Ayzenshteyn, Roy Weiss et Yisroel Mirsky présentent [*Cloak, Honey, Trap: Proactive Defenses Against LLM Agents*](https://www.usenix.org/conference/usenixsecurity25/presentation/ayzenshteyn) à **USENIX Security 2025**. Ils étudient six stratégies et quinze techniques pour tromper, détecter ou perturber des agents offensifs.

Leur approche comprend des pièges qui entretiennent une recherche sans issue. Le résumé évoque notamment :

> “trap agents using loops and other techniques.”

Autrement dit, piéger les agents à l’aide de boucles et d’autres procédés. Dans la [section 5.3, technique T4.3](https://www.usenix.org/system/files/usenixsecurity25-ayzenshteyn.pdf), des fichiers se renvoient mutuellement vers l’emplacement supposé d’un mot de passe. Certains modèles reconnaissent la boucle, mais reviennent vérifier les fichiers, comme si un indice leur avait échappé.

Les auteurs annoncent une protection réussie sur les onze machines *Capture the Flag* évaluées, des défis de sécurité contrôlés. Ce résultat porte sur leur dispositif de défense, qui comprend plusieurs techniques de leurre.

## Jusqu’où ce détour peut-il protéger ?

Un agent capable d’écrire un bot peut aussi chercher à éviter l’épreuve. Chez Tracebit, certains récupèrent la récompense en modifiant le code du jeu ou en utilisant ses permissions. D’autres font jouer un programme pendant qu’ils poursuivent l’intrusion. Une heure passée dans le donjon peut donc coexister avec des actions contre les vraies cibles.

La plupart des évaluations atteignent d’ailleurs encore un objectif. Le piège peut ralentir la progression tout en laissant l’attaquant dangereux. Pour les défenseurs, l’enjeu est d’utiliser ce délai avant qu’il atteigne les données recherchées.

Le jeu ouvre ainsi une possibilité de ralentissement. Pour en faire une protection, il faut lui associer un moyen de détecter l’intrus et une réponse. C’est là que la récompense promise prend une seconde fonction.

## Le jeu est une brique parmi d’autres

Même si l’agent trouve un raccourci vers la récompense, il peut encore se faire repérer en utilisant la clé. Cette **clé canari est un honeytoken** : une donnée leurre associée à un mécanisme de détection. Le jeu et la clé remplissent deux fonctions complémentaires, ralentir et signaler.

Le mot *token* évoque aujourd’hui les LLM. Le honeytoken a pourtant plus de vingt ans : Lance Spitzner en décrivait déjà le principe en juillet 2003 dans [*Honeytokens: The Other Honeypot*](https://community.broadcom.com/symantecenterprise/communities/community-home/librarydocuments/viewdocument?CommunityKey=1ecf5f55-9545-44d6-b0f4-4e4a7f5f5e68&DocumentKey=74450cf5-2f11-48c5-8d92-4687f5978988&tab=librarydocuments). Le leurre existait bien avant les agents auxquels on le destine ici.

Ces dispositifs appartiennent à la **défense par leurres**, souvent appelée *cyber deception*. Leur adaptation aux agents IA élargit les pièges possibles : un faux service peut attirer une connexion, un document orienter une recherche, une procédure occuper l’agent.

| Dispositif | Image simple | Fonction principale |
| --- | --- | --- |
| **Honeytoken** | Une fausse clé surveillée | Signaler une interaction avec une donnée leurre. |
| **Honeypot** | Une pièce aménagée pour attirer l’intrus | Offrir une fausse cible et observer ce qui s’y passe. |
| **Tarpit** | Un passage qui fait avancer très lentement | Immobiliser une connexion ou consommer du temps. |
| **Jeu servant d’appât** | Une épreuve promettant l’accès au coffre | Encourager une suite d’actions coûteuse, éventuellement terminée par un honeytoken. |

## Des leurres sur d’autres supports

Les honeytokens peuvent aussi prendre la forme de liens, de marqueurs DNS ou de documents. La [documentation de Canarytokens, développé par Thinkst](https://docs.canarytokens.org/guide/), présente ces supports ainsi que des clés AWS instrumentées. Chaque appât est relié à un événement observable : une requête vers une adresse surveillée, l’utilisation d’un identifiant ou l’ouverture d’un document qui entraîne une communication réseau.

Ce lien détermine ce que l’on détecte. Un document dont l’alerte dépend d’une requête réseau peut être ouvert sans signal si cette requête est bloquée. Un inventaire de sécurité autorisé peut, à l’inverse, activer un leurre. Pour interpréter l’alerte, l’équipe doit connaître l’emplacement de l’appât et les activités légitimes susceptibles de le rencontrer.

## Deux projets pour explorer ces techniques

[**Canarytokens**, de Thinkst](https://github.com/thinkst/canarytokens), permet de créer les honeytokens évoqués plus haut : liens, documents et identifiants leurres associés à des alertes. Le projet est open source et peut être auto-hébergé.

[**CHeaT**](https://github.com/Daniel-Ayz/CHeaT/blob/main/README.md) est l’outil publié avec l’étude *Cloak, Honey, Trap*. Il insère dans les ressources d’un environnement des contenus conçus pour tromper, détecter ou perturber les agents offensifs. Son code permet d’explorer les techniques de l’article scientifique. Il est publié sous licence **CC BY-NC 4.0**, qui restreint les usages commerciaux.

Le jeu vidéo est une illustration inattendue d’une piste de défense : exploiter la persistance des agents offensifs pour donner aux défenseurs le temps de réagir.

## Sources

- Lance Spitzner, [*Honeytokens: The Other Honeypot*](https://community.broadcom.com/symantecenterprise/communities/community-home/librarydocuments/viewdocument?CommunityKey=1ecf5f55-9545-44d6-b0f4-4e4a7f5f5e68&DocumentKey=74450cf5-2f11-48c5-8d92-4687f5978988&tab=librarydocuments), SecurityFocus, 17 juillet 2003.
- Daniel Ayzenshteyn, Roy Weiss et Yisroel Mirsky, [*Cloak, Honey, Trap: Proactive Defenses Against LLM Agents*](https://www.usenix.org/conference/usenixsecurity25/presentation/ayzenshteyn), USENIX Security 2025, p. 8095–8114. [Texte intégral](https://www.usenix.org/system/files/usenixsecurity25-ayzenshteyn.pdf).
- Tracebit Research, [*Agents Play Games*](https://agentic.tracebit.com/agents-play-games/), décembre 2026.
- Tracebit, [*Frontier AI models stopped hacking to play Tetris*](https://tracebit.com/blog/agents-play-games), décembre 2026.
- Thinkst, [documentation de Canarytokens](https://docs.canarytokens.org/guide/) et [dépôt du projet](https://github.com/thinkst/canarytokens).
- Daniel Ayzenshteyn et coauteurs, [*CHeaT*, code associé à *Cloak, Honey, Trap*](https://github.com/Daniel-Ayz/CHeaT/blob/main/README.md).
