import arcjet, { detectBot, shield, tokenBucket } from "@arcjet/next";

const key = process.env.ARCJET_KEY;

const aj = key
  ? arcjet({
      key,
      rules: [
        shield({ mode: "LIVE" }),
        detectBot({ mode: "LIVE", allow: ["CATEGORY:SEARCH_ENGINE", "CATEGORY:PREVIEW"] }),
        tokenBucket({ mode: "LIVE", refillRate: 30, interval: "1m", capacity: 60 }),
      ],
    })
  : null;

export async function enforceArcjet(req: Request) {
  if (!aj) return null;
  const decision = await aj.protect(req, { requested: 1 });
  if (!decision.isDenied()) return null;
  return decision.reason.isRateLimit()
    ? Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 })
    : Response.json({ error: "Request blocked." }, { status: 403 });
}
