"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { useChat } from "./use-chat";

const ChatPanel = dynamic(() => import("./chat-panel"), { ssr: false });

export function Assistant() {
  const [open, setOpen] = useState(false);
  const chat = useChat();
  const launcher = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus());
  }, []);

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Ask Umar's AI Assistant"
        className={`btn btn-primary fixed bottom-4 right-4 z-40 size-14 p-0! sm:bottom-6 sm:right-6 sm:h-12 sm:w-auto sm:px-5! ${open ? "invisible" : ""}`}
      >
        <MessageCircle size={21} aria-hidden />
        <span className="hidden sm:inline">Ask Umar&apos;s AI</span>
      </button>
      <AnimatePresence>{open && <ChatPanel chat={chat} onClose={close} />}</AnimatePresence>
    </>
  );
}
