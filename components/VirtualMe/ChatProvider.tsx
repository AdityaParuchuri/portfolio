"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ChatOpenSource } from "@/lib/chatOpenLog";
import ChatModal from "./ChatModal";
import FloatingChatLauncher from "./FloatingChatLauncher";
import { isChatBusy, useVirtualMeChat } from "./useVirtualMeChat";

// Entry points that sit next to the hero avatar. For these the avatar can
// fly into the modal; from anywhere else (nav, floating launcher) the hero
// avatar may be scrolled off-screen, so the modal just fades in.
const AVATAR_FLIGHT_SOURCES: readonly ChatOpenSource[] = ["avatar", "hero_button", "chip"];

interface ChatContextValue {
  isOpen: boolean;
  openChat: (source: ChatOpenSource) => void;
  /** Open the chat and send `question` (unless a reply is already in flight). */
  askQuestion: (question: string, source: ChatOpenSource) => void;
  closeChat: () => void;
  chat: ReturnType<typeof useVirtualMeChat>;
  /** Whether the hero avatar should animate into the modal's avatar. */
  sharedAvatarFlight: boolean;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function useChat(): ChatContextValue {
  const value = useContext(ChatContext);
  if (!value) throw new Error("useChat must be used inside <ChatProvider>");
  return value;
}

// Fire-and-forget: analytics must never block or break opening the chat.
function trackChatOpen(source: ChatOpenSource) {
  try {
    void fetch("/api/chat-open", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore
  }
}

export default function ChatProvider({ children }: { children: ReactNode }) {
  const chat = useVirtualMeChat();
  const [isOpen, setIsOpen] = useState(false);
  const [openSource, setOpenSource] = useState<ChatOpenSource | null>(null);

  const openChat = useCallback(
    (source: ChatOpenSource) => {
      if (!isOpen) trackChatOpen(source);
      setOpenSource(source);
      setIsOpen(true);
    },
    [isOpen]
  );

  const closeChat = useCallback(() => setIsOpen(false), []);

  const { status, sendMessage } = chat;
  const askQuestion = useCallback(
    (question: string, source: ChatOpenSource) => {
      openChat(source);
      if (!isChatBusy(status)) void sendMessage(question);
    },
    [openChat, status, sendMessage]
  );

  const value = useMemo<ChatContextValue>(
    () => ({
      isOpen,
      openChat,
      askQuestion,
      closeChat,
      chat,
      sharedAvatarFlight:
        openSource !== null && AVATAR_FLIGHT_SOURCES.includes(openSource),
    }),
    [isOpen, openChat, askQuestion, closeChat, chat, openSource]
  );

  return (
    <ChatContext.Provider value={value}>
      {children}
      <FloatingChatLauncher />
      <ChatModal />
    </ChatContext.Provider>
  );
}
