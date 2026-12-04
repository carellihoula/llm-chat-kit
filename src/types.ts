import React from "react";

/**
 * A file attached to a message or waiting in the input bar.
 *
 * The kit never uploads files itself: the host uploads them and passes the result here.
 */
export interface ChatAttachment {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  /** URL of an image preview (object URL, signed URL...). Shown as a thumbnail when set. */
  previewUrl?: string;
}

/**
 * One step of an agent run: a reasoning block or a tool call.
 */
export interface AgentStep {
  id?: string;
  /** "think" renders a collapsible reasoning block; "tool" renders a tool call card. */
  type?: "think" | "tool";
  /** Tool name; "server__function" is shown as a server badge plus the function name. */
  name: string;
  status: "running" | "done" | "error";
  latencyMs?: number;
  arguments?: Record<string, unknown>;
  output?: string;
  /** Reasoning text of a "think" step. */
  text?: string;
}

/**
 * Standard chat message interface.
 */
export interface ChatMessage {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: string | number;
  /** Files sent with a user message. */
  attachments?: ChatAttachment[];
  /** Reasoning and tool calls of an assistant message, shown above its answer. */
  steps?: AgentStep[];
}

/** How long the model may reason before answering. */
export type ReasoningEffort = "low" | "medium" | "high";

/** User rating of an assistant answer. */
export type MessageFeedback = "liked" | "disliked" | null;

/**
 * An agent the user can pick to drive the conversation.
 */
export interface ChatAgentOption {
  id: string;
  name: string;
  description?: string;
  /** Short model label, e.g. "openai / gpt-4o". Also matched by the picker search. */
  model?: string;
  /** Custom icon; a bot icon is used when omitted. */
  icon?: React.ReactNode;
}

/**
 * A tool call waiting for the user's approval (human in the loop).
 */
export interface PendingApproval {
  id: string;
  toolName: string;
  arguments?: Record<string, unknown>;
  reason?: string;
}

/**
 * A starter prompt shown on an empty conversation.
 */
export interface PromptSuggestion {
  title: string;
  subtitle?: string;
  prompt: string;
  icon?: React.ReactNode;
}

/**
 * Props for the ChatInput component.
 */
export interface ChatInputProps {
  onSendMessage: (content: string) => void;
  isLoading: boolean;
  onStopStreaming?: () => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  /** Extra buttons placed after the built-in actions, bottom left. */
  actionsSlot?: React.ReactNode;
  /** Files waiting to be sent with the next message. */
  pendingAttachments?: ChatAttachment[];
  /** Shows an uploading chip and blocks sending while true. */
  isUploadingAttachment?: boolean;
  /** Enables the attach button, paste and drag and drop of files. */
  onAttachFiles?: (files: File[]) => void;
  onRemoveAttachment?: (attachmentId: string) => void;
  /** File types accepted by the attach button (input "accept" syntax). */
  acceptAttachments?: string;
  /** Message sent when the user sends files without text. */
  attachmentOnlyMessage?: string;
  /** Shows the agent selector button when set. */
  onOpenAgentPicker?: () => void;
  activeAgentName?: string;
  /** Shows the reasoning effort selector when set. */
  onReasoningEffortChange?: (effort: ReasoningEffort) => void;
  reasoningEffort?: ReasoningEffort;
  /** Small text under the input bar, e.g. "AI can make mistakes". */
  disclaimer?: React.ReactNode;
}

/**
 * Props for individual ChatMessageItem rendering.
 */
export interface ChatMessageItemProps {
  message: ChatMessage;
  isStreaming?: boolean;
  onRetry?: () => void;
  onCopy?: (content: string) => void;
  /** Shows thumbs up / down buttons under assistant answers when set. */
  onFeedback?: (feedback: MessageFeedback) => void;
  /** Shows reasoning ("think") steps above assistant answers. Defaults to true. */
  showReasoning?: boolean;
  /** Shows tool call steps above assistant answers. Defaults to true. */
  showTools?: boolean;
  /** Starts the reasoning and tools trace expanded. Defaults to false. */
  traceDefaultOpen?: boolean;
  className?: string;
  userAvatar?: React.ReactNode;
  assistantAvatar?: React.ReactNode;
}

/**
 * Props for the ChatMessageList scroll container.
 */
export interface ChatMessageListProps {
  messages: ChatMessage[];
  isStreaming?: boolean;
  onRetry?: (index: number) => void;
  onFeedback?: (index: number, feedback: MessageFeedback) => void;
  /** Shows reasoning ("think") steps above assistant answers. Defaults to true. */
  showReasoning?: boolean;
  /** Shows tool call steps above assistant answers. Defaults to true. */
  showTools?: boolean;
  /** Starts the reasoning and tools trace expanded. Defaults to false. */
  traceDefaultOpen?: boolean;
  className?: string;
  emptyState?: React.ReactNode;
  userAvatar?: React.ReactNode;
  assistantAvatar?: React.ReactNode;
}

/**
 * Props for MarkdownRenderer.
 */
export interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
  className?: string;
}
