"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useChat } from "./ChatProvider";

// Share of the hero that must be on screen to count as "still in view".
const HERO_VISIBLE_RATIO = 0.2;

export default function FloatingChatLauncher() {
  const { isOpen, openChat } = useChat();
  const pathname = usePathname();
  // Stays false until we've looked at the page, so SSR and first paint
  // never flash the launcher on top of the hero.
  const [pageReady, setPageReady] = useState(false);
  const [heroInView, setHeroInView] = useState(true);

  useEffect(() => {
    const hero = document.getElementById("home");
    if (!hero) {
      // Pages without the hero (e.g. /resume) have no avatar to click.
      setHeroInView(false);
      setPageReady(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroInView(entry.intersectionRatio >= HERO_VISIBLE_RATIO);
        setPageReady(true);
      },
      { threshold: [0, HERO_VISIBLE_RATIO] }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [pathname]);

  const visible = pageReady && !heroInView && !isOpen;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="floating-chat-launcher"
          type="button"
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.9 }}
          transition={{ duration: 0.25 }}
          onClick={() => openChat("floating")}
          aria-label="Chat with virtual Aditya"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full glass glass-solid border border-fg/10 p-1.5 sm:pr-4 shadow-xl hover-accent-shadow-strong hover:scale-105 transition-transform duration-200"
        >
          <span className="relative h-11 w-11 shrink-0">
            <Image
              src="/images/avatar.jpg"
              alt=""
              width={44}
              height={44}
              className="h-full w-full rounded-full object-cover"
            />
            <span
              aria-hidden
              className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-[var(--bg-primary)]"
            />
          </span>
          <span className="hidden sm:block text-sm font-semibold text-fg/90">
            Ask Aditya
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
