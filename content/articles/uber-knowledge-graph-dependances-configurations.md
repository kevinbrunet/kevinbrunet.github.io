---
title: "Chez Uber, rendre les dépendances visibles pour maîtriser les configurations"
seo_title: "Uber : un knowledge graph pour maîtriser les configurations"
slug: "uber-knowledge-graph-dependances-configurations"
date: 2026-11-27
description: "Le Config Knowledge Graph d’Uber relie des configurations dispersées. Une façon de vérifier leur cohérence et de donner aux ingénieurs et aux agents un contexte métier à explorer."
categories: ["Architecture logicielle", "Intelligence artificielle"]
tags: ["software-architecture"]
collection: "ARCHITECTURE"
cover: "/images/articles/uber-knowledge-graph-dependances-configurations.article.fr.png"
draft: false
---

Chez Uber, les conditions pour inscrire un chauffeur et lui attribuer des courses varient selon les pays, les régions, les villes et les offres. Les exigences locales s’accumulent : documents à fournir, vérifications à effectuer, véhicules admissibles, critères d’accès à un service. Une configuration adaptée à un marché ne peut pas simplement être reproduite partout.

Pour les équipes, la difficulté grandit avec chaque variante. Une même offre doit fonctionner dans des contextes différents, et chaque contexte doit rester cohérent à travers plusieurs services. Les spécificités locales se retrouvent dans les paramètres de l’inscription, de la vérification documentaire et de l’attribution des courses.

Lorsqu’une exigence change dans une ville pour une offre donnée, quelles configurations faut-il modifier ? Celle qui demande les documents ? Celle qui en extrait les informations ? Celle qui décide quels véhicules peuvent recevoir les courses ? Comment vérifier que les équipes ont bien traduit la même exigence dans leurs systèmes respectifs ?

Le [témoignage Uber publié par Neo4j](https://neo4j.com/customer-stories/uber/) décrit cette dispersion des configurations et ses conséquences. Pour en comprendre les effets, suivons le parcours côté équipes.

{{< callout variant="scene" label="Un parcours qui se contredit" >}}
Un chauffeur termine son inscription sans pouvoir recevoir les courses attendues. L’équipe chargée de l’inscription vérifie sa partie : les documents demandés ont été fournis et le véhicule satisfait ses critères. Le dossier peut être accepté.

L’équipe chargée de l’attribution des courses vérifie la sienne : le véhicule ne remplit pas les conditions des offres concernées. Il ne peut donc pas recevoir ces courses.

Les deux décisions sont conformes aux configurations de leurs services. Pourtant, l’entreprise vient d’accepter un chauffeur qui ne peut pas travailler dans les conditions attendues.
{{< /callout >}}

Où faut-il intervenir ? Demander un autre document ? Modifier les critères d’inscription ? Revoir ceux de l’attribution ?

Pour répondre, il faut reconstituer une règle métier répartie entre plusieurs systèmes. Quel service demande l’information ? Lequel la vérifie ? Lequel s’en sert pour décider ? Et si une équipe modifie son critère, comment savoir quelles autres configurations doivent évoluer avec lui ?

Pour rapprocher ces configurations dispersées, Uber a construit son **Config Knowledge Graph**, un graphe de connaissances décrivant leurs relations métier.

{{< thesis >}}
Rendre les dépendances explorables permet d’examiner la cohérence de décisions qui traversent plusieurs équipes. Cette connaissance devient aussi un contexte utilisable par les agents.
{{< /thesis >}}

## La cohérence du parcours appartient à plusieurs équipes

Une configuration paraît locale tant qu’on la regarde depuis le service qui la porte. Une équipe choisit les documents à demander. Une autre définit les critères d’éligibilité. Une troisième utilise les informations disponibles pour prendre sa décision.

Pour comprendre l’enjeu, imaginons qu’une offre exige de connaître une caractéristique du véhicule. Il faut demander un justificatif, en extraire la bonne information et appliquer un critère compatible avec les conditions d’inscription. Modifier l’un de ces éléments peut affecter les autres.

L’organisation doit donc répondre à une question supplémentaire : **ce que chaque équipe produit permet-il aux suivantes de faire leur travail ?**

Une vérification limitée au format d’un paramètre peut réussir alors que cette compatibilité a disparu. La difficulté se situe dans les relations entre les configurations. Tant qu’elles restent implicites, quelqu’un doit les reconstituer pour comprendre les conséquences d’un changement.

## Transformer les dépendances en connaissances utilisables

Uber représente des entités et des relations métier nommées. Une exigence documentaire ou la disponibilité d’une offre dans une ville devient un élément relié aux autres, que l’on peut retrouver et parcourir.

Une représentation simplifiée permet de comprendre l’apport, sans reproduire le schéma exact d’Uber :

```text
Une offre est disponible dans une ville.
Cette offre exige une condition d’éligibilité.
Vérifier cette condition nécessite une information.
Un document fournit cette information.
Le parcours d’inscription collecte ce document.
```

Les liens portent ici une signification. Distinguer « exige », « fournit » et « collecte » permet de rapprocher une obligation, une information et le moyen de l’obtenir.

On peut alors partir de l’offre pour retrouver ses exigences. On peut aussi partir d’un document pour examiner ce qui en dépend. Cette seconde lecture est précieuse lors d’une évolution : elle aide à poser la question de l’impact avant de modifier une configuration.

La valeur vient du travail qui rend ces questions formulables. Il faut identifier les bons objets, préciser leurs relations et conserver une représentation suffisamment fidèle aux systèmes concernés.

## Donner aux ingénieurs et aux agents un contexte à explorer

Uber expose son graphe par **MCP, Model Context Protocol**. Les ingénieurs et les modèles de langage peuvent ainsi l’interroger.

Pour comprendre l’intérêt, prenons une demande illustrative : « Quels documents faut-il pour cette offre dans cette ville ? » Une fois les exigences retrouvées, l’exploration peut continuer : « Quel parcours les collecte ? Que faudrait-il examiner si cette exigence change ? »

Le contexte utile se construit à mesure que la question se précise. Les relations explicites fournissent des points d’appui pour poursuivre la recherche et rapprocher des éléments détenus par différentes équipes.

C’est un enjeu important pour l’accès des agents au système d’information. Exposer une fonction permet de demander une opération. Exposer les dépendances aide aussi à comprendre les conditions dans lesquelles cette opération prend son sens. La qualité de l’assistance dépend alors de la connaissance métier rendue accessible autant que de la capacité du modèle.

## Contrôler ce qu’un changement rend incompatible

Le témoignage annonce **sept domaines intégrés et vingt-sept contrôles transverses**. Les changements proposés dans le graphe sont transactionnels, avec annulation si la validation échoue.

Une règle illustrative serait : le parcours d’inscription doit collecter les documents nécessaires aux exigences des offres auxquelles il donne accès.

L’énoncé est simple. Le vérifier demande de rapprocher les offres, leurs exigences et les documents collectés. Si un élément manque, une explication utile doit permettre de retrouver où la chaîne se rompt.

{{< pullquote >}}
Le graphe rend les dépendances accessibles. Les contrôles définissent les incompatibilités recherchées.
{{< /pullquote >}}

Leur association permet d’examiner une modification au regard d’autres configurations. Un verdict de cohérence reste lié aux règles vérifiées et aux données disponibles.

## Le changement de perspective précède le choix de la base

Uber utilise Neo4j AuraDB. Le témoignage présente la préparation automatique d’un ensemble de changements par des agents comme une perspective.

Ce que je retiens de cette expérience dépasse le nom du produit : regarder une configuration comme une décision dont les conséquences se propagent dans un réseau de dépendances.

Cette façon de penser oblige à rendre explicites des questions d’architecture : de quoi cette décision dépend-elle ? Qui en consomme le résultat ? Quelles conditions doivent rester vraies lorsqu’elle change ? Comment retrouver la raison d’un refus ?

Installer une base de graphes laisse ces questions entières si le modèle métier reste implicite. À l’inverse, les poser améliore déjà la manière de concevoir les contrôles, les interfaces et les responsabilités. Le choix technique vient ensuite soutenir les parcours nécessaires, à l’échelle et au coût attendus.

**La discipline de modélisation compte davantage que l’étiquette technologique : expliciter les dépendances, définir la cohérence et rendre leurs effets compréhensibles.** Elle permet de donner aux ingénieurs et aux agents les moyens de comprendre et de faire évoluer les règles partagées entre plusieurs services.

{{< closing-question label="La question à poser" >}}
Lorsqu’une règle métier change dans votre entreprise, pouvez-vous retrouver les configurations qui en dépendent et vérifier qu’elles restent compatibles ?
{{< /closing-question >}}

## Sources

- Neo4j, [Uber powers cross domain config validation with Neo4j Graph Intelligence](https://neo4j.com/customer-stories/uber/).
