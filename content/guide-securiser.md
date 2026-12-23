{
  "title": "Sécuriser",
  "layout": "guide",
  "url": "/parcours/securiser/",
  "key": "securiser",
  "question": "Que peut faire un agent quand il accède directement aux données ?",
  "description": "Alice demande à un agent de préparer une synthèse du dossier d’un patient. Dans son application, le bouton « Publier » n’apparaît qu’après la relecture du brouillon. L’agent, lui, peut appeler directement l’API de publication. S’il tente de publier avant la relecture, qu’est-ce qui l’en empêche ?",
  "exercise": "Suivez un dossier de la demande à la publication. Qui peut l’ouvrir ? Quels passages peuvent quitter l’organisation ? Qui relit la synthèse ? Pour chaque étape, identifiez le service qui peut bloquer l’action.",
  "steps": [
    {
      "article": "/articles/qui-donne-le-droit-d-agir-a-votre-agent-ia/02-interface-protegeait-le-workflow",
      "heading": "Le serveur vérifie-t-il que la relecture a eu lieu ?",
      "why": "L’agent dispose de deux outils indépendants. Il peut demander une relecture ou publier la synthèse. Si le serveur vérifie seulement qu’Alice a le droit de publier, il peut accepter une synthèse que personne n’a relue."
    },
    {
      "article": "/articles/qui-donne-le-droit-d-agir-a-votre-agent-ia/04-droits-agent-policy-intersection",
      "heading": "L’agent peut-il ouvrir le dossier d’un autre patient ?",
      "why": "Alice et l’agent sont autorisés à consulter les dossiers P-184 et P-991. Aujourd’hui, Alice demande à l’agent de résumer le dossier P-184. Si l’agent tente aussi d’ouvrir le dossier P-991, le serveur doit lui en refuser l’accès. Alice ne lui a confié aucune tâche concernant cet autre patient."
    },
    {
      "article": "/articles/quand-le-proxy-comprend-ce-qu-il-protege/01-un-proxy-ia-ne-protege-pas-encore-ce-qu-il-transporte",
      "heading": "L’agent peut-il envoyer le dossier à un modèle externe ?",
      "why": "L’agent a le droit de lire le dossier P-184. Qui décide si son contenu peut quitter l’hôpital ? La même question se pose dans l’industrie, où Nora veut faire résumer un dossier confidentiel. La passerelle de son entreprise vérifie que Nora peut utiliser le modèle. Que vérifie-t-elle sur le document lui-même ?"
    },
    {
      "article": "/articles/quand-le-proxy-comprend-ce-qu-il-protege/04-le-proxy-peut-pseudonymiser-un-secret-sans-format",
      "heading": "Quels détails la passerelle peut-elle masquer ?",
      "why": "Le dossier de Nora contient un secret industriel. Imaginons qu’elle demande au modèle de résumer les différences entre deux procédures. Et si les détails qui les distinguent étaient justement ceux que l’entreprise veut protéger ?"
    }
  ]
}
