import { redisConfig } from "./rateLimit.ts";

/**
 * One tap, one enquiry. The form gives each submission an id and sends the same id again when the visitor retries after
 * a dropped connection. The first request to arrive takes the id; a repeat gets the reference the first one was given.
 * Shared between servers with the Redis store the rate limit uses; without it, within one server. The sheet is the
 * second check (quote-sheet.ts findReference).
 */
const KEEP_S = 6 * 3600;
const memory = new Map<string, { value: string; until: number }>();
const BUSY = "busy";

async function redis(command: string[]): Promise<unknown> {
  const cfg = redisConfig()!;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(1500),
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: unknown };
  if (out.error) throw new Error("redis error");
  return out.result;
}

export type Claim = { state: "new" } | { state: "done"; reference: string } | { state: "busy" };
const read = (v: string): Claim => (v === BUSY ? { state: "busy" } : { state: "done", reference: v });

export async function claim(id: string, now = Date.now()): Promise<Claim> {
  if (!id) return { state: "new" };
  const mine = memory.get(id);
  if (mine && mine.until > now) return read(mine.value);
  if (redisConfig()) {
    try {
      const key = `sub:${id}`;
      // Two minutes is longer than one request may run: a server that died does not block the retry for ever.
      if ((await redis(["SET", key, BUSY, "NX", "EX", "120"])) !== "OK") {
        const v = await redis(["GET", key]);
        if (typeof v === "string") return read(v);
      }
    } catch (e) {
      console.warn("[quote] shared lock unavailable, using memory", (e as Error).message);
    }
  }
  if (memory.size > 500) memory.forEach((v, k) => v.until <= now && memory.delete(k));
  memory.set(id, { value: BUSY, until: now + 120000 });
  return { state: "new" };
}

/** The enquiry is saved: a repeat gets this reference. Without a reference the id is free again. */
export async function settle(id: string, reference: string | null, now = Date.now()): Promise<void> {
  if (!id) return;
  if (reference) memory.set(id, { value: reference, until: now + KEEP_S * 1000 });
  else memory.delete(id);
  if (!redisConfig()) return;
  try {
    await redis(reference ? ["SET", `sub:${id}`, reference, "EX", String(KEEP_S)] : ["DEL", `sub:${id}`]);
  } catch {
    /* the memory copy still answers a repeat on this server */
  }
}

/** Wait for the first request to finish, then answer like it did. */
export async function claimOrWait(id: string, tries = 16, everyMs = 500): Promise<Claim> {
  let c = await claim(id);
  for (let i = 0; c.state === "busy" && i < tries; i++) {
    await new Promise((r) => setTimeout(r, everyMs));
    c = await claim(id);
  }
  return c;
}
