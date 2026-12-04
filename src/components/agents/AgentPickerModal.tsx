import React, { useEffect, useMemo, useState } from "react";
import { Bot, Check, Plus, Search, X } from "lucide-react";
import { cn } from "../../utils";
import { ChatAgentOption } from "../../types";

export interface AgentPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  agents: ChatAgentOption[];
  activeAgentId?: string | null;
  onSelectAgent: (agent: ChatAgentOption) => void;
  /** Shows a "New agent" button when set. */
  onCreateAgent?: () => void;
  title?: string;
  description?: string;
}

/**
 * Keeps the agents whose name, description or model contains the query.
 *
 * Args:
 *     agents (ChatAgentOption[]): All agents.
 *     query (string): Search text.
 *
 * Returns:
 *     ChatAgentOption[]: Matching agents, all of them for an empty query.
 */
function filterAgents(agents: ChatAgentOption[], query: string): ChatAgentOption[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return agents;
  return agents.filter((agent) =>
    [agent.name, agent.description, agent.model].some((field) =>
      field?.toLowerCase().includes(needle)
    )
  );
}

/**
 * Searchable modal to pick the agent that drives the conversation.
 *
 * Args:
 *     isOpen (boolean): Whether the modal is shown.
 *     onClose (() => void): Closes the modal (overlay click, close button, Escape).
 *     agents (ChatAgentOption[]): Agents to list.
 *     activeAgentId (string | null, optional): Agent marked as selected.
 *     onSelectAgent ((agent: ChatAgentOption) => void): Receives the picked agent.
 *     onCreateAgent (() => void, optional): Shows a "New agent" button.
 *     title (string, optional): Modal title. Defaults to "Select an agent".
 *     description (string, optional): Text under the title.
 *
 * Returns:
 *     React.ReactElement | null: The modal, or nothing when closed.
 */
export const AgentPickerModal: React.FC<AgentPickerModalProps> = ({
  isOpen,
  onClose,
  agents,
  activeAgentId,
  onSelectAgent,
  onCreateAgent,
  title = "Select an agent",
  description = "Choose the agent that drives this conversation.",
}) => {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => filterAgents(agents, query), [agents, query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-700 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-700 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">{title}</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-400" />
            <input
              type="text"
              autoFocus
              placeholder="Search by name, role or model..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 rounded-md focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 placeholder:text-zinc-400"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
          {visible.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-400">No agent matches your search.</div>
          ) : (
            visible.map((agent) => {
              const isActive = agent.id === activeAgentId;
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => {
                    onSelectAgent(agent);
                    onClose();
                  }}
                  className={cn(
                    "w-full text-left p-3 rounded-md border transition-colors flex items-start gap-3 cursor-pointer",
                    isActive
                      ? "border-zinc-900 dark:border-zinc-100 ring-1 ring-zinc-900 dark:ring-zinc-100"
                      : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  )}
                >
                  <span className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shrink-0 mt-0.5">
                    {agent.icon ?? <Bot className="w-4 h-4" />}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {agent.name}
                    </span>
                    {agent.description && (
                      <span className="block text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2">
                        {agent.description}
                      </span>
                    )}
                    {agent.model && (
                      <span className="block mt-1 text-[10px] font-mono text-zinc-400 truncate">{agent.model}</span>
                    )}
                  </span>
                  {isActive && <Check className="w-4 h-4 text-zinc-900 dark:text-zinc-100 shrink-0" />}
                </button>
              );
            })
          )}
        </div>

        {onCreateAgent && (
          <div className="p-3 border-t border-zinc-200 dark:border-zinc-700 flex justify-end">
            <button
              type="button"
              onClick={onCreateAgent}
              className="flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New agent
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentPickerModal;
