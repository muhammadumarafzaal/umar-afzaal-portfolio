"use client";

import { memo, useEffect, useRef, useState, type FormEvent } from "react";
import Markdown from "react-markdown";
import { motion } from "framer-motion";
import { ArrowUp, RotateCcw, Square, X } from "lucide-react";
import { MAX_MESSAGE } from "@/lib/chat";
import type { useChat } from "./use-chat";

const suggestions = [
  "What does Umar specialize in?",
  "Explain the Isnad AI architecture",
  "What is Corrective RAG?",
  "Tell me about PatchPilot",
  "What experience does he have with LangGraph?",
  "How can I contact him?",
];

/** Memoized so a streaming reply doesn't re-parse the answers above it. */
const Answer = memo(function Answer({ text, partial }: { text: string; partial: boolean }) {
  return (
    <div className="answer">
      <Markdown
        disallowedElements={["img"]}
        components={{
          a: ({ href, children }) =>
            href?.startsWith("http") ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <a href={href}>{children}</a>
            ),
        }}
      >
        {/* Hold back a half-arrived link instead of flashing its raw Markdown. */}
        {partial ? text.replace(/\[[^\]]*(\]\([^)]*)?$/, "") : text}
      </Markdown>
    </div>
  );
});

export default function ChatPanel({ chat, onClose }: { chat: ReturnType<typeof useChat>; onClose: () => void }) {
  const { messages, status, error, mode, send, retry, stop, reset } = chat;
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const busy = status !== "idle";

  useEffect(() => input.current?.focus(), []);

  useEffect(() => {
    if (pinned.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, status, error]);

  const ask = (text: string) => {
    pinned.current = true;
    send(text);
    setDraft("");
    input.current?.focus();
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!busy && draft.trim()) ask(draft);
  };

  return (
    <motion.div
      role="dialog"
      aria-labelledby="chat-title"
      data-lenis-prevent
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.98 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="fixed inset-0 z-50 flex origin-bottom-right flex-col bg-deep shadow-[0_30px_90px_-20px_rgb(0_0_0/0.9),0_0_80px_-30px_rgb(124_61_255/0.8)] sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(42rem,calc(100svh-3rem))] sm:w-[26rem] sm:rounded-panel sm:border sm:border-line"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line py-3 pl-5 pr-2">
        <div>
          <h2 id="chat-title" className="font-semibold">
            Ask Umar&apos;s AI Assistant
          </h2>
          <p className="text-sm text-soft">
            {mode === "demo" ? "Answering from saved portfolio facts" : "Answers from his verified portfolio"}
          </p>
        </div>
        <div className="flex">
          {messages.length > 0 && (
            <button type="button" onClick={reset} aria-label="Start a new conversation" className="grid size-11 place-items-center rounded-full text-soft hover:text-text">
              <RotateCcw size={18} aria-hidden />
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close assistant" className="grid size-11 place-items-center rounded-full text-soft hover:text-text">
            <X size={20} aria-hidden />
          </button>
        </div>
      </div>

      <div
        ref={log}
        role="log"
        aria-label="Conversation"
        aria-busy={busy}
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
        className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5"
      >
        {messages.length === 0 && (
          <div>
            <p className="text-lead">Ask about Umar&apos;s projects, skills or experience.</p>
            <ul className="mt-5 space-y-2">
              {suggestions.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => ask(s)}
                    className="min-h-11 w-full rounded-xl border border-line bg-raised px-4 py-2.5 text-left transition-colors hover:border-violet-lit"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {messages.map((m, i) =>
          m.role === "user" ? (
            <p key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-[#5b27cf] px-4 py-2.5">
              <span className="sr-only">You: </span>
              {m.content}
            </p>
          ) : (
            <div key={i} className="break-words">
              <span className="sr-only">Assistant: </span>
              <Answer text={m.content} partial={status === "streaming" && i === messages.length - 1} />
            </div>
          ),
        )}
        {status === "waiting" && (
          <div className="flex gap-1.5 py-2" role="status">
            <span className="sr-only">Thinking</span>
            {[0, 1, 2].map((i) => (
              <span key={i} aria-hidden className="think size-2 rounded-full bg-violet-lit" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-xl border border-[#8c3a50] bg-[#2a101d] px-4 py-3">
            <p>{error}</p>
            <button type="button" onClick={retry} className="link mt-1 min-h-11 font-semibold">
              Try again
            </button>
          </div>
        )}
      </div>

      <form onSubmit={submit} className="border-t border-line p-3">
        <div className="flex items-end gap-2">
          <label htmlFor="chat-input" className="sr-only">
            Your question
          </label>
          <textarea
            id="chat-input"
            ref={input}
            rows={1}
            value={draft}
            maxLength={MAX_MESSAGE}
            placeholder="Ask a question"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
            }}
            className="field field-sizing-content max-h-32 min-h-12 resize-none placeholder:text-soft"
          />
          {busy ? (
            <button type="button" onClick={stop} aria-label="Stop answering" className="btn btn-quiet size-12 shrink-0 p-0!">
              <Square size={16} fill="currentColor" aria-hidden />
            </button>
          ) : (
            <button type="submit" disabled={!draft.trim()} aria-label="Send question" className="btn btn-primary size-12 shrink-0 p-0! disabled:opacity-50">
              <ArrowUp size={20} aria-hidden />
            </button>
          )}
        </div>
        <p className="px-1 pt-2 text-sm text-soft">AI can make mistakes, and chats may be logged. Please don&apos;t share personal details.</p>
      </form>
    </motion.div>
  );
}
