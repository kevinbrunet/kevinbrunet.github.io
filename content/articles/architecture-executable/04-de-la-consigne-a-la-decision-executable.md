---
title: "Comment la suppression d’une ligne a donné naissance à ai-locks"
slug: "de-la-consigne-a-la-decision-executable"
date: 2026-12-29
description: "J’avais demandé de corriger les avertissements à la source. Une ligne supprimée en a fait disparaître environ mille."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 4
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/04.fr.png"
draft: false
---

Dans le patch qui ramène le compteur à 254 avertissements, je trouve environ 260 vraies corrections. Puis j’ouvre `common.props`, un fichier de configuration partagé par les projets. L’agent a supprimé cette ligne.

```xml
<EnableTrimAnalyzer>true</EnableTrimAnalyzer>
```

Elle active l’analyseur de *trimming*. Quand .NET prépare une application plus légère, il peut retirer du code qui semble inutilisé. L’analyseur signale les endroits où ce retrait risque de casser l’application.

En désactivant l’analyse, l’agent a fait disparaître environ **1 000 avertissements**. Comment mesurer les progrès d’un essai à l’autre si l’agent peut modifier ce que je mesure ?

## Ce que j’avais écrit dans la consigne

J’avais interdit de masquer les avertissements avec `NoWarn` ou `#pragma`. J’avais même cité l’avertissement précis d’Entity Framework que plusieurs agents avaient ignoré. Je n’avais pas pensé à interdire la suppression de l’analyseur lui-même.

{{< callout variant="key" label="La règle à préserver" >}}
Je connaissais pourtant la décision à faire respecter. **Pendant la migration, l’analyseur doit rester actif pour que les incompatibilités restent visibles.**
{{< /callout >}}

J’ai écrit ai-locks pour pouvoir enregistrer cette décision avant le départ de l’agent. Dans ce cas, je lui indique le fragment de texte à préserver et la raison de cette protection. Après une écriture, ai-locks rétablit le fragment si nécessaire, en conservant les autres modifications quand il peut les séparer.

## Pourquoi expliquer ce que je viens d’annuler ?

Si je restaure la ligne en silence, l’agent continue à raisonner sur un fichier qu’il croit avoir modifié. Je lui renvoie donc ce que j’ai rétabli, pourquoi et comment me demander une exception.

J’applique aussi ce principe aux dossiers de migrations de base de données. Pendant le benchmark, j’avais vu un agent supprimer 56 fichiers et réécrire l’historique.

Au premier essai avec ai-locks, l’agent tente justement d’écrire dans un de ces dossiers. Et il a une excellente raison de le faire.

## Sources

- [Elsa, comparaison des patchs de migration](/data/architecture-executable/elsa-recapitulatif-essais.txt)
