import { describe, expect, it } from "vitest";
import { isChatOpenSource, logChatOpen } from "../lib/chatOpenLog";
import { hashVisitor, type VisitDb, type VisitKvStore } from "../lib/visitLog";

interface FakeRow {
  opened_at: string;
  visitor_hash: string;
  source: string;
}

function createFakes() {
  const rows: FakeRow[] = [];
  const store = new Map<string, string>();

  const db: VisitDb = {
    prepare(query: string) {
      return {
        bind(...values: unknown[]) {
          return {
            async run() {
              if (query.startsWith("INSERT")) {
                const [opened_at, visitor_hash, source] = values as [string, string, string];
                rows.push({ opened_at, visitor_hash, source });
              } else if (query.startsWith("DELETE")) {
                const [cutoff] = values as [string];
                for (let i = rows.length - 1; i >= 0; i--) {
                  if (rows[i].opened_at < cutoff) rows.splice(i, 1);
                }
              }
            },
          };
        },
      };
    },
  };

  const kv: VisitKvStore = {
    async get(key) {
      return store.get(key) ?? null;
    },
    async put(key, value) {
      store.set(key, value);
    },
  };

  return { db, kv, rows };
}

describe("isChatOpenSource", () => {
  it("accepts known sources and rejects everything else", () => {
    expect(isChatOpenSource("avatar")).toBe(true);
    expect(isChatOpenSource("floating")).toBe(true);
    expect(isChatOpenSource("nope")).toBe(false);
    expect(isChatOpenSource(undefined)).toBe(false);
    expect(isChatOpenSource(42)).toBe(false);
  });
});

describe("logChatOpen (fake db)", () => {
  const now = new Date("2026-12-18T12:00:00.000Z");

  it("inserts a row with the hashed visitor id and source", async () => {
    const { db, kv, rows } = createFakes();

    await logChatOpen({ db, kv, ip: "1.2.3.4", salt: "salt", source: "chip", now });

    expect(rows).toEqual([
      {
        opened_at: now.toISOString(),
        visitor_hash: await hashVisitor("1.2.3.4", "salt"),
        source: "chip",
      },
    ]);
  });

  it("logs a visitor's repeat opens from the same source once per day", async () => {
    const { db, kv, rows } = createFakes();

    for (let i = 0; i < 3; i++) {
      await logChatOpen({ db, kv, ip: "1.2.3.4", salt: "salt", source: "avatar", now });
    }

    expect(rows).toHaveLength(1);
  });

  it("logs different sources, visitors, and days separately", async () => {
    const { db, kv, rows } = createFakes();
    const tomorrow = new Date("2026-12-19T12:00:00.000Z");

    await logChatOpen({ db, kv, ip: "1.2.3.4", salt: "salt", source: "avatar", now });
    await logChatOpen({ db, kv, ip: "1.2.3.4", salt: "salt", source: "hero_button", now });
    await logChatOpen({ db, kv, ip: "5.6.7.8", salt: "salt", source: "avatar", now });
    await logChatOpen({ db, kv, ip: "1.2.3.4", salt: "salt", source: "avatar", now: tomorrow });

    expect(rows).toHaveLength(4);
  });

  it("deletes rows older than the retention window", async () => {
    const { db, kv, rows } = createFakes();
    rows.push({ opened_at: "2026-01-01T00:00:00.000Z", visitor_hash: "old", source: "avatar" });

    await logChatOpen({ db, kv, ip: "1.2.3.4", salt: "salt", source: "avatar", now });

    expect(rows.map((r) => r.visitor_hash)).not.toContain("old");
    expect(rows).toHaveLength(1);
  });
});
