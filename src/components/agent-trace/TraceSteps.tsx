import React from "react";
import { Check, ChevronRight, Loader2, Sparkles, Wrench, X } from "lucide-react";
import { cn } from "../../utils";
import { AgentStep } from "../../types";
import { JsonCodeBlock } from "./JsonCodeBlock";

interface StepProps {
  step: AgentStep;
  isLast: boolean;
  isOpen: boolean;
  isStreaming: boolean;
  onToggle: () => void;
}

/**
 * Formats a step duration.
 *
 * Args:
 *     ms (number, optional): Duration in milliseconds.
 *
 * Returns:
 *     string: "850 ms", "1.2 s", or an empty string when unknown.
 */
function formatDuration(ms?: number): string {
  if (ms === undefined || ms === null) return "";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(1)} s`;
}

/**
 * Splits "server__function" tool names into a server badge and a function name.
 *
 * Args:
 *     fullName (string): Tool name.
 *
 * Returns:
 *     { server: string; fn: string }: Server ("builtin" when absent) and function.
 */
function splitToolName(fullName: string): { server: string; fn: string } {
  const sepIdx = fullName.indexOf("__");
  if (sepIdx > 0) return { server: fullName.slice(0, sepIdx), fn: fullName.slice(sepIdx + 2) };
  return { server: "builtin", fn: fullName };
}

/**
 * Renders tool arguments on one line for the collapsed card.
 *
 * Args:
 *     args (Record<string, unknown>, optional): Tool arguments.
 *
 * Returns:
 *     string: "key: value" pairs separated by commas.
 */
function formatInlineArgs(args?: Record<string, unknown>): string {
  if (!args) return "";
  return Object.entries(args)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join(", ");
}

/**
 * Vertical rail and round marker shared by every step.
 *
 * Args:
 *     isLast (boolean): Hides the rail under the last step.
 *     tone (string): Marker classes for its state.
 *     icon (React.ReactNode): Marker icon.
 *     children (React.ReactNode): Step content.
 *
 * Returns:
 *     React.ReactElement: Step row.
 */
const StepRow: React.FC<{ isLast: boolean; tone: string; icon: React.ReactNode; children: React.ReactNode }> = ({
  isLast,
  tone,
  icon,
  children,
}) => (
  <div className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-3 pb-3">
    {!isLast && <span className="absolute left-[11.5px] top-6 bottom-0 w-px bg-zinc-200 dark:bg-zinc-700" />}
    <span className={cn("relative z-10 grid place-items-center w-6 h-6 rounded-full border bg-white dark:bg-zinc-900", tone)}>
      {icon}
    </span>
    <div className="min-w-0">{children}</div>
  </div>
);

const RUNNING_TONE = "border-blue-600 text-blue-600 ring-3 ring-blue-500/20";

/**
 * Reasoning ("think") step: collapsible text, kept open while the model is still thinking.
 *
 * Args:
 *     step (AgentStep): Reasoning step.
 *     isLast (boolean): Whether it is the last step.
 *     isOpen (boolean): Whether the user expanded it.
 *     isStreaming (boolean): Whether the answer is still streaming.
 *     onToggle (() => void): Expands or collapses it.
 *
 * Returns:
 *     React.ReactElement: Reasoning row.
 */
export const ThinkStep: React.FC<StepProps> = ({ step, isLast, isOpen, isStreaming, onToggle }) => {
  const isRunning = isStreaming && step.status === "running";
  const open = isOpen || isRunning;
  return (
    <StepRow
      isLast={isLast}
      tone={isRunning ? RUNNING_TONE : "border-zinc-200 dark:border-zinc-700 text-zinc-500"}
      icon={<Sparkles className="w-3 h-3" />}
    >
      <button
        type="button"
        disabled={isRunning}
        onClick={onToggle}
        aria-expanded={open}
        className="flex items-center gap-2 w-full h-6 text-left group disabled:cursor-default cursor-pointer"
      >
        <ChevronRight className={cn("w-3 h-3 text-zinc-400 transition-transform shrink-0", open && "rotate-90")} />
        <span className="text-[13px] font-medium text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-zinc-100">
          {isRunning ? "Thinking..." : "Reasoning"}
        </span>
        {!open && step.text && <span className="text-xs text-zinc-400 truncate flex-1">{step.text}</span>}
      </button>
      {open && step.text && (
        <p className="mt-1.5 pl-3 border-l-2 border-zinc-200 dark:border-zinc-700 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300 whitespace-pre-wrap">
          {step.text}
          {isRunning && <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-blue-600 animate-pulse" />}
        </p>
      )}
    </StepRow>
  );
};

/**
 * Tool call step: server badge, function, inline arguments, status and duration; expands to
 * show the full input and output.
 *
 * Args:
 *     step (AgentStep): Tool step.
 *     isLast (boolean): Whether it is the last step.
 *     isOpen (boolean): Whether the user expanded it.
 *     isStreaming (boolean): Unused for tools; kept for a uniform step signature.
 *     onToggle (() => void): Expands or collapses it.
 *
 * Returns:
 *     React.ReactElement: Tool call row.
 */
export const ToolStep: React.FC<StepProps> = ({ step, isLast, isOpen, onToggle }) => {
  const isRunning = step.status === "running";
  const isError = step.status === "error";
  const { server, fn } = splitToolName(step.name);
  const inlineArgs = formatInlineArgs(step.arguments);
  const tone = isRunning
    ? RUNNING_TONE
    : isError
      ? "border-transparent bg-red-50 text-red-600"
      : "border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200";

  return (
    <StepRow isLast={isLast} tone={tone} icon={<Wrench className="w-3 h-3" />}>
      <div className="border border-zinc-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 overflow-hidden">
        <button
          type="button"
          disabled={isRunning}
          onClick={onToggle}
          aria-expanded={isOpen}
          className="flex items-center gap-2 w-full min-h-9 px-2.5 py-1.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:cursor-default cursor-pointer transition-colors"
        >
          <ChevronRight className={cn("w-3 h-3 text-zinc-400 transition-transform shrink-0", isOpen && "rotate-90")} />
          <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[11px] font-mono font-medium text-zinc-600 dark:text-zinc-300 shrink-0">
            {server}
          </span>
          <span className="text-[13px] font-mono font-medium text-zinc-900 dark:text-zinc-100 truncate">{fn}</span>
          {inlineArgs && (
            <span className="hidden sm:inline text-xs font-mono text-zinc-400 truncate flex-1">{inlineArgs}</span>
          )}
          <span className="ml-auto flex items-center gap-2 shrink-0">
            {isRunning ? (
              <Loader2 className="w-3.5 h-3.5 text-blue-600 animate-spin" />
            ) : isError ? (
              <X className="w-3.5 h-3.5 text-red-600" />
            ) : (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            )}
            {!isRunning && step.latencyMs !== undefined && (
              <span className="text-xs font-mono text-zinc-400 tabular-nums">{formatDuration(step.latencyMs)}</span>
            )}
          </span>
        </button>

        {isOpen && !isRunning && (
          <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-zinc-200 dark:border-zinc-700 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 dark:divide-zinc-700 bg-zinc-50/40 dark:bg-zinc-950/40">
            <div className="min-w-0">
              <div className="px-3 pt-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Input</div>
              <JsonCodeBlock value={step.arguments ?? {}} />
            </div>
            <div className="min-w-0">
              <div
                className={cn(
                  "px-3 pt-2 text-[10px] font-semibold uppercase tracking-wider",
                  isError ? "text-red-600" : "text-zinc-500"
                )}
              >
                {isError ? "Error" : "Output"}
              </div>
              <JsonCodeBlock value={step.output ?? ""} />
            </div>
          </div>
        )}
      </div>
    </StepRow>
  );
};
