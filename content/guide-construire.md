{
  "title": "Construire",
  "layout": "guide",
  "url": "/parcours/construire/",
  "key": "construire",
  "question": "Comment construire un système fiable avec un modèle probabiliste ?",
  "description": "En démo, l’agent se trompe. On s’en aperçoit et on relance. En production, un taux d’erreur de 1 % représente en moyenne 10 dossiers à corriger sur 1 000. En paie, cela peut représenter dix trop-perçus. À l’hôpital, une omission dans une synthèse peut mettre un patient en danger. Qui repérera ces erreurs à temps ?",
  "exercise": "Sur un dépôt de test, interrompez une réponse après la première modification. À la reprise, quel fichier l’agent relit-il ? Quelle action répète-t-il ? Quel test confirme que le correctif tient ?",
  "steps": [
    {
      "article": "/articles/aucun-harnais-n-est-parfait/01-un-agent-sans-harness",
      "heading": "Quand l’agent modifie le code, qui repère une régression ?",
      "why": "Le premier article prend l’exemple d’un agent de code. Pendant la démo, vous auriez peut-être lancé les tests vous-même. Ici, le harnais les exécute après une modification de l’agent. Si un test échoue, l’agent reçoit le résultat et peut corriger son code avant de réessayer."
    },
    {
      "article": "/articles/acp-interface-manquante-des-agents/01-mcp-donne-des-outils-acp-donne-agent-utilisateur",
      "heading": "Qui parle à qui ?",
      "why": "Vous demandez une correction dans votre éditeur. L’agent appelle un outil pour lancer les tests. Ces deux échanges passent par des interfaces différentes. ACP relie l’éditeur à l’agent et MCP relie l’agent à ses outils. Si vous changez d’agent, que pouvez-vous conserver ?"
    },
    {
      "article": "/articles/qwen-dsh-benchmark/04-code-mode-un-outil-ne-suffit-pas",
      "heading": "L’agent sait-il tirer parti de l’outil ?",
      "why": "Une fois les outils reliés, regardez comment l’agent s’en sert. Dans les essais avec Qwen, il sait écrire un programme pour regrouper ses actions. Quand ce détour lui fait-il gagner du temps ?"
    },
    {
      "article": "/articles/qwen-dsh-benchmark/07-reprendre-une-reponse-coupee",
      "heading": "Que reste-t-il après une coupure ?",
      "why": "Un programme à moitié écrit ne produit aucun effet s’il ne parvient jamais à l’outil. Revenez aux traces pour distinguer la réponse interrompue, la commande exécutée et la modification déjà présente sur disque."
    }
  ]
}
