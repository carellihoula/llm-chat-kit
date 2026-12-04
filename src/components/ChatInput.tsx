import React, { useState, useRef, useEffect } from "react";
import { ArrowUp, Square } from "lucide-react";
import { cn } from "../utils";
import { ChatInputProps } from "../types";
import { AttachmentBadges } from "./attachments/AttachmentBadges";
import { AgentSelectorButton, AttachButton, ReasoningEffortSelect } from "./input/InputActions";

const DEFAULT_ATTACHMENT_MESSAGE = "Please analyze the attached file(s).";

/**
 * Modern conversational ChatInput styled with auto-expanding textarea,
 * keyboard shortcuts (Enter to send, Shift+Enter for new line), and an active Stop/Send control.
 * Optional features appear only when their callbacks are given: file attachments (button,
 * paste and drag and drop), an agent selector and a reasoning effort selector.
 *
 * Args:
 *     onSendMessage ((content: string) => void): Callback fired when message is sent.
 *     isLoading (boolean): Whether agent is actively generating tokens.
 *     onStopStreaming (() => void, optional): Callback to cancel generation.
 *     disabled (boolean, optional): Whether the input is disabled. Defaults to false.
 *     placeholder (string, optional): Placeholder text for empty state.
 *     className (string, optional): Supplementary styling classes.
 *     actionsSlot (React.ReactNode, optional): Custom accessory slot for buttons/pickers.
 *     pendingAttachments (ChatAttachment[], optional): Files waiting to be sent.
 *     isUploadingAttachment (boolean, optional): Blocks sending while files upload.
 *     onAttachFiles ((files: File[]) => void, optional): Enables attaching files.
 *     onRemoveAttachment ((id: string) => void, optional): Removes a pending file.
 *     acceptAttachments (string, optional): Accepted file types for the file chooser.
 *     attachmentOnlyMessage (string, optional): Text sent with files and no prompt.
 *     onOpenAgentPicker (() => void, optional): Shows the agent selector button.
 *     activeAgentName (string, optional): Name shown on the agent selector.
 *     onReasoningEffortChange ((effort: ReasoningEffort) => void, optional): Shows the
 *         reasoning effort selector.
 *     reasoningEffort (ReasoningEffort, optional): Current effort. Defaults to "medium".
 *     disclaimer (React.ReactNode, optional): Small note under the bar.
 *
 * Returns:
 *     React.ReactElement: Rendered conversational prompt bar.
 */
export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  onStopStreaming,
  disabled = false,
  placeholder = "Ask a question, request code, or instruct an agent...",
  className,
  actionsSlot,
  pendingAttachments = [],
  isUploadingAttachment = false,
  onAttachFiles,
  onRemoveAttachment,
  acceptAttachments,
  attachmentOnlyMessage = DEFAULT_ATTACHMENT_MESSAGE,
  onOpenAgentPicker,
  activeAgentName,
  onReasoningEffortChange,
  reasoningEffort = "medium",
  disclaimer,
}) => {
  const [prompt, setPrompt] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasContent = Boolean(prompt.trim()) || pendingAttachments.length > 0;
  const canSend = hasContent && !disabled && !isUploadingAttachment;

  // [AutoResize] Adjust textarea height according to text content up to 220px
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        220
      )}px`;
    }
  }, [prompt]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!canSend || isLoading) return;
    onSendMessage(prompt.trim() || attachmentOnlyMessage);
    setPrompt("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    // [Paste] Pasted screenshots and files become attachments; plain text pastes normally
    if (!onAttachFiles || !e.clipboardData?.files?.length) return;
    e.preventDefault();
    onAttachFiles(Array.from(e.clipboardData.files));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!onAttachFiles || !e.dataTransfer?.files?.length) return;
    onAttachFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <div className={cn("w-full max-w-4xl mx-auto px-4 pb-4 pt-2", className)}>
      <div
        onDragOver={(e) => {
          if (!onAttachFiles) return;
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-2xl shadow-xs transition-colors focus-within:border-zinc-500 focus-within:ring-1 focus-within:ring-zinc-400 p-2",
          isDragging && "border-zinc-900 dark:border-zinc-100 bg-zinc-50/70 dark:bg-zinc-800/70",
          disabled && "opacity-60 pointer-events-none"
        )}
      >
        {(pendingAttachments.length > 0 || isUploadingAttachment) && (
          <AttachmentBadges
            attachments={pendingAttachments}
            isUploading={isUploadingAttachment}
            onRemove={onRemoveAttachment}
            className="px-2 pt-1 pb-2 mb-1 border-b border-zinc-100 dark:border-zinc-800"
          />
        )}

        {/* Input Textarea */}
        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={placeholder}
          rows={1}
          disabled={isLoading || disabled}
          className="w-full bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-sm px-3 pt-1.5 pb-1 resize-none focus:outline-none min-h-[44px] max-h-[220px] leading-relaxed font-sans"
        />

        {/* Bottom Actions Row */}
        <div className="flex items-center justify-between px-2 pt-1">
          {/* Built-in Actions, then the Custom Accessory Slot */}
          <div className="flex items-center gap-1.5 min-w-0">
            {onAttachFiles && (
              <AttachButton
                accept={acceptAttachments}
                disabled={isLoading || disabled || isUploadingAttachment}
                onAttachFiles={onAttachFiles}
              />
            )}
            {onOpenAgentPicker && (
              <AgentSelectorButton
                activeAgentName={activeAgentName}
                disabled={disabled}
                onClick={onOpenAgentPicker}
              />
            )}
            {onReasoningEffortChange && (
              <ReasoningEffortSelect
                value={reasoningEffort}
                disabled={isLoading || disabled}
                onChange={onReasoningEffortChange}
              />
            )}
            {actionsSlot}
          </div>

          {/* Right Action: Send or Stop */}
          <div className="flex items-center gap-2">
            {isLoading ? (
              <button
                type="button"
                onClick={onStopStreaming}
                title="Stop response generation"
                className="flex items-center justify-center rounded-full h-7 w-7 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-none cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={!canSend}
                title="Send message (Enter)"
                className={cn(
                  "flex items-center justify-center rounded-full h-7 w-7 transition-colors shadow-none cursor-pointer",
                  canSend
                    ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-300 dark:text-zinc-600 cursor-not-allowed"
                )}
              >
                <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {disclaimer && (
        <div className="text-[11px] text-center text-zinc-400 mt-2">{disclaimer}</div>
      )}
    </div>
  );
};

export default ChatInput;
