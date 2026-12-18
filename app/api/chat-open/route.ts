import { getCloudflareContext } from "@opennextjs/cloudflare";
import { isChatOpenSource, logChatOpen } from "@/lib/chatOpenLog";

export async function POST(request: Request) {
  let source: unknown;
  try {
    ({ source } = (await request.json()) as { source?: unknown });
  } catch {
    return Response.json({ error: "invalid_body" }, { status: 400 });
  }

  if (!isChatOpenSource(source)) {
    return Response.json({ error: "invalid_source" }, { status: 400 });
  }

  const { env, ctx } = await getCloudflareContext();
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";

  ctx.waitUntil(
    logChatOpen({
      db: env.VISITS_DB,
      kv: env.RATE_LIMIT_KV,
      ip,
      salt: env.VISITOR_HASH_SALT,
      source,
    })
  );

  return new Response(null, { status: 204 });
}
