{
  "title": "Évaluer",
  "layout": "guide",
  "url": "/parcours/evaluer/",
  "key": "evaluer",
  "question": "Quand les tests passent, qu’a-t-on vraiment prouvé ?",
  "description": "Deux versions d’un agent de code passent le même banc d’essai. La seconde livre plus de correctifs. Avant de la déployer, il faut comprendre ce que le score récompense et si l’écart se reproduit.",
  "exercise": "Reprenez une tâche réussie. Écrivez un contre-exemple qui ferait échouer une correction superficielle, gardez-le hors de la boucle de travail et rejouez les deux versions à budget égal.",
  "steps": [
    {
      "article": "/articles/aucun-harnais-n-est-parfait/04-goodhart-dans-la-boucle",
      "heading": "Peut-on réussir sans corriger le bug ?",
      "why": "Commencez par un correctif qui renvoie les valeurs attendues pour les seuls exemples connus. Les tests passent. Quelle entrée nouvelle révélerait que le problème persiste ?"
    },
    {
      "article": "/articles/l-oracle/03-qui-verifie-oracle",
      "heading": "Qui valide le verdict ?",
      "why": "Le dispositif qui accepte ou rejette un correctif s’appelle ici l’oracle. S’il accepte parfois une mauvaise solution, multiplier les tentatives donne aussi davantage de chances à une erreur de passer."
    },
    {
      "article": "/articles/qwen-dsh-benchmark/10-oracle-corriger-sans-apprendre-le-test",
      "heading": "Quels tests montrer à l’agent ?",
      "why": "Un message d’échec aide l’agent à se corriger. Il lui apprend aussi ce que vous mesurez. Distinguez les tests qui guident le travail, ceux qui sélectionnent un correctif et les cas réservés au bilan final."
    },
    {
      "article": "/articles/qwen-dsh-benchmark/02-la-variance-l-ennemi-invisible",
      "heading": "Le gain se reproduit-il ?",
      "why": "Sur vingt tâches, un premier essai en réussit treize, contre huit et sept pour les deux références. Avant de créditer le nouveau mécanisme, comparez les mêmes tâches sur plusieurs passages et examinez les traces des écarts."
    }
  ]
}
