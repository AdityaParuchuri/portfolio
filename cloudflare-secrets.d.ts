// Secrets (wrangler secret put / .dev.vars) aren't declared in wrangler.jsonc,
// so `wrangler types` only knows about them where a .dev.vars file exists --
// i.e. never on a clean checkout such as a Cloudflare build. Declaring them
// here keeps the type-check green everywhere. Identical to what wrangler
// generates locally, so the two merge without conflict.
declare global {
  interface CloudflareEnv {
    VISITOR_HASH_SALT: string;
  }
}

export {};
