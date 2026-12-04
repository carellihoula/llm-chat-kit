# llm-chat-kit

**React components for building the chat interface of an LLM app or AI agent**: message list, input bar,
Markdown with LaTeX and code, live reasoning and tool-call traces, agent selector, attachments and
human approvals.

You bring the data (messages, agents, files) and the calls to your model; the kit renders a polished,
streaming-safe interface. It never talks to a backend and holds no global state.

```tsx
<ChatMessageList messages={messages} isStreaming={isStreaming} />
<ChatInput onSendMessage={send} isLoading={isStreaming} onStopStreaming={stop} />
```

---

## Table of contents

- [Why this kit](#-why-this-kit)
- [Features](#-features)
- [Installation](#-installation)
- [Setup](#-setup)
- [Quick start](#-quick-start)
- [Connecting a streaming API](#-connecting-a-streaming-api)
- [Integrating into an existing project](#-integrating-into-an-existing-project)
- [Agent features](#-agent-features)
- [Data model](#-data-model)
- [Components reference](#-components-reference)
- [Markdown, math and code](#-markdown-math-and-code)
- [Extending the kit](#-extending-the-kit)
- [Security](#-security)
- [Interactive demo](#-interactive-demo)
- [Development](#-development)
- [License](#-license)

---

## 💡 Why this kit

Rendering LLM output looks simple until you stream it:

- A code block that is still being written has no closing fence, so the page jumps on every token.
- Models write math as `\[ ... \]` or `\( ... \)`, which Markdown math plugins do not understand.
- Agents produce more than text: reasoning, tool calls with inputs and outputs, approvals to ask for.
- Users expect copy buttons, retry, ratings, attachments, an agent switcher...

`llm-chat-kit` packages these solutions, extracted from a production AI agent platform, as small
composable React components.

---

## ✨ Features

**Conversation**
- `<ChatMessageList />` with smart auto-scroll: follows new tokens, stops following when the user scrolls up.
- `<ChatMessageItem />`: user bubbles and a wide assistant canvas, copy, regenerate and thumbs up / down.
- `<ChatInput />`: auto-growing textarea, `Enter` to send, `Shift+Enter` for a new line, Send / Stop button.

**Rendering**
- **Streaming stabilization**: unfinished code blocks are closed on the fly and marked as streaming, so the layout never jumps.
- **LaTeX math** with KaTeX: inline, display, environments (`\begin{aligned}`), and automatic conversion of `\[ \]` / `\( \)` delimiters.
- **Code blocks** with Highlight.js, language label, copy button and a dark / light toggle that is remembered, shared by every block and every tab, without a flash on load.
- **GitHub Flavored Markdown**: tables (with a copy button), task lists, strikethrough, autolinks.

**Agent features** (all optional)
- **Reasoning and tool calls**: `<AgentTrace />` shows "Thinking..." blocks and tool calls (server, arguments, output, status, duration) live while the agent runs; show or hide each kind with `showReasoning` / `showTools`.
- **Agent selector**: an "Agent: ..." button in the input bar and a searchable `<AgentPickerModal />`.
- **Reasoning effort**: a Low / Medium / High selector in the input bar.
- **Attachments**: attach button, paste and drag and drop, file chips with image previews.
- **Human in the loop**: `<ApprovalPromptCard />` to approve or reject a tool call before it runs.
- **Empty state**: `<PromptSuggestions />` greeting with starter prompts.

**Packaging**
- ESM + CJS builds, TypeScript types, `"use client"` banner for the Next.js App Router.
- Dark mode through Tailwind `dark:` variants.

---

## 📦 Installation

```bash
npm install llm-chat-kit
# or straight from GitHub
npm install github:carellihoula/llm-chat-kit
```

**Requirements**
- React and React DOM 18 or later.
- Tailwind CSS in your app (v3 or v4): the components are styled with Tailwind utility classes.

---

## 🔧 Setup

### 1. Import the stylesheet

Once, in your entry point (`main.tsx`, `App.tsx` or `app/layout.tsx`). It brings the KaTeX and
Highlight.js styles:

```tsx
import "llm-chat-kit/styles.css";
```

### 2. Let Tailwind see the library's classes

Tailwind only generates the classes it finds in your source files, and it skips `node_modules`.
Without this step the components render unstyled.

**Tailwind v4**, in your main CSS file (adjust the relative path):

```css
@import "tailwindcss";
@source "../node_modules/llm-chat-kit/dist";
```

**Tailwind v3**, in `tailwind.config.js`:

```js
module.exports = {
  content: ["./src/**/*.{ts,tsx}", "./node_modules/llm-chat-kit/dist/**/*.{js,cjs}"],
};
```

---

## 🚀 Quick start

```tsx
import { useState } from "react";
import { ChatInput, ChatMessageList, type ChatMessage } from "llm-chat-kit";
import "llm-chat-kit/styles.css";

export function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const send = (content: string) => {
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", content },
      { id: crypto.randomUUID(), role: "assistant", content: "Here is $E = mc^2$ and some `code`." },
    ]);
  };

  return (
    <div className="flex flex-col h-screen">
      <ChatMessageList messages={messages} />
      <ChatInput onSendMessage={send} isLoading={false} />
    </div>
  );
}
```

The list fills the available height (`flex-1`), so put both components in a full-height flex column.

---

## 🌊 Connecting a streaming API

Append an empty assistant message, then replace its `content` as tokens arrive. Pass
`isStreaming` so the last message shows the caret and its code blocks stay stable.

```tsx
"use client";

import { useRef, useState } from "react";
import { ChatInput, ChatMessageList, type ChatMessage } from "llm-chat-kit";

export default function ChatView() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const send = async (prompt: string) => {
    const assistantId = crypto.randomUUID();
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", content: prompt },
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setIsStreaming(true);
    abortRef.current = new AbortController();

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
        signal: abortRef.current.signal,
      });
      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: text } : m)));
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") console.error(err);
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <ChatMessageList messages={messages} isStreaming={isStreaming} />
      <ChatInput
        onSendMessage={send}
        isLoading={isStreaming}
        onStopStreaming={() => abortRef.current?.abort()}
      />
    </div>
  );
}
```

---

## 🧩 Integrating into an existing project

The kit only renders what you give it, so it slots into an app that already has its own API,
state and design. Integration comes down to three steps: install and style it, convert your
messages to `ChatMessage`, and wire your callbacks.

### Next.js (App Router)

1. Install: `npm install llm-chat-kit`.
2. Import the styles once in `app/layout.tsx`:

   ```tsx
   import "llm-chat-kit/styles.css";
   ```

3. Let Tailwind v4 scan the kit in `app/globals.css` (the path is relative to this file):

   ```css
   @import "tailwindcss";
   @source "../node_modules/llm-chat-kit/dist";
   ```

4. Use the components in a client component (`"use client"` at the top of your chat file), since
   the chat holds state. A server page can render that client component as usual.

### Vite / Create React App

Import `llm-chat-kit/styles.css` in `src/main.tsx` and add the `@source` line (Tailwind v4) or
the `content` entry (Tailwind v3) shown in [Setup](#-setup). Nothing else is needed.

### Without Tailwind

The components rely on Tailwind utility classes and ship no compiled CSS for them. If your app
does not use Tailwind, add it (it can coexist with your existing CSS), or use only
`MarkdownRenderer` and style its output with your own CSS.

### Map your existing messages

Keep your own message format and convert it at the edge with a small adapter:

```tsx
import type { AgentStep, ChatMessage } from "llm-chat-kit";

// Example shape returned by your API
interface ApiMessage {
  id: string;
  sender: "human" | "ai";
  text: string;
  tools?: { call_id: string; tool: string; input: Record<string, unknown>; result?: string; ms?: number; failed?: boolean }[];
}

export function toChatMessage(m: ApiMessage): ChatMessage {
  return {
    id: m.id,
    role: m.sender === "human" ? "user" : "assistant",
    content: m.text,
    steps: m.tools?.map<AgentStep>((t) => ({
      id: t.call_id,
      type: "tool",
      name: t.tool,
      status: t.failed ? "error" : t.result === undefined ? "running" : "done",
      arguments: t.input,
      output: t.result,
      latencyMs: t.ms,
    })),
  };
}

<ChatMessageList messages={apiMessages.map(toChatMessage)} isStreaming={isStreaming} />
```

### Map your streaming events

Agent backends usually stream typed events (token, tool start, tool end...). Fold them into the
in-flight assistant message:

```tsx
type AgentEvent =
  | { type: "token"; text: string }
  | { type: "tool_start"; id: string; name: string; args: Record<string, unknown> }
  | { type: "tool_end"; id: string; output: string; ms: number; error?: boolean };

function applyEvent(message: ChatMessage, event: AgentEvent): ChatMessage {
  switch (event.type) {
    case "token":
      return { ...message, content: message.content + event.text };
    case "tool_start":
      return {
        ...message,
        steps: [...(message.steps ?? []), { id: event.id, type: "tool", name: event.name, status: "running", arguments: event.args }],
      };
    case "tool_end":
      return {
        ...message,
        steps: message.steps?.map((s) =>
          s.id === event.id ? { ...s, status: event.error ? "error" : "done", output: event.output, latencyMs: event.ms } : s
        ),
      };
  }
}

// In your stream loop:
setMessages((prev) => prev.map((m) => (m.id === assistantId ? applyEvent(m, event) : m)));
```

### With your state management

Messages are plain props, so any store works: React state, Zustand, Redux, or server state from
React Query / SWR. Keep the source of truth where it already lives and pass the derived
`ChatMessage[]` down. Give every message a stable `id` so the list only re-renders what changed
while tokens stream.

### Fitting your layout

`ChatMessageList` grows to fill its parent (`flex-1`) and scrolls by itself; `ChatInput` keeps
its height. Put them in a flex column with a fixed height, for example inside a dashboard panel:

```tsx
<section className="flex flex-col h-[600px] rounded-xl border">
  <ChatMessageList messages={messages} />
  <ChatInput onSendMessage={send} isLoading={isStreaming} />
</section>
```

Messages and input are centered with a maximum width of `max-w-4xl` (56rem): in a narrower
panel they simply use the full width. To change the input bar width on wide screens, pass
`className` (for example `max-w-2xl`).

---

## 🤖 Agent features

Each feature appears only when you pass its props, so a plain chat stays plain. The kit only
displays: uploads, agent lists, tool runs and approvals stay in your code.

### Reasoning and tool calls

Give an assistant message a `steps` array. Update it while the agent runs: a step with
`status: "running"` keeps the trace open and animated, so users can follow the agent live.

```tsx
const message: ChatMessage = {
  role: "assistant",
  content: "The East region made 538 kEUR.",
  steps: [
    { type: "think", name: "reasoning", status: "done", text: "I should query the sales table." },
    {
      type: "tool",
      name: "knowledge__query_tables",
      status: "done",
      latencyMs: 420,
      arguments: { sql: "SELECT SUM(revenue) FROM sales WHERE region = 'East'" },
      output: '[{"sum": 538}]',
    },
  ],
};
```

A tool named `server__function` is shown as a `server` badge followed by `function` (here
`knowledge` · `query_tables`); a name without `__` gets a `builtin` badge. Clicking a tool card
shows its full input and output as formatted JSON. Once the run is over, the trace collapses
behind a small toggle above the answer.

### Showing or hiding reasoning and tools

Choose what users see without touching your data: steps you hide are simply not rendered, and
when nothing is left to show, the trace toggle disappears too.

```tsx
<ChatMessageList
  messages={messages}
  showReasoning={user.isAdmin}   // "Thinking..." blocks only for admins or debug mode
  showTools                      // tool calls stay visible for transparency
  traceDefaultOpen={false}       // trace collapsed behind its toggle (default)
/>
```

| Goal | Props |
| :--- | :--- |
| Everything (default) | nothing to set |
| Tools only, no raw reasoning | `showReasoning={false}` |
| Reasoning only | `showTools={false}` |
| Plain chat, no trace at all | `showReasoning={false} showTools={false}` |
| Trace open on every answer | `traceDefaultOpen` |

The same props exist on `ChatMessageItem`; on `AgentTrace` they are `showReasoning`,
`showTools` and `defaultOpen`. While a visible step is running, the trace stays open so users
can follow the agent live. Steps without a `type` count as tools.

### Agent selector

```tsx
const agents: ChatAgentOption[] = [
  { id: "math", name: "Math Tutor", description: "Explains formulas step by step.", model: "openai / gpt-4o" },
  { id: "data", name: "Data Analyst", model: "gemini / gemini-3.5-flash" },
];

<ChatInput
  /* ... */
  activeAgentName={agent.name}
  onOpenAgentPicker={() => setPickerOpen(true)}
/>

<AgentPickerModal
  isOpen={pickerOpen}
  onClose={() => setPickerOpen(false)}
  agents={agents}
  activeAgentId={agent.id}
  onSelectAgent={setAgent}
  onCreateAgent={() => router.push("/agents/new")} // optional "New agent" button
/>
```

The modal searches names, descriptions and models, and closes on Escape or a click outside.

### Reasoning effort

```tsx
const [effort, setEffort] = useState<ReasoningEffort>("medium");

<ChatInput /* ... */ reasoningEffort={effort} onReasoningEffortChange={setEffort} />
```

Send `effort` with your next request (for example as `reasoning_effort` to OpenAI or as a
thinking budget to other providers).

### Attachments

Upload files yourself in `onAttachFiles`, then pass the results back as `pendingAttachments`.
They are shown above the textarea; attach them to the user message you create on send.

```tsx
const [pending, setPending] = useState<ChatAttachment[]>([]);
const [uploading, setUploading] = useState(false);

const attach = async (files: File[]) => {
  setUploading(true);
  const uploaded = await Promise.all(files.map(uploadToYourApi)); // returns { id, ... }
  setPending((prev) => [
    ...prev,
    ...uploaded.map((u, i) => ({
      id: u.id,
      filename: files[i].name,
      mimeType: files[i].type,
      sizeBytes: files[i].size,
      previewUrl: files[i].type.startsWith("image/") ? URL.createObjectURL(files[i]) : undefined,
    })),
  ]);
  setUploading(false);
};

const send = (content: string) => {
  setMessages((prev) => [...prev, { role: "user", content, attachments: pending }]);
  setPending([]);
  // ... call your model with the attachment ids
};

<ChatInput
  onSendMessage={send}
  isLoading={isStreaming}
  pendingAttachments={pending}
  isUploadingAttachment={uploading}
  onAttachFiles={attach}
  onRemoveAttachment={(id) => setPending((prev) => prev.filter((f) => f.id !== id))}
  acceptAttachments=".pdf,.png,.jpg,.csv,.md"
/>
```

Files can be attached with the paperclip, pasted (screenshots) or dropped on the input bar. A
message with files and no text sends `attachmentOnlyMessage`.

### Human approval of a tool call

```tsx
{pendingApproval && (
  <ApprovalPromptCard
    approval={pendingApproval} // { id, toolName, arguments?, reason? }
    isSubmitting={resolving}
    onDecision={(decision) => resolveApproval(pendingApproval.id, decision)} // "approve" | "reject"
  />
)}
```

Place it between the message list and the input bar.

### Ratings and empty state

```tsx
<ChatMessageList
  messages={messages}
  onRetry={(index) => regenerate(index)}
  onFeedback={(index, feedback) => saveRating(messages[index].id, feedback)} // "liked" | "disliked" | null
  emptyState={
    <PromptSuggestions
      suggestions={[{ title: "Summarize a PDF", subtitle: "Key points in 5 bullets", prompt: "Summarize..." }]}
      onSelectPrompt={send}
    />
  }
/>
```

Clicking an active rating again clears it (`null`).

---

## 🧱 Data model

All types are exported from the package.

```ts
interface ChatMessage {
  id?: string;                      // stable id: avoids re-rendering the whole list
  role: "user" | "assistant" | "system";
  content: string;                  // Markdown
  timestamp?: string | number;
  attachments?: ChatAttachment[];   // shown on user messages
  steps?: AgentStep[];              // shown above assistant answers
}

interface AgentStep {
  id?: string;
  type?: "think" | "tool";          // defaults to a tool card
  name: string;                     // "server__function" for tools
  status: "running" | "done" | "error";
  latencyMs?: number;
  arguments?: Record<string, unknown>;
  output?: string;                  // JSON strings are pretty-printed
  text?: string;                    // reasoning text of a "think" step
}

interface ChatAttachment {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  previewUrl?: string;              // image thumbnail
}

interface ChatAgentOption { id: string; name: string; description?: string; model?: string; icon?: ReactNode }
interface PendingApproval { id: string; toolName: string; arguments?: Record<string, unknown>; reason?: string }
interface PromptSuggestion { title: string; subtitle?: string; prompt: string; icon?: ReactNode }

type ReasoningEffort = "low" | "medium" | "high";
type MessageFeedback = "liked" | "disliked" | null;
```

---

## 📚 Components reference

### `<ChatMessageList />`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `messages` | `ChatMessage[]` | **required** | Messages to display. |
| `isStreaming` | `boolean` | `false` | The last message is being generated. |
| `onRetry` | `(index: number) => void` | — | Shows a regenerate button under assistant answers. |
| `onFeedback` | `(index: number, feedback: MessageFeedback) => void` | — | Shows thumbs up / down under assistant answers. |
| `showReasoning` | `boolean` | `true` | Shows reasoning ("think") steps above answers. |
| `showTools` | `boolean` | `true` | Shows tool call steps above answers. |
| `traceDefaultOpen` | `boolean` | `false` | Starts each trace expanded. |
| `emptyState` | `ReactNode` | — | Rendered when there are no messages. |
| `userAvatar` | `ReactNode` | — | Avatar next to user messages. |
| `assistantAvatar` | `ReactNode` | — | Avatar next to assistant messages. |
| `className` | `string` | — | Extra classes for the scroll container. |

### `<ChatMessageItem />`

One message, for custom lists. Same options as the list, per message.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `message` | `ChatMessage` | **required** | Message to render. |
| `isStreaming` | `boolean` | `false` | Shows the caret and stabilizes code blocks. |
| `onRetry` | `() => void` | — | Regenerate button. |
| `onCopy` | `(content: string) => void` | — | Called after the message is copied. |
| `onFeedback` | `(feedback: MessageFeedback) => void` | — | Thumbs up / down. |
| `showReasoning`, `showTools`, `traceDefaultOpen` | `boolean` | `true`, `true`, `false` | As on the list. |
| `userAvatar`, `assistantAvatar`, `className` | | — | As above. |

### `<ChatInput />`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `onSendMessage` | `(content: string) => void` | **required** | Called with the trimmed text. |
| `isLoading` | `boolean` | **required** | Shows Stop instead of Send and locks the textarea. |
| `onStopStreaming` | `() => void` | — | Stop button handler. |
| `placeholder` | `string` | `"Ask a question, request code, or instruct an agent..."` | Textarea placeholder. |
| `disabled` | `boolean` | `false` | Disables the whole bar. |
| `onAttachFiles` | `(files: File[]) => void` | — | Enables the paperclip, paste and drag and drop. |
| `pendingAttachments` | `ChatAttachment[]` | `[]` | Files shown above the textarea. |
| `isUploadingAttachment` | `boolean` | `false` | Shows an uploading chip and blocks sending. |
| `onRemoveAttachment` | `(id: string) => void` | — | Remove button on pending files. |
| `acceptAttachments` | `string` | — | File chooser filter (`accept` syntax). |
| `attachmentOnlyMessage` | `string` | `"Please analyze the attached file(s)."` | Text sent with files and no prompt. |
| `onOpenAgentPicker` | `() => void` | — | Shows the agent button. |
| `activeAgentName` | `string` | — | Name shown on the agent button. |
| `onReasoningEffortChange` | `(effort: ReasoningEffort) => void` | — | Shows the effort selector. |
| `reasoningEffort` | `ReasoningEffort` | `"medium"` | Current effort. |
| `actionsSlot` | `ReactNode` | — | Your own buttons, after the built-in ones. |
| `disclaimer` | `ReactNode` | — | Small note under the bar. |
| `className` | `string` | — | Extra classes for the wrapper. |

### `<AgentTrace />`

Used by `ChatMessageItem` for `message.steps`; available on its own.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `steps` | `AgentStep[]` | — | Steps to show; nothing renders when no visible step remains. |
| `isStreaming` | `boolean` | `false` | Keeps running steps open and animated. |
| `defaultOpen` | `boolean` | `false` | Starts expanded. |
| `showReasoning` | `boolean` | `true` | Shows reasoning steps. |
| `showTools` | `boolean` | `true` | Shows tool call steps (and steps without a `type`). |
| `className` | `string` | — | Extra classes. |

### `<AgentPickerModal />`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `isOpen` | `boolean` | **required** | Shows the modal. |
| `onClose` | `() => void` | **required** | Close button, Escape, click outside, and after a pick. |
| `agents` | `ChatAgentOption[]` | **required** | Agents to list. |
| `onSelectAgent` | `(agent: ChatAgentOption) => void` | **required** | Receives the picked agent. |
| `activeAgentId` | `string \| null` | — | Agent marked as selected. |
| `onCreateAgent` | `() => void` | — | Shows a "New agent" button. |
| `title` | `string` | `"Select an agent"` | Modal title. |
| `description` | `string` | `"Choose the agent that drives this conversation."` | Text under the title. |

### `<ApprovalPromptCard />`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `approval` | `PendingApproval` | **required** | Tool call to approve. |
| `onDecision` | `(decision: "approve" \| "reject") => void` | **required** | Receives the decision. |
| `isSubmitting` | `boolean` | `false` | Disables the buttons. |
| `className` | `string` | — | Extra classes. |

### `<PromptSuggestions />`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `suggestions` | `PromptSuggestion[]` | **required** | Starter prompts. |
| `onSelectPrompt` | `(prompt: string) => void` | **required** | Receives the clicked prompt. |
| `title` | `string` | `"What can I help with today?"` | Greeting. |
| `description` | `string` | — | Text under the greeting. |
| `className` | `string` | — | Extra classes. |

### `<AttachmentBadges />`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `attachments` | `ChatAttachment[]` | **required** | Files to show. |
| `isUploading` | `boolean` | `false` | Adds an uploading chip. |
| `onRemove` | `(id: string) => void` | — | Remove buttons. |
| `compact` | `boolean` | `false` | Smaller thumbnails. |
| `className` | `string` | — | Extra classes. |

### `<MarkdownRenderer />`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `content` | `string` | **required** | Markdown to render. |
| `isStreaming` | `boolean` | `false` | Stabilizes unfinished code blocks. |
| `className` | `string` | — | Extra classes. |

### Building blocks and helpers

For custom layouts, the pieces used by the components above are exported too:

- Input actions: `AttachButton`, `AgentSelectorButton`, `ReasoningEffortSelect`
- Message actions: `MessageActions`
- Markdown parts: `CodePreBlock`, `InlineCodeBlock`, `TableBlock`, `JsonCodeBlock`
- Helpers: `normalizeLatexMath`, `processStreamingCodeBlocks`, `extractTextFromNode`,
  `cleanSerializedContentBlocks`, `formatBytes`, `cn`
- Hook: `useCodeBlockTheme()` returns `[theme, setTheme]` for the shared code block theme

---

## 📝 Markdown, math and code

`MarkdownRenderer` is used for assistant answers and works on its own (docs pages, tool results):

```tsx
import { MarkdownRenderer } from "llm-chat-kit";

<MarkdownRenderer content={markdown} />
```

Before rendering, content goes through three steps:

1. **Cleanup** of serialized content blocks some SDKs leak into text (for example
   `[{'type': 'text', 'text': '...'}]`).
2. **Math normalization**: `\[ ... \]` becomes `$$ ... $$`, `\( ... \)` becomes `$ ... $`, bare
   `\begin{aligned}` environments are wrapped, and code blocks are left untouched.
3. **Streaming stabilization**: while `isStreaming` is true, an unclosed code fence is closed
   temporarily and marked as streaming, so the code block renders at once with a spinner instead
   of flickering between text and code.

| Syntax | Example |
| :--- | :--- |
| Inline math | `$E = mc^2$` or `\( g_t = \nabla_\theta \mathcal{L} \)` |
| Display math | `$$ \int_0^1 x^2 dx $$` or `\[ \theta_{t+1} = \theta_t - \eta g_t \]` |
| Environments | `\begin{aligned} a &= b \\ c &= d \end{aligned}` |
| Code | fenced blocks with a language, highlighted by Highlight.js |
| Tables | GitHub tables, with a copy button (copies HTML for rich editors and Markdown as plain text) |

---

## 🧰 Extending the kit

Pick the level that fits: style overrides, slots, your own layout from building blocks, or new
components in the kit itself.

### 1. Restyle with `className`

Every component takes `className`. Classes are merged with `tailwind-merge`, so yours replace
the defaults instead of fighting them:

```tsx
<ChatInput className="max-w-2xl pb-6" /* ... */ />
<ChatMessageList className="bg-zinc-50 divide-y-0" messages={messages} />
<MarkdownRenderer className="text-base text-slate-800" content={markdown} />
```

Dark mode follows your Tailwind setting (media query or `dark` class): components already carry
`dark:` variants.

### 2. Fill the slots

- `actionsSlot` adds your own controls to the input bar, after the built-in ones:

  ```tsx
  <ChatInput
    /* ... */
    actionsSlot={
      <button
        type="button"
        onClick={() => setWebSearch((on) => !on)}
        className={webSearch ? "h-7 px-2.5 text-xs rounded-md bg-zinc-900 text-white" : "h-7 px-2.5 text-xs rounded-md border"}
      >
        Web search
      </button>
    }
  />
  ```

- `emptyState` replaces the empty conversation (your own onboarding, or `<PromptSuggestions />`).
- `userAvatar` and `assistantAvatar` put any element next to messages.
- `AgentPickerModal` accepts an `icon` per agent and a custom `title` / `description`.

### 3. Build your own layout from the building blocks

When the default message row is not what you want, compose your own with the exported pieces.
For example, a list with date separators and a custom header per answer:

```tsx
import { useState } from "react";
import { AgentTrace, MarkdownRenderer, MessageActions, type ChatMessage } from "llm-chat-kit";

function MyAssistantMessage({ message, streaming }: { message: ChatMessage; streaming: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <article className="px-6 py-4">
      <header className="mb-2 text-xs text-zinc-500">Research agent · {formatTime(message.timestamp)}</header>
      <AgentTrace steps={message.steps} isStreaming={streaming} defaultOpen />
      <MarkdownRenderer content={message.content} isStreaming={streaming} />
      {!streaming && (
        <MessageActions
          copied={copied}
          onCopy={() => { navigator.clipboard.writeText(message.content); setCopied(true); }}
          feedback={null}
        />
      )}
    </article>
  );
}
```

Other blocks: `AttachmentBadges`, `JsonCodeBlock` (formatted JSON), `CodePreBlock`,
`InlineCodeBlock`, `TableBlock`, and the input actions `AttachButton`, `AgentSelectorButton`,
`ReasoningEffortSelect`. The Markdown helpers (`normalizeLatexMath`,
`processStreamingCodeBlocks`) also work with another Markdown renderer.

### 4. Show custom tool results

`AgentTrace` shows tool inputs and outputs as JSON. For a richer view of a specific tool (a
chart, a map, a table), render it yourself next to the answer and keep the trace for the rest:

```tsx
const chartStep = message.steps?.find((s) => s.name === "analytics__chart" && s.status === "done");

<AgentTrace steps={message.steps?.filter((s) => s !== chartStep)} />
{chartStep && <MyChart data={JSON.parse(chartStep.output ?? "[]")} />}
<MarkdownRenderer content={message.content} />
```

### 5. Code block theme

The dark / light choice of code blocks is shared by every block and every tab. Drive it from
your own settings page with the hook:

```tsx
const [theme, setTheme] = useCodeBlockTheme(); // "dark" | "light", saved in localStorage
```

### 6. Add a component to the kit

To contribute a new reusable piece:

1. Create it under `src/components/` (one responsibility per file, Tailwind classes with
   `dark:` variants, `lucide-react` icons, a `className` prop merged with `cn`).
2. Put its public types in `src/types.ts`.
3. Export it from `src/index.ts`.
4. Show it in the demo (`example/src/App.tsx`), then run `npm run typecheck` and `npm run build`.

Prefer optional props over new required ones, so existing apps keep working when they upgrade.

---

## 🔒 Security

`MarkdownRenderer` renders raw HTML found in Markdown (`rehype-raw`), so model output such as
`<details>` or `<br>` displays as expected. Do not render untrusted, user-controlled content with
it without sanitizing it first, as embedded HTML would run in your page. Links open in a new tab
with `rel="noopener noreferrer"`.

---

## 🖥️ Interactive demo

The [`example/`](./example) folder is a Vite app that shows every feature with a simulated agent:
reasoning, a tool call, streaming, agent selector, reasoning effort, local attachments and ratings.

```bash
git clone https://github.com/carellihoula/llm-chat-kit.git
cd llm-chat-kit
npm install
npm run build              # build the library first
npm install --prefix example
npm run example            # http://localhost:5173
```

---

## 🛠️ Development

| Script | What it does |
| :--- | :--- |
| `npm run build` | Builds `dist/` with tsup (ESM, CJS, types, styles). |
| `npm run dev` | Rebuilds on change. |
| `npm run typecheck` | Type-checks without emitting. |
| `npm run example` | Starts the demo app. |
| `npm run example:build` | Builds the demo app. |

```
src/
├── components/
│   ├── ChatInput.tsx, ChatMessageList.tsx, ChatMessageItem.tsx
│   ├── ApprovalPromptCard.tsx, PromptSuggestions.tsx
│   ├── agent-trace/   AgentTrace, reasoning and tool steps, JSON viewer
│   ├── agents/        AgentPickerModal
│   ├── attachments/   AttachmentBadges
│   ├── input/         attach button, agent button, effort selector
│   ├── message/       copy, rating and regenerate actions
│   └── markdown/      MarkdownRenderer, code / table blocks, LaTeX and streaming helpers
├── styles/styles.css  KaTeX and Highlight.js styles
├── types.ts           public types
└── index.ts           public exports
```

---

## 📄 License

MIT
