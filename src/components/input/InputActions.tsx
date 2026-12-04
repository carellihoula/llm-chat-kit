import React, { useRef } from "react";
import { Bot, Brain, ChevronDown, Paperclip } from "lucide-react";
import { ReasoningEffort } from "../../types";

const EFFORT_LABELS: Record<ReasoningEffort, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const ACTION_BUTTON =
  "flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

interface AttachButtonProps {
  accept?: string;
  disabled?: boolean;
  onAttachFiles: (files: File[]) => void;
}

/**
 * Paperclip button opening the file chooser.
 *
 * Args:
 *     accept (string, optional): Accepted file types (input "accept" syntax).
 *     disabled (boolean, optional): Disables the button.
 *     onAttachFiles ((files: File[]) => void): Receives the chosen files.
 *
 * Returns:
 *     React.ReactElement: Hidden file input with its trigger button.
 */
export const AttachButton: React.FC<AttachButtonProps> = ({ accept, disabled, onAttachFiles }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        className="hidden"
        onChange={(event) => {
          if (event.target.files?.length) onAttachFiles(Array.from(event.target.files));
          // [Reselect] Clearing the value lets the same file be chosen again
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        title="Attach files"
        aria-label="Attach files"
        className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Paperclip className="w-4 h-4" />
      </button>
    </>
  );
};

interface AgentSelectorButtonProps {
  activeAgentName?: string;
  disabled?: boolean;
  onClick: () => void;
}

/**
 * Button showing the active agent; opens the agent picker.
 *
 * Args:
 *     activeAgentName (string, optional): Name of the selected agent.
 *     disabled (boolean, optional): Disables the button.
 *     onClick (() => void): Opens the picker.
 *
 * Returns:
 *     React.ReactElement: Agent selector button.
 */
export const AgentSelectorButton: React.FC<AgentSelectorButtonProps> = ({
  activeAgentName,
  disabled,
  onClick,
}) => (
  <button type="button" onClick={onClick} disabled={disabled} title="Select agent" className={ACTION_BUTTON}>
    <Bot className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
    <span className="hidden sm:inline max-w-[160px] truncate">
      {activeAgentName ? `Agent: ${activeAgentName}` : "Select agent"}
    </span>
  </button>
);

interface ReasoningEffortSelectProps {
  value: ReasoningEffort;
  disabled?: boolean;
  onChange: (effort: ReasoningEffort) => void;
}

/**
 * Compact selector of the reasoning effort (low, medium, high).
 *
 * Args:
 *     value (ReasoningEffort): Current effort.
 *     disabled (boolean, optional): Disables the selector.
 *     onChange ((effort: ReasoningEffort) => void): Receives the new effort.
 *
 * Returns:
 *     React.ReactElement: Native select styled like the other input actions.
 */
export const ReasoningEffortSelect: React.FC<ReasoningEffortSelectProps> = ({ value, disabled, onChange }) => (
  // [Accessibility] A native select keeps keyboard and screen reader support without a UI library
  <label className={`${ACTION_BUTTON} relative pr-6`} title="Reasoning effort">
    <Brain className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
    <span>{EFFORT_LABELS[value]}</span>
    <ChevronDown className="absolute right-1.5 w-3 h-3 text-zinc-400" />
    <select
      aria-label="Reasoning effort"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as ReasoningEffort)}
      className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
    >
      {(Object.keys(EFFORT_LABELS) as ReasoningEffort[]).map((effort) => (
        <option key={effort} value={effort}>
          {EFFORT_LABELS[effort]}
        </option>
      ))}
    </select>
  </label>
);
