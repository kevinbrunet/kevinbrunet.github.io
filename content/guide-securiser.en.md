{
  "title": "Secure",
  "layout": "guide",
  "url": "/en/paths/secure/",
  "key": "securiser",
  "question": "What can an agent do with direct access to data?",
  "description": "Alice asks an agent to draft a patient summary. In her application, the Publish button only appears after someone has reviewed the draft. The agent can call the publishing API directly. If it tries to publish before the review, what stops it?",
  "exercise": "Follow a file from the request to publication. Who can open it? Which passages may leave the organization? Who reviews the summary? For each decision, identify the service that can stop the action.",
  "steps": [
    {
      "article": "/articles/qui-donne-le-droit-d-agir-a-votre-agent-ia/02-interface-protegeait-le-workflow",
      "heading": "Does the server check that the review took place?",
      "why": "Alice is allowed to publish summaries. That tells us nothing about whether anyone has reviewed this particular draft. The first article examines what happens when the agent gets two independent tools, one to request a review and one to publish."
    },
    {
      "article": "/articles/qui-donne-le-droit-d-agir-a-votre-agent-ia/04-droits-agent-policy-intersection",
      "heading": "Can the agent open another patient’s record?",
      "why": "Alice asks the agent to summarize record P-184. The agent then requests access to record P-991. Even if both Alice and the agent normally have permission to read both records, the server must refuse. Alice asked the agent to work on P-184 alone."
    },
    {
      "article": "/articles/quand-le-proxy-comprend-ce-qu-il-protege/01-un-proxy-ia-ne-protege-pas-encore-ce-qu-il-transporte",
      "heading": "May the agent send the file to an external model?",
      "why": "The agent can read P-184. Who decides whether the contents may leave the hospital? Nora faces the same question when she asks for a summary of an industrial file. Her company’s gateway checks that she can use the model. What does it check about the document itself?"
    },
    {
      "article": "/articles/quand-le-proxy-comprend-ce-qu-il-protege/04-le-proxy-peut-pseudonymiser-un-secret-sans-format",
      "heading": "Which details can the gateway hide?",
      "why": "Nora’s file contains a trade secret. Suppose she wants the summary to highlight the differences between two procedures. What if the very details that distinguish them are confidential?"
    }
  ]
}
