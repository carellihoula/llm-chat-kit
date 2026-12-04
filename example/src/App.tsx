import React, { useRef, useState } from "react";
import {
  AgentPickerModal,
  ChatAttachment,
  ChatInput,
  ChatMessage,
  ChatMessageList,
  PromptSuggestions,
  ReasoningEffort,
} from "llm-chat-kit";
import { AGENTS, INITIAL_MESSAGES, SUGGESTIONS, demoSteps } from "./demoData";

/**
 * Builds the simulated streamed answer of the demo.
 *
 * Args:
 *     content (string): User message.
 *     effort (ReasoningEffort): Selected reasoning effort.
 *
 * Returns:
 *     string: Markdown answer.
 */
function demoAnswer(content: string, effort: ReasoningEffort): string {
  return `Merci pour votre message : "${content}" ! (effort de raisonnement : **${effort}**)

Voici un calcul généré en streaming :
$$f(x) = \\sum_{k=0}^{\\infty} \\frac{f^{(k)}(a)}{k!} (x - a)^k$$

Et un bloc de code en direct :
\`\`\`python
def evaluate_math(expression: str) -> float:
    # Calcul instantané
    return eval(expression)
\`\`\`

Tout fonctionne à merveille dans ce nouveau projet externe !`;
}

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [isStreaming, setIsStreaming] = useState(false);
  const [agentId, setAgentId] = useState(AGENTS[0].id);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [effort, setEffort] = useState<ReasoningEffort>("medium");
  const [pending, setPending] = useState<ChatAttachment[]>([]);
  const [showReasoning, setShowReasoning] = useState(true);
  const [showTools, setShowTools] = useState(true);
  const timers = useRef<number[]>([]);
  const activeAgent = AGENTS.find((agent) => agent.id === agentId);

  const updateMessage = (id: string, patch: Partial<ChatMessage>) =>
    setMessages((prev) => prev.map((msg) => (msg.id === id ? { ...msg, ...patch } : msg)));

  const stop = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    setIsStreaming(false);
  };

  // [Demo] Files stay in the browser: object URLs serve as image previews, nothing is uploaded
  const attachFiles = (files: File[]) =>
    setPending((prev) => [
      ...prev,
      ...files.map((file) => ({
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
        filename: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
        previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      })),
    ]);

  const handleSendMessage = (content: string) => {
    const userMessage: ChatMessage = { id: String(Date.now()), role: "user", content, attachments: pending };
    const botId = String(Date.now() + 1);
    setMessages((prev) => [...prev, userMessage, { id: botId, role: "assistant", content: "", steps: demoSteps(content, "thinking") }]);
    setPending([]);
    setIsStreaming(true);

    // [Demo] Simulated run: reasoning, then a tool call, then the streamed answer
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    later(1200, () => updateMessage(botId, { steps: demoSteps(content, "tool") }));
    later(2200, () => {
      updateMessage(botId, { steps: demoSteps(content, "done") });
      const fullText = demoAnswer(content, effort);
      for (let index = 6; index <= fullText.length + 6; index += 6) {
        later((index / 6) * 30, () => {
          updateMessage(botId, { content: fullText.slice(0, index) });
          if (index >= fullText.length) setIsStreaming(false);
        });
      }
    });
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Top Navbar */}
      <header className="h-14 border-b border-zinc-200 px-6 flex items-center justify-between shrink-0 bg-white">
        <div className="flex items-center gap-2.5">
          <span className="font-semibold text-sm tracking-tight text-zinc-900">llm-chat-kit</span>
          <span className="text-[11px] font-medium bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
            Live Demo
          </span>
        </div>
        <div className="flex items-center gap-4">
          {/* [Demo] Trace visibility switches */}
          <label className="flex items-center gap-1.5 text-xs text-zinc-600 cursor-pointer">
            <input type="checkbox" checked={showReasoning} onChange={(e) => setShowReasoning(e.target.checked)} />
            Reasoning
          </label>
          <label className="flex items-center gap-1.5 text-xs text-zinc-600 cursor-pointer">
            <input type="checkbox" checked={showTools} onChange={(e) => setShowTools(e.target.checked)} />
            Tools
          </label>
          <button
            type="button"
            onClick={() => setMessages([])}
            className="text-xs text-zinc-500 hover:text-zinc-900 transition-colors font-medium cursor-pointer"
          >
            New chat
          </button>
          <a
            href="https://github.com/carellihoula/llm-chat-kit"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-zinc-500 hover:text-zinc-900 transition-colors font-medium"
          >
            GitHub ↗
          </a>
        </div>
      </header>

      {/* Main Conversation Container */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <ChatMessageList
          messages={messages}
          isStreaming={isStreaming}
          showReasoning={showReasoning}
          showTools={showTools}
          traceDefaultOpen
          onRetry={(index) => console.log("Retry message at index:", index)}
          onFeedback={(index, feedback) => console.log("Feedback", index, feedback)}
          emptyState={
            <PromptSuggestions
              suggestions={SUGGESTIONS}
              onSelectPrompt={handleSendMessage}
              description="Essayez les pièces jointes, le sélecteur d'agent et l'effort de raisonnement."
            />
          }
        />
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isStreaming}
          onStopStreaming={stop}
          placeholder="Posez une question ou demandez une formule LaTeX..."
          pendingAttachments={pending}
          onAttachFiles={attachFiles}
          onRemoveAttachment={(id) => setPending((prev) => prev.filter((file) => file.id !== id))}
          onOpenAgentPicker={() => setIsPickerOpen(true)}
          activeAgentName={activeAgent?.name}
          reasoningEffort={effort}
          onReasoningEffortChange={setEffort}
          disclaimer="Les réponses de cette démo sont simulées."
        />
      </main>

      <AgentPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        agents={AGENTS}
        activeAgentId={agentId}
        onSelectAgent={(agent) => setAgentId(agent.id)}
      />
    </div>
  );
}
