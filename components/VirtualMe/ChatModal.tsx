"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useChat } from "./ChatProvider";
import ChatAvatar from "./ChatAvatar";
import StarterChips from "./StarterChips";
import { STARTER_QUESTIONS } from "./starterQuestions";

export default function ChatModal() {
  const { isOpen, closeChat: onClose, chat, sharedAvatarFlight } = useChat();
  const { messages, status, error, sendMessage, retryLastMessage } = chat;
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    isNearBottomRef.current = distanceFromBottom < 60;
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !isNearBottomRef.current) return;
    // Instant, not smooth: a smooth scroll fires onScroll events mid-animation,
    // which handleScroll reads as the user having scrolled away, incorrectly
    // suppressing the next auto-scroll during rapid token-by-token streaming.
    el.scrollTop = el.scrollHeight;
  }, [messages, status]);

  const isCapped = status === "capped";
  const isUnavailable = status === "unavailable";
  const isBusy = status === "thinking" || status === "streaming" || isCapped || isUnavailable;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isBusy) return;
    sendMessage(input);
    setInput("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] flex items-start justify-center pt-[10vh] sm:pt-[14vh] bg-black/80 backdrop-blur-sm px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            className="glass glass-solid w-full max-w-md rounded-2xl border border-fg/10 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                <span className="gradient-text">Ask Aditya</span>
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-fg/10 transition-colors duration-200"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ChatAvatar sharedFlight={sharedAvatarFlight} />

            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="space-y-3 max-h-80 overflow-y-auto mb-4 pr-1 no-scrollbar"
            >
              {messages.length === 0 && status !== "thinking" && (
                <div className="space-y-3">
                  <p className="text-sm text-fg/65">
                    Ask me anything about my background, projects, or experience.
                    Not sure where to start? Try one of these:
                  </p>
                  <StarterChips
                    questions={STARTER_QUESTIONS}
                    onPick={(question) => void sendMessage(question)}
                    disabled={isBusy}
                  />
                </div>
              )}

              {messages.map((turn, i) => (
                <div key={i} className={turn.role === "user" ? "text-right" : "text-left"}>
                  <p
                    className={`inline-block px-3 py-2 rounded-lg text-sm max-w-[85%] text-left ${
                      turn.role === "user"
                        ? "glass"
                        : "accent-gradient-soft accent-text"
                    }`}
                  >
                    {turn.content}
                  </p>
                </div>
              ))}

              {status === "thinking" && (
                <div className="flex items-center gap-2 text-sm text-fg/65">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Thinking...</span>
                </div>
              )}

              {status === "error" && (
                <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                  <span>{error}</span>
                  <button
                    onClick={retryLastMessage}
                    className="underline hover:text-red-700 dark:hover:text-red-300 transition-colors duration-200 shrink-0"
                  >
                    Try again
                  </button>
                </div>
              )}

              {(isCapped || isUnavailable) && (
                <p className="text-sm text-fg/65">{error}</p>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isCapped ? "Session complete" : isUnavailable ? "Unavailable right now" : "Ask a question..."
                }
                disabled={isCapped || isUnavailable}
                className="flex-1 rounded-lg bg-fg/5 border border-fg/10 px-3 py-2 text-sm text-fg placeholder:text-fg/60 accent-focus focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isBusy}
                className="btn-accent-solid rounded-lg px-3 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
