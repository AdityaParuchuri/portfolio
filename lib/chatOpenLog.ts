import { hashVisitor, type VisitDb, type VisitKvStore } from "./visitLog";

// Where the visitor clicked to open the chat modal.
export const CHAT_OPEN_SOURCES = [
  "avatar",
  "hero_button",
  "chip",
  "floating",
] as const;

export type ChatOpenSource = (typeof CHAT_OPEN_SOURCES)[number];

export function isChatOpenSource(value: unknown): value is ChatOpenSource {
  return (
    typeof value === "string" &&
    (CHAT_OPEN_SOURCES as readonly string[]).includes(value)
  );
}

export interface LogChatOpenParams {
  db: VisitDb;
  kv: VisitKvStore;
  ip: string;
  salt: string;
  source: ChatOpenSource;
  now?: Date;
}

const DEDUPE_TTL_SECONDS = 60 * 60 * 24;
const RETENTION_DAYS = 90;

export function chatOpenDedupeKey(
  visitorHash: string,
  source: ChatOpenSource,
  now: Date
): string {
  const date = now.toISOString().slice(0, 10);
  return `chatopen:${visitorHash}:${date}:${source}`;
}

// One row per visitor, per day, per source -- matching how visits are
// deduplicated, so "visitors who opened the chat" divides cleanly by
// "visitors" in the visits table. Repeated opens (and anyone hammering the
// endpoint) are absorbed by the KV key rather than written to D1.
export async function logChatOpen({
  db,
  kv,
  ip,
  salt,
  source,
  now = new Date(),
}: LogChatOpenParams): Promise<void> {
  const visitorHash = await hashVisitor(ip, salt);
  const key = chatOpenDedupeKey(visitorHash, source, now);

  const alreadySeen = await kv.get(key);
  if (alreadySeen) return;

  await kv.put(key, "1", { expirationTtl: DEDUPE_TTL_SECONDS });

  await db
    .prepare(
      "INSERT INTO chat_opens (opened_at, visitor_hash, source) VALUES (?, ?, ?)"
    )
    .bind(now.toISOString(), visitorHash, source)
    .run();

  const cutoff = new Date(now.getTime() - RETENTION_DAYS * 24 * 60 * 60 * 1000);
  await db
    .prepare("DELETE FROM chat_opens WHERE opened_at < ?")
    .bind(cutoff.toISOString())
    .run();
}
