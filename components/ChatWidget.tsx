"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import Link from "next/link";
import { useRef, useEffect, useState, Fragment } from "react";
import { createPortal } from "react-dom";

const ASSISTANT_NAME = "Manish Kalluri AI Assistant";

// Static welcome message shown before the user sends anything.
// It is filtered out server-side (id: "welcome") so it never enters the model context.
const WELCOME_MESSAGE: UIMessage = {
  id: "welcome",
  role: "assistant",
  parts: [
    {
      type: "text",
      text: "Hi! I'm Manish's personal AI assistant. Ask me about his background, skills, projects, certifications, or anything else about him.",
    },
  ],
};

const QUICK_PROMPTS = [
  "Summarize Manish's background",
  "What are his cloud skills?",
  "Tell me about his ML projects",
  "How do I get in touch?",
];

/** Converts [label](/path) markdown links → Next.js <Link> nodes */
function MessageBody({ text }: { text: string }) {
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor) {
      nodes.push(
        <Fragment key={key++}>{text.slice(cursor, match.index)}</Fragment>
      );
    }
    nodes.push(
      <Link
        key={key++}
        href={match[2]}
        className="glow-bright underline decoration-[var(--phosphor-dim)] underline-offset-2 hover:decoration-[var(--phosphor)]"
      >
        {match[1]}
      </Link>
    );
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) {
    nodes.push(<Fragment key={key++}>{text.slice(cursor)}</Fragment>);
  }
  return nodes.length > 0 ? <>{nodes}</> : <>{text}</>;
}

function getTextFromMessage(msg: UIMessage): string {
  return msg.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  // `input` state mirrors the classic useChat API — managed here since v6 removed it from the hook
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // useChat (Vercel AI SDK v6): sends the full messages array to /api/chat on every turn.
  // Full history is preserved → no amnesia.
  const { messages, sendMessage, status, error } = useChat({
    messages: [WELCOME_MESSAGE],
    onError: (e) => console.error("[ChatWidget] error:", e),
  });

  const isLoading = status === "submitted" || status === "streaming";
  const lastIsUser = messages[messages.length - 1]?.role === "user";

  // Classic useChat API names — wired to sendMessage underneath
  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input.trim() });
    setInput("");
  }

  function handleQuickPrompt(prompt: string) {
    if (isLoading) return;
    sendMessage({ text: prompt });
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  function subtitle() {
    if (status === "streaming") return "Replying…";
    if (status === "submitted") return "Thinking…";
    return "Usually replies in a few seconds";
  }

  return createPortal(
    <aside
      className="portfolio-chat-root pointer-events-none fixed inset-0"
      aria-live="polite"
      aria-label="Portfolio AI assistant"
      data-portfolio-chat
    >
      {/* ── Launcher pill (closed state) ── */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto fixed bottom-5 right-5 flex max-w-[min(calc(100vw-1.25rem),20rem)] items-center gap-3 rounded-xl border border-[var(--panel-border)] bg-[var(--crt-deep)]/95 px-3 py-2.5 pr-4 text-left shadow-[0_8px_32px_rgba(0,0,0,0.45),0_0_20px_rgba(79,195,247,0.15)] backdrop-blur-sm transition-[box-shadow,border-color,transform] hover:border-[var(--phosphor-dim)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.5),0_0_28px_rgba(79,195,247,0.22)] active:scale-[0.98] sm:bottom-6 sm:right-6"
          aria-expanded={false}
          aria-label={`Open ${ASSISTANT_NAME}`}
        >
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[var(--panel-border)] bg-[var(--panel-bg)] text-lg font-semibold text-[var(--phosphor-bright)]"
            style={{
              boxShadow:
                "inset 0 0 12px rgba(79,195,247,0.08), 0 0 12px rgba(79,195,247,0.12)",
            }}
            aria-hidden
          >
            AI
          </span>
          <span className="min-w-0 flex-1">
            <span className="block glow-bright text-[15px] font-normal leading-snug tracking-wide">
              {ASSISTANT_NAME}
            </span>
            <span className="mt-0.5 block truncate text-[13px] text-[var(--phosphor-dim)]">
              Usually replies in a few seconds · Tap to message
            </span>
          </span>
          <svg
            className="size-5 shrink-0 text-[var(--phosphor-dim)]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </button>
      )}

      {/* ── Chat panel (open state) ── */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-ai-title"
          className="pointer-events-auto fixed bottom-5 left-4 right-4 flex max-h-[min(85vh,34rem)] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-[var(--panel-border)] bg-[var(--crt-deep)] shadow-[0_16px_48px_rgba(0,0,0,0.55),0_0_32px_rgba(79,195,247,0.18)] sm:bottom-6 sm:left-auto sm:right-6 sm:max-h-[min(92vh,36rem)] sm:w-[min(calc(100vw-3rem),22rem)]"
        >
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">

            {/* Header */}
            <div className="flex shrink-0 items-start gap-3 border-b border-[var(--panel-border)] bg-[var(--panel-bg)] px-4 py-3">
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--panel-border)] bg-[var(--crt-deep)] text-sm font-semibold text-[var(--phosphor-bright)]">
                AI
                <span
                  className="absolute bottom-1 right-1 h-2 w-2 rounded-full bg-emerald-400"
                  style={{ boxShadow: "0 0 6px rgb(74 222 128)" }}
                />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <h2
                  id="portfolio-ai-title"
                  className="glow-bright text-base leading-tight tracking-wide"
                >
                  {ASSISTANT_NAME}
                </h2>
                <p className="mt-1 text-[13px] text-[var(--phosphor-dim)]">
                  {subtitle()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="shrink-0 rounded-md border border-transparent px-2 py-1 text-lg leading-none text-[var(--phosphor-dim)] transition-colors hover:border-[var(--panel-border)] hover:bg-[var(--crt-deep)] hover:text-[var(--phosphor-bright)]"
                aria-label="Close chat"
              >
                ×
              </button>
            </div>

            {/* Messages — maps over the full history array from useChat */}
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-3 text-sm leading-relaxed">
              {messages.map((msg) => {
                const text = getTextFromMessage(msg);
                const isAssistant = msg.role === "assistant";
                return (
                  <div
                    key={msg.id}
                    className={`mb-3 ${isAssistant ? "" : "flex flex-col items-end"}`}
                  >
                    <div className={`mb-1 text-xs uppercase tracking-wider text-[var(--phosphor-dim)] ${isAssistant ? "" : "text-right"}`}>
                      {isAssistant ? "Assistant" : "You"}
                    </div>
                    <div
                      className={`max-w-[94%] rounded-lg border px-3 py-2 sm:max-w-[90%] ${
                        isAssistant
                          ? "border-[var(--panel-border)] bg-[var(--input-bg)]/80"
                          : "border-[var(--phosphor-dim)]/40 bg-[var(--panel-bg)]/50"
                      }`}
                    >
                      <div
                        className={
                          isAssistant
                            ? "glow whitespace-pre-wrap text-[var(--phosphor)]"
                            : "text-[var(--phosphor-bright)]"
                        }
                      >
                        {isAssistant ? <MessageBody text={text} /> : text}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Streaming typing indicator */}
              {isLoading && lastIsUser && (
                <div className="mb-3">
                  <div className="mb-1 text-xs uppercase tracking-wider text-[var(--phosphor-dim)]">
                    Assistant
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-[var(--panel-border)] bg-[var(--input-bg)]/80 px-3 py-2">
                    <span className="flex items-center gap-0.5" aria-hidden>
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--phosphor)]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--phosphor)] [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--phosphor)] [animation-delay:300ms]" />
                    </span>
                    <span className="text-[var(--phosphor-dim)]">GPT-4o is writing…</span>
                  </div>
                </div>
              )}

              {/* Error state */}
              {error && (
                <div className="mb-3 rounded-lg border border-red-500/35 bg-red-950/40 px-3 py-2 text-sm text-red-200/90">
                  <p className="font-medium text-red-100">Could not get a reply</p>
                  {error.message ? (
                    <p className="mt-1 whitespace-pre-wrap text-xs leading-snug text-red-200/85">
                      {error.message}
                    </p>
                  ) : null}
                  <p className="mt-2 text-xs text-red-200/80">
                    Common causes: OpenAI/Gemini{" "}
                    <strong className="font-normal">quota or billing</strong>, an
                    expired API key, or no network. Check{" "}
                    <code className="rounded bg-black/30 px-1">.env.local</code>{" "}
                    and provider dashboards.{" "}
                    <Link
                      href="/contact"
                      className="underline decoration-red-400/50 underline-offset-2 hover:text-red-50"
                    >
                      Contact Manish
                    </Link>
                  </p>
                </div>
              )}

              {/* Quick-prompt chips — only shown before first user message */}
              {!isLoading && messages.length <= 1 && (
                <div className="mt-4 border-t border-[var(--panel-border)] pt-4">
                  <p className="mb-2 text-xs uppercase tracking-wider text-[var(--phosphor-dim)]">
                    Try asking
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleQuickPrompt(p)}
                        className="rounded-md border border-[var(--panel-border)] bg-[var(--panel-bg)] px-3 py-1.5 text-left text-xs text-[var(--phosphor-bright)] transition-colors hover:border-[var(--phosphor-dim)] hover:bg-[var(--input-bg)]"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input — wired to handleInputChange & handleSubmit */}
            <div className="shrink-0 border-t border-[var(--panel-border)] bg-[var(--panel-bg)]/60 px-4 py-3">
              <form onSubmit={handleSubmit} className="flex gap-2">
                <label htmlFor="portfolio-ai-input" className="sr-only">
                  Message {ASSISTANT_NAME}
                </label>
                <input
                  id="portfolio-ai-input"
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder={`Message ${ASSISTANT_NAME}`}
                  disabled={isLoading}
                  autoFocus
                  className="crt-input flex-1 min-w-0 rounded-md py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="panel-btn shrink-0 !px-4 !py-2 text-sm disabled:opacity-40"
                >
                  Send
                </button>
              </form>
              <p className="mt-2 text-center text-[11px] text-[var(--phosphor-dim)]">
                Powered by GPT-4o · Streaming · Context-aware
              </p>
            </div>

          </div>
        </div>
      )}
    </aside>,
    document.body
  );
}
