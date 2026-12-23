---
title: "À propos"
layout: "about"
seo_title: "Software Architect — Agentic AI Systems & AI Reliability"
description: "Architecte logiciel, 18 ans d'expérience : systèmes IA agentiques, harnesses, evals et fiabilité. Une approche guidée par le métier et le risque."
---

Je suis **Kévin Brunet, architecte logiciel**, avec **18 ans d'expérience en développement et en architecture de systèmes métier**. Mon parcours s'est construit sur les systèmes d'information complexes, leurs contraintes de production et les équipes qui les font vivre. C# et .NET font partie de ce socle d'ingénierie.

Je travaille aujourd'hui sur les **systèmes IA agentiques**, avec une attention particulière à leur fiabilité et à leur mise en production. J'y retrouve les questions qui traversent mon parcours : comment intégrer le système au métier, vérifier ce qu'il fait, limiter son pouvoir d'action et comprendre ses défaillances ?

Ce qui m'intéresse, ce n'est pas la technologie pour elle-même. C'est ce qu'elle permet de construire, la manière dont elle répond à un besoin et ce qu'elle implique une fois en production.

## Une architecture doit fonctionner dans la vraie vie

Une décision d'architecture doit tenir compte du métier, du budget, de l'existant et de l'organisation. Elle doit aussi rester compréhensible par les personnes qui vont développer, exploiter et faire évoluer le système.

Mon rôle consiste souvent à remettre ces contraintes autour de la même table. Je cherche une solution assez solide pour durer, mais pas plus complexe que nécessaire. Le bon choix n'est pas toujours le plus élégant sur le papier. C'est celui que l'équipe peut expliquer, mettre en œuvre et assumer dans le temps.

J'accorde beaucoup d'importance aux principes, aux modèles et aux retours d'expérience. Ils donnent une base pour réfléchir. Ils ne remplacent pas l'analyse du contexte et ne dispensent jamais de regarder le terrain.

## Des contextes métiers différents

J'ai travaillé dans des secteurs comme la santé, la paie, l'énergie, les assurances et le retail. Ces expériences m'ont beaucoup appris, parce que les systèmes n'y portent pas les mêmes risques et ne répondent pas aux mêmes contraintes.

Dans la santé, il y a le risque patient, des droits d'accès fins, les exigences du Ségur du numérique en santé et une réglementation très présente. Dans la paie, il faut naviguer dans le temps, gérer la rétroactivité, effectuer des calculs à rebours et parfois modifier le passé sans jamais perdre sa traçabilité. L'énergie pose des questions de continuité et de maîtrise des opérations. Les assurances doivent évaluer et tarifer un risque avant d'en connaître le coût réel, une problématique que l'on retrouve dans la cybersécurité. Le retail traite d'importants volumes de données, comme la santé, mais impose surtout une grande réactivité : tout change vite et il faut proposer le bon produit, au bon prix et au bon moment.

Je retrouve aujourd'hui beaucoup de ces problématiques dans l'IA. Elle concentre des questions de risque, de droits d'accès, de réglementation, de temporalité, de traçabilité, de volume et de réactivité. Ces expériences me donnent un cadre concret pour les aborder.

## Mettre l’IA au bon endroit

Un agent IA ne reste pas longtemps une simple fonctionnalité. Dès qu'il consulte des données, utilise des outils ou agit pour un utilisateur, il fait partie du système d'information.

Je m'intéresse surtout à ce passage entre la démonstration et l'usage réel. C'est là que l'identité, la délégation, la mémoire, la sécurité, l'observabilité et la supervision humaine deviennent importantes. Sans ces éléments, on peut obtenir un prototype convaincant, mais pas un système sur lequel une organisation peut compter.

## Ce que j’explore aujourd’hui

Dans un logiciel de paie, je dois pouvoir expliquer pourquoi un salarié a touché telle somme. Quand un agent IA agit pour le compte d’un utilisateur, je retrouve cette exigence. Le caractère probabiliste du modèle complique la tâche. Pour une même demande, il peut choisir un autre chemin d’une exécution à l’autre.

**Comment construire un système fiable autour d’un modèle dont les décisions peuvent varier ?**

J’aborde cette question sous six angles.

- **[Architecture](/sujets/ai-systems-harness-engineering/)**. Quelles responsabilités confier à l’agent ? Lesquelles laisser aux applications qui font déjà respecter les règles métier ?
- **[Sécurité](/sujets/ai-security/)**. Si je demande à un agent de résumer un dossier, qu’est-ce qui l’empêche d’en ouvrir un autre auquel j’ai également accès ?
- **[Fiabilité](/sujets/ai-reliability/)**. Tous les tests passent. Comment savoir si l’agent a corrigé le problème que l’utilisateur a signalé ?
- **[Observabilité](/sujets/ai-observability/)**. Quand un agent se trompe, puis-je retrouver les informations dont il disposait, les outils qu’il a appelés et ce qu’il a réellement modifié ?
- **[Performance](/series/qwen-dsh-benchmark/)**. Si le modèle génère deux fois plus de tokens par seconde, l’équipe obtient-elle plus vite un correctif qui fonctionne ? À quel coût ?
- **[Gouvernance](/sujets/ai-risk-governance/)**. Quand peut-on laisser l’agent agir seul ? Quelles décisions faut-il soumettre à une personne, compte tenu des conséquences d’une erreur ?

J’étudie des architectures existantes, je lis des publications scientifiques et je mène mes propres essais. Il arrive que les mesures me donnent tort. Dans le [laboratoire](/laboratoire/), je partage la manière dont j’ai conduit ces essais, les résultats obtenus et les questions qui restent ouvertes.

## Rendre les mécanismes visibles

J'écris pour partager ce que j'observe et pour rendre les sujets techniques plus faciles à discuter. Une armoire fibre, un jeu vidéo ou une situation vécue dans un projet peuvent parfois mieux expliquer un problème de couplage, de visibilité ou de responsabilité qu'un long discours théorique.

Je ne cherche pas à faire disparaître la complexité. J'essaie de distinguer celle qui est nécessaire de celle que nous créons nous-mêmes, puis de trouver les mots et les schémas qui permettent d'en parler simplement.

Vous trouverez ici des articles sur l'architecture logicielle, l'évolution des systèmes d'information, les agents IA, la sécurité et l'organisation des équipes. Ils s'adressent aux personnes qui construisent ces systèmes comme à celles qui doivent prendre des décisions à leur sujet.

Le fil conducteur est simple : **comprendre comment un système fonctionne pour pouvoir lui faire confiance.**
