"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { AVATAR_LAYOUT_ID } from "./avatarLayoutId";

interface ChatAvatarProps {
  /** Join the hero avatar's shared-layout flight into the modal. */
  sharedFlight: boolean;
}

export default function ChatAvatar({ sharedFlight }: ChatAvatarProps) {
  return (
    <div className="flex justify-center mb-4">
      <motion.div
        layoutId={sharedFlight ? AVATAR_LAYOUT_ID : undefined}
        className="w-16 h-16"
      >
        <div className="animate-pop-pulse w-full h-full rounded-full overflow-hidden glass ring-2 ring-[rgba(var(--accent-primary-rgb),0.3)]">
          <Image
            src="/images/avatar.jpg"
            alt="Aditya Paruchuri"
            width={64}
            height={64}
            className="w-full h-full object-cover"
          />
        </div>
      </motion.div>
    </div>
  );
}
