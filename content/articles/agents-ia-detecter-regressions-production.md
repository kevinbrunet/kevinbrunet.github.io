---
title: "Seuls 12 % des répondants se disent très confiants pour détecter les régressions des agents IA"
seo_title: "Régressions des agents IA en production : seuls 12 % se disent très confiants"
slug: "agents-ia-detecter-regressions-production"
date: 2026-12-29
description: "Comment repérer une erreur avant les utilisateurs quand le juge automatique a validé le résultat ?"
categories: ["Intelligence artificielle", "Ingénierie logicielle"]
tags: ["ai-evaluation-evals", "ai-reliability"]
collection: "SYSTÈMES"
cover: "/images/articles/agents-ia-detecter-regressions-production.fr.png"
draft: false
---

**Seuls 12 % des répondants** à [l’enquête de LangChain](https://www.langchain.com/state-of-agent-engineering?report=2027) se disent très confiants dans la capacité de leur équipe à détecter rapidement une baisse importante de la qualité des agents IA en production. Pourtant, 87 % des équipes évaluent leurs agents.

Que font les équipes des données de production ? Elles s’en servent surtout pour améliorer les instructions et les outils de l’agent ou pour comprendre pourquoi une exécution a échoué. **Seuls 31 % des répondants disent les utiliser pour détecter des régressions.**

Quand un utilisateur signale une erreur, il indique où chercher et souvent ce qui aurait dû se passer. Pour la repérer avant lui, il faut savoir reconnaître un résultat incorrect parmi les exécutions que le système considère comme réussies.

## Un point d’accord sur la façon d’évaluer les agents

Les retours d’expérience d’Anthropic, de Spotify et de StrongDM convergent sur un principe. **Dès qu’on confie une tâche à un agent, il faut définir ce qui permettra de juger le résultat.**

- Chez **Anthropic**, les experts métier et les équipes produit conçoivent la plupart des tâches d’évaluation.
- Chez **Spotify**, après les contrôles automatisés du code, un modèle compare les modifications à la demande initiale. Il peut ainsi repérer un changement qui dépasse le périmètre demandé, même si les tests passent.
- Chez **StrongDM**, des scénarios décrivent le parcours complet de l’utilisateur. L’équipe les conserve souvent en dehors du dépôt que l’agent modifie.

Ces choix déterminent les erreurs que l’équipe pourra détecter. C’est le fil conducteur de [mes travaux sur la fiabilité de l’oracle](/articles/qui-verifie-oracle/), le dispositif qui juge si un résultat est acceptable.

## Qui vérifie les résultats acceptés ?

Selon LangChain, 70 % des répondants utilisent un modèle de langage pour juger les résultats de leurs agents et 56 % des équipes associent des experts métier à l’évaluation. Anthropic recommande de confronter régulièrement les verdicts de ces modèles à ceux des experts.

Pour détecter les régressions, le choix des dossiers à examiner me paraît décisif. Si les experts ne voient que les cas signalés par le juge, comment découvriront-ils les erreurs qu’il a laissées passer ?

Je leur soumettrais aussi **un échantillon de résultats acceptés**, sans leur montrer le verdict du juge. Les désaccords permettraient de repérer les critères à préciser et les erreurs à intégrer aux prochains tests.

## Comment savoir si la correction tient ?

Une erreur découverte en production fournit un bon cas de test. Mais si l’équipe s’en sert pour mettre au point la correction, il lui faut d’autres cas pour vérifier que l’agent a progressé sur l’ensemble du problème.

Je retrouve ici le principe des scénarios réservés de StrongDM. Dans [mes travaux sur les agents de code](/articles/10-oracle-corriger-sans-apprendre-le-test/), je garde une partie des tests pour l’évaluation finale. L’agent ne les voit pas pendant qu’il travaille et je ne les utilise pas pour sélectionner sa meilleure proposition.

En production, je réserverais une partie des dossiers identifiés par les experts pour comparer les deux versions de l’agent. Je regarderais d’abord **les dossiers que l’ancienne version traitait correctement et sur lesquels la nouvelle se trompe**. Une hausse du score moyen peut masquer ces régressions.

## Jusqu’où remonte l’erreur ?

Une fois qu’un expert a identifié une faille dans les critères du juge, comment retrouver les décisions prises avec ces mêmes critères ?

C’est la question que j’explore dans mes travaux sur la [chaîne de preuves](/articles/workflow-chaine-de-preuves/). J’appelle *Evidence Plane* la partie du système qui relie chaque décision au résultat examiné, à la règle appliquée, à la version de l’évaluateur et à son verdict. Ces liens permettent de retrouver les dossiers concernés et de les réévaluer.

Pour mesurer les progrès d’une équipe, je suivrais deux indicateurs sur les régressions confirmées. **Quelle part l’équipe a-t-elle détectée avant les utilisateurs ? Quel délai s’est écoulé entre la première erreur retrouvée et sa détection ?**

{{< closing-question label="À poser en revue de production" >}}
Parmi les erreurs que vos utilisateurs vous ont signalées ces derniers mois, lesquelles sauriez-vous détecter aujourd’hui sans leur aide ?
{{< /closing-question >}}

## Sources

- LangChain, [*2027 State of Agent Engineering*](https://www.langchain.com/state-of-agent-engineering?report=2027).
- Anthropic, [*Demystifying evals for AI agents*](https://www.anthropic.com/research/demystifying-evals-for-ai-agents).
- Spotify Engineering, [*Background Coding Agents: Predictable Results Through Strong Feedback Loops*](https://www.engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3).
- Justin McCarthy, StrongDM, [*Software Factories and the Agentic Moment*](https://factory.strongdm.ai/).
- TLDR AI, [édition du 23 décembre 2026](https://ai.tldr.tech/p/2026-12-23-tldr-ai).
