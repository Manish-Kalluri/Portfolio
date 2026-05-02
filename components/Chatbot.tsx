"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import Link from "next/link";
import {
  useRef,
  useEffect,
  useState,
  Fragment,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { createPortal } from "react-dom";

/* ── helpers ─────────────────────────────────────────────────────────────── */

function getTextFromMessage(msg: UIMessage): string {
  return msg.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");
}

/** Converts [label](/path) markdown links → clickable Next.js links */
function MessageBody({ text }: { text: string }) {
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor)
      nodes.push(<Fragment key={key++}>{text.slice(cursor, match.index)}</Fragment>);
    nodes.push(
      <Link
        key={key++}
        href={match[2]}
        className="font-medium underline underline-offset-2 hover:opacity-80"
      >
        {match[1]}
      </Link>
    );
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length)
    nodes.push(<Fragment key={key++}>{text.slice(cursor)}</Fragment>);
  return nodes.length ? <>{nodes}</> : <>{text}</>;
}

/* Static welcome — never sent to the model (filtered by id:"welcome") */
const WELCOME: UIMessage = {
  id: "welcome",
  role: "assistant",
  parts: [
    {
      type: "text",
      text: "Hi there! 👋 I'm Manish's personal AI assistant. Ask me anything about his background, projects, skills, or how to get in touch.",
    },
  ],
};

const QUICK = [
  "Summarize Manish's background",
  "What are his cloud skills?",
  "Tell me about his ML projects",
  "How do I contact Manish?",
];

/* ── icons ───────────────────────────────────────────────────────────────── */

function ChatIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 2H4C2.9 2 2 2.9 2 4v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor">
      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
    </svg>
  );
}

/* ── Typing dots ─────────────────────────────────────────────────────────── */

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1 py-0.5">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="h-2 w-2 rounded-full bg-[#4fc3f7] opacity-70 animate-bounce"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error } = useChat({
    messages: [WELCOME],
    onError: (e) => console.error("[Chatbot]", e),
  });

  const isLoading = status === "submitted" || status === "streaming";
  const lastIsUser = messages[messages.length - 1]?.role === "user";

  /* Auto-scroll to bottom whenever messages update */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  /* Classic useChat API shapes — wired to v6 sendMessage */
  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    sendMessage({ text });
    setInput("");
  }

  function sendQuick(prompt: string) {
    if (isLoading) return;
    sendMessage({ text: prompt });
  }

  return createPortal(
    /* Full-screen non-intercepting wrapper */
    <div className="pointer-events-none fixed inset-0" style={{ zIndex: 2147483647 }}>

      {/* ── Toggle FAB ─────────────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close chat" : "Open AI assistant"}
        aria-expanded={isOpen}
        className={`
          pointer-events-auto
          fixed bottom-6 right-6
          flex h-14 w-14 items-center justify-center
          rounded-full
          bg-gradient-to-br from-[#1a6bb8] to-[#0d3b6e]
          text-white
          shadow-[0_4px_24px_rgba(13,59,110,0.7),0_0_0_2px_rgba(79,195,247,0.25)]
          transition-all duration-200
          hover:scale-110 hover:shadow-[0_8px_32px_rgba(13,59,110,0.9),0_0_20px_rgba(79,195,247,0.3)]
          active:scale-95
          ${isOpen ? "rotate-0" : ""}
        `}
      >
        {isOpen ? <CloseIcon /> : <ChatIcon />}
      </button>

      {/* ── Chat panel ─────────────────────────────────────────────────── */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Manish AI Assistant"
          className="
            pointer-events-auto
            fixed bottom-24 right-6
            flex w-80 flex-col overflow-hidden
            rounded-2xl
            border border-[rgba(79,195,247,0.18)]
            bg-[#07111f]
            shadow-[0_24px_60px_rgba(0,0,0,0.7),0_0_40px_rgba(13,59,110,0.4)]
            sm:w-96
          "
          style={{ height: 450 }}
        >

          {/* Header */}
          <div className="flex shrink-0 items-center gap-3 bg-gradient-to-r from-[#0d3b6e] to-[#134a8a] px-4 py-3">
            {/* Avatar */}
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1a6bb8] shadow-[0_0_12px_rgba(79,195,247,0.4)]">
              <span className="text-sm font-bold text-white">AI</span>
              {/* Online indicator */}
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#0d3b6e] bg-emerald-400 shadow-[0_0_6px_rgba(74,222,128,0.8)]" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-tight text-white" style={{ fontFamily: "system-ui, sans-serif", fontSize: 14 }}>
                Manish AI Assistant
              </p>
              <p className="mt-0.5 text-[12px] leading-none text-[#93c5fd]">
                {isLoading ? (
                  <span className="italic">
                    {status === "streaming" ? "Streaming…" : "Thinking…"}
                  </span>
                ) : (
                  "Usually replies in a few seconds"
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="shrink-0 rounded-lg p-1 text-[#93c5fd] transition-colors hover:bg-white/10 hover:text-white"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Message feed — scrollable */}
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4 text-sm" style={{ fontFamily: "system-ui, sans-serif" }}>

            {messages.map((msg) => {
              const text = getTextFromMessage(msg);
              const isAI = msg.role === "assistant";

              return (
                <div
                  key={msg.id}
                  className={`flex ${isAI ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`
                      max-w-[82%] rounded-2xl px-4 py-2.5 leading-relaxed
                      ${isAI
                        ? "rounded-tl-sm bg-[#0d2040] text-[#b3e5fc]"
                        : "rounded-tr-sm bg-gradient-to-br from-[#1a6bb8] to-[#0d4480] text-white"
                      }
                    `}
                  >
                    {isAI ? (
                      <MessageBody text={text} />
                    ) : (
                      text
                    )}
                  </div>
                </div>
              );
            })}

            {/* Streaming typing indicator */}
            {isLoading && lastIsUser && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-sm bg-[#0d2040] px-4 py-2.5">
                  <TypingDots />
                </div>
              </div>
            )}

            {/* Error bubble */}
            {error && (
              <div className="flex justify-start">
                <div className="max-w-[82%] rounded-2xl rounded-tl-sm bg-red-950/60 px-4 py-2.5 text-sm text-red-300 leading-relaxed">
                  Something went wrong. Check your API keys or{" "}
                  <Link href="/contact" className="underline underline-offset-2 hover:text-red-200">
                    contact Manish directly
                  </Link>.
                </div>
              </div>
            )}

            {/* Quick-prompt chips — shown before first user message */}
            {!isLoading && messages.length <= 1 && (
              <div className="mt-1">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#1a6e8a]">
                  Suggested
                </p>
                <div className="flex flex-col gap-1.5">
                  {QUICK.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendQuick(p)}
                      className="w-full rounded-xl border border-[#0d3b6e] bg-[#04122a] px-3 py-2 text-left text-[13px] text-[#4fc3f7] transition-colors hover:border-[#1a6e8a] hover:bg-[#081833]"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Auto-scroll anchor */}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="shrink-0 border-t border-[#0d3b6e] bg-[#04122a] px-3 py-3">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <label htmlFor="chatbot-input" className="sr-only">
                Message Manish AI
              </label>
              <input
                id="chatbot-input"
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder="Message Manish AI..."
                disabled={isLoading}
                autoFocus
                className="
                  flex-1 rounded-xl border border-[#0d3b6e] bg-[#07111f]
                  px-3 py-2.5 text-sm text-[#b3e5fc] outline-none
                  placeholder-[#1a6e8a]
                  focus:border-[#1a6bb8] focus:ring-1 focus:ring-[#1a6bb8]/50
                  disabled:opacity-50
                  transition-colors
                "
                style={{ fontFamily: "system-ui, sans-serif" }}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="
                  flex h-9 w-9 shrink-0 items-center justify-center
                  rounded-xl
                  bg-gradient-to-br from-[#1a6bb8] to-[#0d3b6e]
                  text-white shadow-sm
                  transition-all hover:scale-105 hover:shadow-[0_0_12px_rgba(79,195,247,0.3)]
                  disabled:opacity-40 disabled:hover:scale-100
                "
              >
                <SendIcon />
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] text-[#1a6e8a]" style={{ fontFamily: "system-ui, sans-serif" }}>
              Powered by GPT-4o · Streaming · Context-aware
            </p>
          </div>

        </div>
      )}
    </div>,
    document.body
  );
}
