import { env, exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { hashVisitor } from "../lib/visitLog";

function postChatOpen(body: unknown, headers: Record<string, string> = {}) {
  return exports.default.fetch("http://example.com/api/chat-open", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("/api/chat-open", () => {
  it("returns 204 and records the open in chat_opens", async () => {
    const testIp = `test-chatopen-${crypto.randomUUID()}`;

    const response = await postChatOpen({ source: "floating" }, { "cf-connecting-ip": testIp });
    expect(response.status).toBe(204);

    const expectedHash = await hashVisitor(testIp, env.VISITOR_HASH_SALT);

    // The D1 write happens in ctx.waitUntil after the response, so poll briefly.
    let results: unknown[] = [];
    for (let attempt = 0; attempt < 20; attempt++) {
      ({ results } = await env.VISITS_DB.prepare(
        "SELECT * FROM chat_opens WHERE visitor_hash = ?"
      )
        .bind(expectedHash)
        .all());
      if (results.length > 0) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({ source: "floating" });
  });

  it("rejects an unknown source with 400 and writes nothing", async () => {
    const testIp = `test-chatopen-bad-${crypto.randomUUID()}`;

    const response = await postChatOpen({ source: "bogus" }, { "cf-connecting-ip": testIp });
    expect(response.status).toBe(400);

    const expectedHash = await hashVisitor(testIp, env.VISITOR_HASH_SALT);
    const { results } = await env.VISITS_DB.prepare(
      "SELECT * FROM chat_opens WHERE visitor_hash = ?"
    )
      .bind(expectedHash)
      .all();
    expect(results).toHaveLength(0);
  });

  it("rejects a malformed body with 400", async () => {
    const response = await postChatOpen("not json");
    expect(response.status).toBe(400);
  });
});
