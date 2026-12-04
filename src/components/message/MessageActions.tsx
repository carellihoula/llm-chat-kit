import React from "react";
import { Check, Copy, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "../../utils";
import { MessageFeedback } from "../../types";

const ICON_BUTTON =
  "p-1.5 rounded-md transition-colors cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800";
const IDLE = "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200";
const ACTIVE = "text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800";

interface MessageActionsProps {
  copied: boolean;
  onCopy: () => void;
  onRetry?: () => void;
  feedback: MessageFeedback;
  onFeedback?: (feedback: MessageFeedback) => void;
}

/**
 * Toolbar under an assistant answer: copy, optional thumbs up / down, optional regenerate.
 *
 * Args:
 *     copied (boolean): Shows the copied check instead of the copy icon.
 *     onCopy (() => void): Copies the answer.
 *     onRetry (() => void, optional): Shows the regenerate button.
 *     feedback (MessageFeedback): Current rating.
 *     onFeedback ((feedback: MessageFeedback) => void, optional): Shows the rating buttons;
 *         clicking the active rating again clears it (null).
 *
 * Returns:
 *     React.ReactElement: Action toolbar.
 */
export const MessageActions: React.FC<MessageActionsProps> = ({
  copied,
  onCopy,
  onRetry,
  feedback,
  onFeedback,
}) => {
  const rate = (value: Exclude<MessageFeedback, null>) => onFeedback?.(feedback === value ? null : value);

  return (
    <div className="flex items-center gap-1 pt-1">
      <button type="button" onClick={onCopy} title={copied ? "Copied" : "Copy response"} className={cn(ICON_BUTTON, IDLE)}>
        {copied ? <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
      </button>

      {onFeedback && (
        <>
          <button
            type="button"
            onClick={() => rate("liked")}
            title="Good response"
            aria-pressed={feedback === "liked"}
            className={cn(ICON_BUTTON, feedback === "liked" ? ACTIVE : IDLE)}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => rate("disliked")}
            title="Poor response"
            aria-pressed={feedback === "disliked"}
            className={cn(ICON_BUTTON, feedback === "disliked" ? ACTIVE : IDLE)}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
          </button>
        </>
      )}

      {onRetry && (
        <button type="button" onClick={onRetry} title="Regenerate response" className={cn(ICON_BUTTON, IDLE)}>
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
