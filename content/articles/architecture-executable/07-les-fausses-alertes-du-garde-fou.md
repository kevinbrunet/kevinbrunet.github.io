---
title: "Les 17 fausses alertes de mon garde-fou"
slug: "les-fausses-alertes-du-garde-fou"
date: 2026-12-29
description: "Ai-locks signale la disparition d’un test. À la lecture du fichier, je retrouve le test à sa place."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 7
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/07.fr.png"
draft: false
---

Pi peut lancer plusieurs outils en parallèle. Le premier termine son travail. Mon contrôle se déclenche. Au même instant, le second outil est en train de réécrire un fichier de tests.

Ai-locks lit le fichier entre deux écritures et signale qu’il manque un test. Quelques instants plus tard, le fichier est complet.

{{< pullquote >}}
J’ai demandé à l’agent de corriger un problème qui avait déjà disparu.
{{< /pullquote >}}

## À quel moment vérifier les fichiers ?

Ce décalage explique 14 des 17 fausses alertes. Dans ai-locks 0.5.1, je déplace la vérification à la fin de chaque lot d’appels parallèles. Je corrige aussi une règle trop large qui repérait le nom de l’analyseur jusque dans les commentaires.

Sur les 3 essais suivants, je ne relève aucune fausse alerte. Puis, au cours d’une autre campagne, un agent crée un test temporaire pour comprendre un problème et le supprime une fois son diagnostic terminé.

En une heure, mon outil lui signale **39 fois** que ce test manque.

## Qui décide qu’un test doit rester ?

Ma règle `keep` devait préserver les tests que j’avais confiés à l’agent. Mais sa référence évoluait avec les modifications du dépôt. En écrivant un brouillon, l’agent venait de se créer une obligation de le conserver.

Dans la version 0.5.2, je fixe la référence au dernier état que j’ai explicitement accepté ou, à défaut, à celui du début de l’essai. L’agent peut jeter ses brouillons.

Ces corrections m’ont obligé à préciser ce qu’un fichier devait contenir et à quel moment le lire. Pendant ce temps, un test me posait un problème tout différent. Il était bien présent, portait le bon nom et contenait toujours son assertion. **Il ne terminait jamais.**
