{
  "title": "Evaluate",
  "layout": "guide",
  "url": "/en/paths/evaluate/",
  "key": "evaluer",
  "question": "What did the passing tests actually prove?",
  "description": "Two versions of a coding agent run the same benchmark. The second delivers more patches. Before deploying it, find out what the score rewards and whether the difference holds up.",
  "exercise": "Take a solved task. Write a counterexample that would expose a superficial fix, keep it out of the working loop and rerun both versions with the same budget.",
  "steps": [
    {
      "article": "/articles/aucun-harnais-n-est-parfait/04-goodhart-dans-la-boucle",
      "heading": "Can the agent pass without fixing the bug?",
      "why": "Start with a patch that returns the expected values for the known examples alone. The tests pass. Which new input would reveal that the bug remains?"
    },
    {
      "article": "/articles/l-oracle/03-qui-verifie-oracle",
      "heading": "Who checks the verdict?",
      "why": "The check that accepts or rejects a patch is called the oracle. If it sometimes accepts a bad solution, more attempts also give mistakes more chances to slip through."
    },
    {
      "article": "/articles/qwen-dsh-benchmark/10-oracle-corriger-sans-apprendre-le-test",
      "heading": "Which tests should the agent see?",
      "why": "A failure message helps the agent improve its patch. It also reveals what you measure. Separate tests that guide the work from those that select a patch and cases reserved for final evaluation."
    },
    {
      "article": "/articles/qwen-dsh-benchmark/02-la-variance-l-ennemi-invisible",
      "heading": "Does the gain hold up?",
      "why": "On twenty tasks, one run solves thirteen against eight and seven for the two baseline runs. Before crediting the new mechanism, compare the same tasks across repeated runs and inspect the traces where outcomes differ."
    }
  ]
}
