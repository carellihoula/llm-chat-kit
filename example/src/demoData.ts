import type { AgentStep, ChatAgentOption, ChatMessage, PromptSuggestion } from "llm-chat-kit";

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "1",
    role: "assistant",
    content: `# Bienvenue sur le test de llm-chat-kit ! 🚀

Voici une démonstration complète des capacités du composant avec **LaTeX**, **Code Blocks**, **Tables** et **Streaming**.

### 1. Formules mathématiques LaTeX complexes (SGD & Adam)

a) **SGD (stochastique)** :
\\[ \\theta_{t+1}= \\theta_t - \\eta ,\\nabla_{\\theta}\\mathcal{L}_\\text{mini‑batch} \\]

b) **Adam (adaptatif)** :
\\[ \\begin{aligned} 
m_t &= \\beta_1 m_{t-1} + (1-\\beta_1) g_t \\\\ 
v_t &= \\beta_2 v_{t-1} + (1-\\beta_2) g_t^2 \\\\ 
\\hat{m}_t &= \\frac{m_t}{1-\\beta_1^t} \\\\ 
\\hat{v}_t &= \\frac{v_t}{1-\\beta_2^t} \\\\ 
\\theta_{t+1} &= \\theta_t - \\eta ,\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t}+\\epsilon} 
\\end{aligned} \\]

avec le gradient \\(g_t = \\nabla_{\\theta}\\mathcal{L}\\).

---

### 2. Code TypeScript avec Coloration & Copie

\`\`\`typescript
import { ChatMessageList, ChatInput } from "llm-chat-kit";
import "llm-chat-kit/styles.css";

export function AssistantView() {
  return (
    <div className="chat-container">
      <ChatMessageList messages={messages} />
      <ChatInput onSendMessage={handleSend} />
    </div>
  );
}
\`\`\`

---

### 3. Tableau GitHub Flavored Markdown

| Algorithme | Type | Vitesse de convergence | Paramètres clés |
| :--- | :--- | :--- | :--- |
| **SGD** | Gradient First-Order | Modérée | $\\eta$ (Learning rate) |
| **Adam** | Moment adaptatif | Très rapide | $\\beta_1, \\beta_2, \\epsilon$ |
| **RMSProp** | Moyenne glissante | Rapide | $\\alpha, \\epsilon$ |
`,
  },
];

export const AGENTS: ChatAgentOption[] = [
  {
    id: "math",
    name: "Math Tutor",
    description: "Explique les formules pas à pas, avec LaTeX.",
    model: "openai / gpt-4o",
  },
  {
    id: "coder",
    name: "Code Reviewer",
    description: "Relit le code et propose des corrections.",
    model: "anthropic / claude-sonnet",
  },
  {
    id: "data",
    name: "Data Analyst",
    description: "Interroge les tableurs et calcule des totaux exacts.",
    model: "gemini / gemini-3.5-flash",
  },
];

export const SUGGESTIONS: PromptSuggestion[] = [
  {
    title: "Formule de Taylor",
    subtitle: "Développement en série avec LaTeX",
    prompt: "Explique la formule de Taylor avec un exemple.",
  },
  {
    title: "Revue de code",
    subtitle: "Un bloc Python commenté",
    prompt: "Relis cette fonction Python et propose une version plus sûre.",
  },
];

/**
 * Builds the simulated reasoning and tool steps of a demo answer.
 *
 * Args:
 *     prompt (string): User message.
 *     phase ("thinking" | "tool" | "done"): Progress of the simulated run.
 *
 * Returns:
 *     AgentStep[]: Steps to show above the answer.
 */
export function demoSteps(prompt: string, phase: "thinking" | "tool" | "done"): AgentStep[] {
  const think: AgentStep = {
    id: "think",
    type: "think",
    name: "reasoning",
    status: phase === "thinking" ? "running" : "done",
    text: `L'utilisateur demande : « ${prompt} ». Je cherche d'abord dans les documents, puis je rédige une réponse avec une formule et un exemple de code.`,
  };
  if (phase === "thinking") return [think];
  return [
    think,
    {
      id: "search",
      type: "tool",
      name: "knowledge__search_documents",
      status: phase === "tool" ? "running" : "done",
      latencyMs: 840,
      arguments: { query: prompt, top_k: 3 },
      output: JSON.stringify({ hits: [{ file: "cours_analyse.pdf", page: 12, score: 0.82 }] }),
    },
  ];
}
