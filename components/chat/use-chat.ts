"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_TURNS, type ChatEvent, type ChatMessage } from "@/lib/chat";

export type ChatStatus = "idle" | "waiting" | "streaming";

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"live" | "demo" | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  const run = useCallback(async (history: ChatMessage[]) => {
    const abort = new AbortController();
    request.current = abort;
    setError(null);
    setMessages(history);
    setStatus("waiting");
    let answer = "";
    let failure: string | null = null;

    let frame = 0;
    const draw = () => {
      frame = 0;
      if (request.current !== abort) return;
      setStatus("streaming");
      setMessages([...history, { role: "assistant", content: answer }]);
    };

    const handle = (event: ChatEvent) => {
      if (event.type === "start") setMode(event.mode);
      if (event.type === "error") failure = event.message;
      if (event.type === "delta") {
        answer += event.text;
        // Draw at most once per frame, however fast the text arrives.
        frame ||= requestAnimationFrame(draw);
      }
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Keep recent turns only, always starting from a visitor turn.
        body: JSON.stringify({ messages: history.slice(-(MAX_TURNS - 1)) }),
        signal: abort.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "The assistant isn't responding. Please try again.");
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) if (line) handle(JSON.parse(line) as ChatEvent);
      }
      if (!answer && !failure) failure = "No answer arrived. Please try again.";
    } catch (e) {
      if (!abort.signal.aborted) {
        failure = e instanceof TypeError ? "You seem to be offline. Check your connection and try again." : (e as Error).message;
      }
    }
    cancelAnimationFrame(frame);
    if (request.current !== abort) return;
    // A cut-off turn is removed, so the history always alternates.
    setMessages(failure || !answer ? history : [...history, { role: "assistant", content: answer }]);
    setError(failure);
    setStatus("idle");
  }, []);

  const send = useCallback(
    (text: string) => {
      const content = text.trim();
      if (!content || status !== "idle") return;
      const settled = messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
      void run([...settled, { role: "user", content }]);
    },
    [messages, run, status],
  );

  const retry = useCallback(() => void run(messages), [messages, run]);
  const stop = useCallback(() => request.current?.abort(), []);
  const reset = useCallback(() => {
    request.current?.abort();
    request.current = null;
    setMessages([]);
    setError(null);
    setStatus("idle");
  }, []);

  return { messages, status, error, mode, send, retry, stop, reset };
}
