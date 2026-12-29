---
title: "Bonus · Comment utiliser ai-locks dans VS Code"
slug: "ai-locks-vs-code"
date: 2026-12-29
description: "Je sélectionne un passage, je précise pourquoi il doit rester intact et je vérifie ce que l’agent peut encore modifier."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 10
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/10.fr.png"
draft: false
---

Sur Elsa, le projet .NET qui me sert de banc d’essai, j’ai demandé à un agent de corriger les avertissements de compilation. Il en a corrigé environ 260. Il en a aussi fait disparaître un millier en supprimant la ligne qui activait l’analyseur.

J’aurais pu verrouiller tout le fichier de configuration. Mais l’agent devait aussi pouvoir y travailler.

**Je voulais pouvoir sélectionner quelques mots dans VS Code, expliquer pourquoi ils devaient rester en place et laisser l’agent modifier le reste.** C’est le geste autour duquel j’ai construit ai-locks.

## 1. Brancher ai-locks sur l’agent

J’utilise deux extensions. Celle de **VS Code** me sert à définir les règles et à examiner les changements annulés. Celle de **pi**, l’outil qui permet au modèle de travailler dans mon dépôt, déclenche le contrôle et transmet le résultat au modèle.

Les deux font appel au même programme, `ai-locks`, que j’ai écrit en Go. Il utilise Git pour conserver une référence des fichiers.

Une fois Git et le programme installés, j’ouvre un terminal à la racine du projet. Pour mon environnement avec pi, je lance ces deux commandes.

```sh
ai-locks init
ai-locks install pi
```

La première crée le dossier `.ai-locks`. La seconde configure pi pour appeler ai-locks après les modifications. J’ai aussi prévu des adaptateurs pour Claude Code, Codex et Copilot.

Dans VS Code, j’installe l’extension ai-locks à partir de son fichier `.vsix`. Je peux ensuite poser mes règles directement dans l’éditeur.

## 2. Sélectionner le texte et écrire la raison

Prenons un exemple simplifié. Dans un fichier de projet, deux paquets NuGet portent le même attribut.

```xml
<PackageReference Include="OutilA"
    Version="1.0" PrivateAssets="all" />
<PackageReference Include="OutilB"
    Version="1.0" PrivateAssets="all" />
```

Je veux que l’agent puisse mettre à jour les deux paquets. Pour `OutilB`, j’ai une exigence supplémentaire. Ce paquet sert à construire ma bibliothèque et je veux éviter de l’imposer aux projets qui l’utilisent.

1. Je sélectionne uniquement `PrivateAssets="all"` dans la déclaration du second paquet. Je laisse la version en dehors de la sélection.
2. Dans le menu contextuel, je choisis de figer le texte sélectionné.
3. Je donne à la règle une portée permanente et je saisis la raison.

Voici le texte que j’associe à cette règle.

> OutilB sert uniquement à construire la bibliothèque. Les projets qui utilisent la bibliothèque ne doivent pas hériter de cette dépendance. Tu peux mettre à jour sa version.

**La sélection indique au moteur quoi restaurer. La raison indique au modèle comment poursuivre.** Je peux changer la formulation de la raison sans changer le résultat du contrôle.

## 3. Vérifier ce que l’agent va retrouver

Imaginons que l’agent passe `OutilB` en version 2 et modifie les deux attributs sur la même ligne.

```xml
Version="2.0" PrivateAssets="none" />
```

Une fois le contrôle terminé, le fichier contient cette ligne.

```xml
Version="2.0" PrivateAssets="all" />
```

Le passage en version 2 est conservé. Dans pi, le modèle reçoit avec le résultat de l’outil un message que je résume ainsi.

> J’ai rétabli `PrivateAssets="all"` pour OutilB. OutilB sert uniquement à construire la bibliothèque. Les projets qui utilisent la bibliothèque ne doivent pas hériter de cette dépendance. Tu peux mettre à jour sa version.
>
> Si tu dois aussi modifier cet attribut, explique pourquoi et demande une exception.

Pour essayer la règle moi-même, je peux aussi modifier le fichier, l’enregistrer sans accepter le changement comme nouvelle référence, puis lancer **« IA : Contrôler maintenant »** dans VS Code. J’obtiens la liste des changements qui seraient annulés, sans toucher au fichier.

## Comment ai-locks retrouve la bonne séquence

Revenons aux deux occurrences de `PrivateAssets="all"`. Si l’agent supprime celle d’`OutilB`, une recherche dans le fichier trouvera toujours celle d’`OutilA`. C’est exactement le piège dans lequel je suis tombé avec ma première vérification en intégration continue.

### Au moment où je pose la règle

L’extension transmet la ligne de ma sélection. En ligne de commande, si le texte apparaît plusieurs fois et que je n’ai pas précisé la ligne, ai-locks refuse de choisir à ma place et me demande d’utiliser `--line`.

La règle conserve le texte et jusqu’à 40 caractères de contexte de chaque côté. Le moteur enregistre la position du passage dans sa version de référence, conservée dans un dépôt Git privé sous `.ai-locks/git`.

### Quand le fichier change

Supposons que ma sélection commence à la ligne 24. L’agent insère cinq lignes en tête du fichier. Le passage protégé commence maintenant à la ligne 29.

Ai-locks compare la version de référence et le fichier modifié. Il repère l’insertion et décale la position de la sélection de cinq lignes. **Il suit l’occurrence que j’ai désignée, même si le même texte existe ailleurs.**

Quand une modification touche la ligne protégée, le moteur affine la comparaison au caractère près. C’est ce qui lui permet de conserver `Version="2.0"` juste à côté de l’attribut restauré.

Si le bloc a été entièrement réécrit et que le moteur ne parvient plus à séparer les changements, il restaure le bloc et le signale. Il relit ensuite le fichier pour vérifier les zones protégées. Si cette vérification échoue, il rétablit le fichier de référence complet.

### Et si les deux lignes sont identiques ?

Dans l’exemple de départ, les lignes qui portent la version sont strictement identiques. Imaginons maintenant deux lignes identiques **côte à côte**, dont une seule est figée. L’agent en supprime une. Laquelle ?

Le fichier final ne permet pas de le savoir. Deux comparaisons sont possibles. Si l’une explique le résultat en supprimant la ligne libre, ai-locks la retient. J’évite ainsi de restaurer une ligne que l’agent avait le droit de supprimer.

## 4. Choisir la protection adaptée dans VS Code

Sur Elsa, j’ai utilisé plusieurs niveaux de protection dans le même dépôt.

- **Une sélection.** Dans `common.props`, je fige les réglages de l’analyseur, de la gestion des valeurs nulles et de la version du langage. L’agent peut modifier le reste du fichier.
- **Un fichier.** Dans l’explorateur de VS Code, je fais un clic droit sur `.editorconfig` pour le figer en entier. Il contient les règles d’analyse du projet.
- **Un dossier.** Je peux régler séparément la création, la modification et la suppression. Dans les 15 dossiers de migrations, j’interdis les trois pour préserver l’historique des bases.
- **Un ensemble de fichiers.** Je peux saisir un motif comme `src/**/*.csproj`. L’extension affiche les fichiers concernés pendant la saisie. Je vois tout de suite si ma règle dépasse le périmètre prévu.

La barre d’état indique la tâche active. Je peux y changer de tâche pour passer d’une intervention à l’autre. Une règle de tâche vaut pour cette intervention. Une règle permanente reste prioritaire, même si j’autorise temporairement la modification de tout le dossier.

### Quand le contenu peut changer de place

Je ne vais pas figer le corps de chaque test alors que l’agent doit justement l’adapter à une nouvelle API. J’ai ajouté deux règles qui s’appliquent à des motifs dans le contenu des fichiers.

Avec `keep`, je demande que chaque nom de test existant reste présent parmi les fichiers couverts. Le test peut changer de fichier. Si son nom disparaît, ai-locks me le signale sans recopier une ancienne implémentation.

Avec `forbid`, je peux interdire l’ajout de directives qui masquent des avertissements. Les exceptions déjà présentes dans le dépôt peuvent rester en place, même si elles changent de ligne. Une nouvelle directive interdite est retirée.

## 5. Examiner une annulation et faire évoluer la règle

Dans le panneau **« Périmètre IA »**, je retrouve les règles et les annulations récentes. J’ouvre la comparaison pour voir ce que l’agent avait écrit et ce qu’ai-locks a remis.

Si j’ai figé quatre lignes et que l’agent doit pouvoir modifier les deux du milieu, je les sélectionne et je choisis de libérer **« seulement la sélection »**. L’extension crée deux règles pour les portions qui restent protégées. Toutes deux conservent la raison et la portée d’origine.

Si je change moi-même une valeur protégée, l’extension me propose d’accepter ma modification à l’enregistrement. En ligne de commande, je peux aussi utiliser `ai-locks accept`.

Cette distinction m’a coûté 39 fausses alertes. L’agent avait écrit un test temporaire pour comprendre un problème, puis l’avait supprimé. Entre les deux, mon outil avait intégré ce brouillon à la liste des tests à conserver.

Depuis, je distingue la référence courante, qui permet de suivre le texte au fil des modifications, et la référence de `keep`, qui correspond à ma dernière acceptation explicite ou, à défaut, au début de la tâche.

## Ce que l’agent peut encore faire

Ai-locks intervient **après l’écriture**. Quand pi lance plusieurs outils en parallèle, j’attends que le dernier ait terminé avant de contrôler les fichiers. Un programme peut donc lire une modification avant sa restauration.

Sur Elsa, c’est aussi ce qui a permis à l’agent de se servir du générateur de migrations pour enquêter. La commande a modifié un fichier existant et en a créé deux. Ai-locks a restauré le premier et déplacé les deux nouveaux en quarantaine. L’agent a lu les opérations proposées et corrigé le modèle C#.

Avant le commit final, je vérifie encore le résultat par rapport au commit de départ, je compile et j’exécute les tests. La présence d’un nom de test ne me dit rien sur la qualité de son assertion.

Au dernier essai sur Elsa, ai-locks est intervenu huit fois dans les dossiers de migrations. Les 96 tests passaient et l’historique des bases était intact.

**J’ai pu laisser l’agent générer des migrations pour enquêter, sans avoir à en accepter une seule.**
