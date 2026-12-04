---
title: "Qwen local : ce que les essais ont changé"
seo_title: "Benchmark Qwen local : harness, contexte, cache KV et oracle"
description: "Dix épisodes sur 20 tâches DeepSWE pour comprendre ce que le harness, le contexte, les outils et le serveur changent dans le travail d’un modèle local."
weight: 9
draft: false
---

Un modèle local, une RTX 5090 et 20 tâches de développement dans de vrais dépôts logiciels. J’ai comparé dsh et Qwen Code, puis fait varier le contexte, les outils, la planification, la reprise après coupure et les réglages du serveur.

Ces dix épisodes suivent les expériences dans leur ordre d’explication : le protocole, la variance, le contexte, le Code Mode, la planification, le prompt, la reprise, le cache KV q4, MTP et le rôle de l’oracle.

Les scores sont accompagnés des budgets, des observations et des limites de chaque comparaison. Une hausse de réussite n’établit pas à elle seule un gain du mécanisme testé. Le fil de la série est de comprendre ce qui a réellement permis au travail d’avancer.
