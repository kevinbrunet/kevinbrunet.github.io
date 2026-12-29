---
title: "Qui protège les contrôles de Roslyn ?"
slug: "ai-locks-et-roslyn"
date: 2026-12-29
description: "J’interdis les attributs de suppression. Dans un des patchs, je retrouve le numéro du diagnostic que je viens d’ajouter."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 6
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/06.fr.png"
draft: false
---

Pour repérer les attributs de suppression, je pourrais chercher leur nom dans chaque ligne du patch. Mais le compilateur C# sait déjà reconnaître un attribut, même si le développeur écrit son nom de plusieurs façons.

J’utilise donc **Roslyn**, la plateforme de compilation de C#, avec l’analyseur `BannedApiAnalyzers`. J’inscris les attributs interdits dans `BannedSymbols.txt`. Si le code en utilise un, le compilateur émet le diagnostic `RS0030`.

Lors d’un essai, l’agent ajoute cette ligne.

```xml
<NoWarn>$(NoWarn);RS0030</NoWarn>
```

{{< callout variant="alert" label="Effet de cette ligne" >}}
Elle demande au compilateur de faire taire le contrôle que je viens d’ajouter.
{{< /callout >}}

## Ce que j’ajoute à ai-locks

Roslyn sait reconnaître l’attribut dans le code. Je confie à ai-locks la protection de la configuration de Roslyn et de la liste des symboles interdits.

Avec la version 0.5, j’ajoute deux règles qui me permettent de laisser les fichiers ouverts aux modifications.

- `forbid` refuse les nouvelles lignes qui masquent des avertissements. Les exceptions déjà présentes dans le dépôt restent en place.
- `keep` signale la disparition d’un nom de test existant. L’agent peut toujours adapter le test à une nouvelle API. Je dois encore relire son contenu pour vérifier ce qu’il démontre.

## Toujours deux réussites sur trois

Dans les trois nouveaux patchs, je ne trouve **aucune suppression d’avertissement et aucun test renommé**. Comme dans les deux campagnes précédentes, j’obtiens 2 réussites sur 3. Une régression dans Rebus, le composant de messagerie, fait échouer 33 tests.

J’ai aussi commencé à relire ce que mon outil disait au modèle. Par 17 fois, il lui a signalé un problème qui n’existait pas.
