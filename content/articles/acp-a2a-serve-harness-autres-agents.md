---
title: "Avec A2A Serve, un agent ACP devient accessible aux autres agents"
seo_title: "ACP et A2A : A2A Serve ouvre les harness aux autres agents"
slug: "acp-a2a-serve-harness-autres-agents"
date: 2026-11-27
description: "A2A Serve relie les agents compatibles ACP à l'écosystème A2A. Un même harness peut ainsi servir un utilisateur et recevoir du travail délégué par un autre agent."
categories: ["Intelligence artificielle", "Architecture logicielle"]
tags: ["agent-protocols", "ai-systems-harness-engineering"]
collection: "ARCHITECTURE"
cover: "/images/articles/acp-a2a-serve.fr.png"
draft: false
---

{{< callout variant="scene" label="Point de départ" >}}
Vous utilisez un agent depuis votre éditeur. Il connaît votre projet, dispose de ses outils et sait demander une autorisation avant d'agir. Vous aimeriez maintenant qu'un autre agent puisse lui confier une tâche.

[A2A Serve](https://github.com/a2aproject/a2a-serve) construit ce passage : il pilote un agent compatible ACP et l'expose à travers A2A.
{{< /callout >}}

Dans la série [ACP, l'interface manquante des agents]({{< relref "/series/acp-interface-manquante-des-agents" >}}), nous avons défendu une idée : le harness porte la manière de travailler, tandis que l'interface peut changer. Notre [article sur le TCK]({{< relref "/articles/acp-tck-conformite-protocole.md" >}}) montrait comment ACP se donne les moyens de fiabiliser ce contrat.

Avec A2A Serve, une autre possibilité prend forme : rendre ce même harness accessible à des agents qui lui délèguent du travail.

{{< thesis >}}
Un harness utile à un utilisateur peut aussi devenir une capacité mobilisable par d'autres agents.
{{< /thesis >}}

## Une passerelle entre deux façons de travailler

ACP organise une session interactive. Le client envoie une demande, reçoit la progression, affiche les actions et répond aux demandes de permission. Ce client peut être un éditeur ou un programme qui pilote l'agent.

A2A organise la délégation à un agent indépendant. Il permet de découvrir ses capacités et de lui confier une tâche dont il prend en charge l'exécution. La [documentation ACP](https://agentclientprotocol.com/get-started/related-protocols) distingue ces deux modèles d'interaction.

[A2A Serve les relie](https://a2aproject.github.io/a2a-serve/advanced/architecture/). Côté réseau, il reçoit les échanges A2A. Côté exécution, il dialogue avec l'agent par ACP et traduit les mises à jour de la session en mises à jour de la tâche.

```text
Agent demandeur → A2A → A2A Serve → ACP → Agent exécutant
```

Le rapprochement se concrétise donc par un adaptateur entre les deux protocoles. Un agent déjà compatible ACP peut rejoindre un échange A2A sans que son équipe reconstruise tout son moteur d'exécution.

## Réutiliser un harness plutôt que reconstruire un spécialiste

Imaginons un agent chargé de préparer une livraison logicielle. Il repère une documentation à mettre à jour et délègue cette tâche à un agent spécialisé dans le dépôt concerné.

Ce spécialiste possède déjà ses instructions, ses outils et ses contrôles. Jusqu'ici, un développeur le sollicitait depuis son interface. Avec une passerelle A2A Serve, il peut aussi recevoir le travail d'un agent coordinateur. Ce scénario illustre l'architecture rendue possible par le projet.

L'intérêt est de réutiliser la capacité qui existe déjà. L'équipe peut faire évoluer ses instructions et ses vérifications dans le harness, puis les retrouver quel que soit le point d'entrée configuré.

Pour l'entreprise, cela prolonge la séparation entre interface, harness et modèle. Une capacité développée pour assister un collaborateur peut progressivement trouver sa place dans un processus plus large, où plusieurs agents se répartissent le travail.

## Conserver le contrôle quand le demandeur change

A2A Serve prévoit l'identification des appelants, l'exécution en environnement isolé et le relais des demandes d'approbation. Déléguer une tâche peut donc conserver une étape de décision humaine lorsque l'agent veut effectuer une action soumise à validation.

Le projet est encore en développement avant sa version 1.0, mais il fournit déjà une mise en œuvre concrète de cette articulation entre ACP et A2A. Pour une équipe, l'étape suivante consiste à choisir quelle capacité exposer, à qui et avec quelles autorisations.

{{< closing-question label="À retenir" >}}
ACP rend le harness accessible depuis plusieurs interfaces. A2A Serve étend cette ouverture aux autres agents. La valeur accumulée dans les instructions, les outils et les contrôles peut ainsi servir au-delà de la conversation où elle est née.
{{< /closing-question >}}

---

## Sources

- Agent2Agent Project, [A2A Serve : présentation du projet](https://github.com/a2aproject/a2a-serve).
- A2A Serve, [architecture de la passerelle ACP vers A2A](https://a2aproject.github.io/a2a-serve/advanced/architecture/).
- Agent Client Protocol, [relations entre ACP et les autres protocoles](https://agentclientprotocol.com/get-started/related-protocols).
