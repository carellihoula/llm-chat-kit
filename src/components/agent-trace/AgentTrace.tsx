import React, { useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../../utils";
import { AgentStep } from "../../types";
import { ThinkStep, ToolStep } from "./TraceSteps";

interface AgentTraceProps {
  steps?: AgentStep[];
  isStreaming?: boolean;
  /** Starts expanded instead of collapsed behind the toggle. Defaults to false. */
  defaultOpen?: boolean;
  /** Shows reasoning ("think") steps. Defaults to true. */
  showReasoning?: boolean;
  /** Shows tool call steps. Defaults to true. */
  showTools?: boolean;
  className?: string;
}

/**
 * Timeline of an agent's reasoning blocks and tool calls, shown above its answer.
 *
 * The timeline stays collapsed behind a toggle, except while a step is running so the user
 * can follow the agent live. Each step expands on its own to reveal reasoning text or tool
 * input and output.
 *
 * Args:
 *     steps (AgentStep[], optional): Steps of the agent run.
 *     isStreaming (boolean, optional): Whether the answer is still streaming.
 *     defaultOpen (boolean, optional): Starts expanded. Defaults to false.
 *     showReasoning (boolean, optional): Shows reasoning steps. Defaults to true.
 *     showTools (boolean, optional): Shows tool call steps. Defaults to true.
 *     className (string, optional): Supplementary wrapper CSS classes.
 *
 * Returns:
 *     React.ReactElement | null: The timeline, or nothing when no visible step remains.
 */
export const AgentTrace: React.FC<AgentTraceProps> = ({
  steps,
  isStreaming = false,
  defaultOpen = false,
  showReasoning = true,
  showTools = true,
  className,
}) => {
  const [traceOpen, setTraceOpen] = useState(defaultOpen);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  // [Visibility] Hidden kinds are dropped before rendering, so the toggle disappears with them
  const visibleSteps = (steps ?? []).filter((step) =>
    step.type === "think" ? showReasoning : showTools
  );
  if (visibleSteps.length === 0) return null;

  const hasRunning = visibleSteps.some((step) => step.status === "running");
  const isExpanded = traceOpen || (isStreaming && hasRunning);
  const label = isExpanded ? "Hide reasoning and tools" : "Show reasoning and tools";

  const toggleStep = (key: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className={cn("mb-2", className)}>
      <button
        type="button"
        onClick={() => setTraceOpen((prev) => !prev)}
        aria-expanded={isExpanded}
        aria-label={label}
        title={label}
        className="mb-2 inline-grid place-items-center w-7 h-7 border border-zinc-200 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
      >
        <ChevronRight className={cn("w-4 h-4 transition-transform duration-150", isExpanded && "rotate-90")} />
      </button>

      {isExpanded && (
        <div>
          {visibleSteps.map((step, idx) => {
            const key = step.id ?? `${step.name}-${idx}`;
            const Step = step.type === "think" ? ThinkStep : ToolStep;
            return (
              <Step
                key={key}
                step={step}
                isLast={idx === visibleSteps.length - 1}
                isOpen={expandedIds.has(key)}
                isStreaming={isStreaming}
                onToggle={() => toggleStep(key)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AgentTrace;
