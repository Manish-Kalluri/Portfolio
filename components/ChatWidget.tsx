"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import Link from "next/link";
import { useRef, useEffect, useState, FormEvent, Fragment } from "react";

const WELCOME_MESSAGE: UIMessage = {
  id: "welcome",
  role: "assistant",
  parts: [
    {
      type: "text",
      text: "DIAGNOSTIC CONSOLE ONLINE.\nAsk me anything about Manish — projects, skills, education, certifications, or running.",
    },
  ],
};

/** Converts [label](/path) markdown links to Next.js <Link> elements */
function MessageBody({ text }: { text: string }) {
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor) {
      nodes.push(<Fragment key={key++}>{text.slice(cursor, match.index)}</Fragment>);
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
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error } = useChat({
    messages: [WELCOME_MESSAGE],
    onError: (e) => console.error("useChat error:", e),
  });

  const isLoading = status === "submitted" || status === "streaming";
  const lastIsUser = messages[messages.length - 1]?.role === "user";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    sendMessage({ text: inputValue.trim() });
    setInputValue("");
  }

  return (
    /* Invisible full-screen overlay that does NOT intercept clicks */
    <div className="pointer-events-none fixed inset-0 z-[9000]">
      {/* Toggle button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="panel-btn pointer-events-auto fixed bottom-5 right-5 shadow-lg"
        style={{ fontSize: 16, padding: "10px 16px" }}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close chat" : "Open assistant"}
      >
        {isOpen ? "[X] CLOSE" : "[?] DIAG"}
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div
          className="pointer-events-auto fixed bottom-20 right-5 flex flex-col overflow-hidden rounded-lg border border-[var(--panel-border)] bg-[var(--crt-deep)]"
          style={{
            width: "min(calc(100vw - 1.5rem), 22rem)",
            height: "28rem",
            boxShadow: "0 0 32px rgba(79,195,247,0.2), 0 0 4px rgba(79,195,247,0.08)",
          }}
        >
          {/* Header */}
          <div className="flex shrink-0 items-center gap-2 border-b border-[var(--panel-border)] bg-[var(--panel-bg)] px-4 py-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[var(--phosphor)]"
              style={{ boxShadow: "0 0 6px var(--phosphor-glow)" }}
            />
            <span className="glow text-sm tracking-widest">
              DIAGNOSTIC_CONSOLE v2.0
            </span>
            <span className="ml-auto text-xs text-[var(--phosphor-dim)]">
              {status === "streaming" ? "▮ streaming" : status === "submitted" ? "▮ thinking" : "ready"}
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed">
            {messages.map((msg) => {
              const text = getTextFromMessage(msg);
              return (
                <div key={msg.id} className="mb-3">
                  <div className="mb-0.5 text-xs text-[var(--phosphor-dim)]">
                    {msg.role === "user" ? "user@terminal:~$" : "sys@manish:~$"}
                  </div>
                  <div
                    className={
                      msg.role === "user"
                        ? "text-[var(--phosphor-bright)]"
                        : "glow whitespace-pre-wrap"
                    }
                  >
                    {msg.role === "assistant" ? (
                      <MessageBody text={text} />
                    ) : (
                      text
                    )}
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isLoading && lastIsUser && (
              <div className="mb-3">
                <div className="mb-0.5 text-xs text-[var(--phosphor-dim)]">sys@manish:~$</div>
                <span className="glow cursor-blink" />
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="mb-3 text-red-400/90">
                <div className="mb-0.5 text-xs text-[var(--phosphor-dim)]">sys@manish:~$</div>
                Assistant unavailable.{" "}
                <Link href="/contact" className="glow-bright underline underline-offset-2">
                  Get in touch with Manish
                </Link>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex shrink-0 items-center border-t border-[var(--panel-border)]"
          >
            <span className="px-3 text-sm text-[var(--phosphor-dim)]">{">"}</span>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="enter query..."
              disabled={isLoading}
              className="flex-1 bg-transparent py-3 pr-2 text-sm text-[var(--phosphor)] placeholder-[var(--phosphor-dim)] outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="px-3 py-3 text-[var(--phosphor)] transition-opacity hover:opacity-80 disabled:opacity-30"
              aria-label="Send"
            >
              [↵]
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
