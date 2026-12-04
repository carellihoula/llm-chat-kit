import React from "react";
import { Bot, Sparkles } from "lucide-react";
import { cn } from "../utils";
import { PromptSuggestion } from "../types";

interface PromptSuggestionsProps {
  suggestions: PromptSuggestion[];
  onSelectPrompt: (prompt: string) => void;
  title?: string;
  description?: string;
  className?: string;
}

/**
 * Empty-conversation view with a greeting and a grid of starter prompts.
 * Pass it as the `emptyState` of `ChatMessageList`.
 *
 * Args:
 *     suggestions (PromptSuggestion[]): Starter prompts.
 *     onSelectPrompt ((prompt: string) => void): Receives the clicked prompt.
 *     title (string, optional): Greeting. Defaults to "What can I help with today?".
 *     description (string, optional): Text under the greeting.
 *     className (string, optional): Supplementary wrapper CSS classes.
 *
 * Returns:
 *     React.ReactElement: Greeting and suggestion grid.
 */
export const PromptSuggestions: React.FC<PromptSuggestionsProps> = ({
  suggestions,
  onSelectPrompt,
  title = "What can I help with today?",
  description,
  className,
}) => (
  <div className={cn("flex flex-col items-center justify-center text-center max-w-3xl mx-auto space-y-8 p-6", className)}>
    <div className="space-y-3">
      <div className="inline-flex p-2.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100">
        <Bot className="w-6 h-6" />
      </div>
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">{title}</h2>
      {description && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-md mx-auto">{description}</p>
      )}
    </div>

    {suggestions.length > 0 && (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
        {suggestions.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => onSelectPrompt(item.prompt)}
            className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:border-zinc-300 transition-colors group flex flex-col cursor-pointer"
          >
            <span className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">{item.title}</span>
              <span className="text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 [&>svg]:w-3.5 [&>svg]:h-3.5">
                {item.icon ?? <Sparkles />}
              </span>
            </span>
            {item.subtitle && (
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2">{item.subtitle}</span>
            )}
          </button>
        ))}
      </div>
    )}
  </div>
);

export default PromptSuggestions;
