{
  "title": "Build",
  "layout": "guide",
  "url": "/en/paths/build/",
  "key": "construire",
  "question": "How do you build a reliable system around a probabilistic model?",
  "description": "During a demo, the agent makes a mistake. You notice it and try again. In production, a 1% error rate means an average of 10 affected records per 1,000. In payroll, that could mean ten overpayments. In a hospital, an omission in a summary could put a patient at risk. Who will catch those errors before anyone acts on them?",
  "exercise": "In a test repository, interrupt a response after the first edit. Which file does the agent read again? Which action does it repeat? Which test confirms the fix?",
  "steps": [
    {
      "article": "/articles/aucun-harnais-n-est-parfait/01-un-agent-sans-harness",
      "heading": "Who catches a regression when the agent changes code?",
      "why": "The first article takes a coding agent as its example. During the demo, you might have run the tests yourself. Here the harness runs them after the agent makes a change. If a test fails, the agent gets the result and can revise its patch before trying again."
    },
    {
      "article": "/articles/acp-interface-manquante-des-agents/01-mcp-donne-des-outils-acp-donne-agent-utilisateur",
      "heading": "Who talks to whom?",
      "why": "You ask for a fix in your editor. The agent calls a tool to run the tests. These exchanges use different connections. ACP links the editor to the agent, while MCP connects the agent to its tools. Which parts can you keep if you switch agents?"
    },
    {
      "article": "/articles/qwen-dsh-benchmark/04-code-mode-un-outil-ne-suffit-pas",
      "heading": "Can the agent use the tool effectively?",
      "why": "Once the tools are connected, look at how the agent uses them. In the Qwen experiments it can write a program to batch actions. When does that extra step save time?"
    },
    {
      "article": "/articles/qwen-dsh-benchmark/07-reprendre-une-reponse-coupee",
      "heading": "What survives an interruption?",
      "why": "A half-written program has no effect if it never reaches the tool. Use traces to distinguish an interrupted response from a command that ran and a change already on disk."
    }
  ]
}
