// Abuse controls for the public forms (contact, booking): App Check and a
// per-visitor rate limit.

const crypto = require("crypto");

class AbuseError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code; // HttpsError code
  }
}

// App Check. In monitor mode a missing or invalid token is only logged, so
// the forms keep working while App Check is being set up; with enforce on,
// the request is refused. The callable SDK has already verified any token it
// got: request.app is set only for a valid one.
const checkAppCheck = (request, { enforce, name }) => {
  if (request.app) return true;
  if (enforce) {
    throw new AbuseError("failed-precondition", "Nie udało się zweryfikować przeglądarki. Odśwież stronę i spróbuj ponownie.");
  }
  console.warn(`${name}: request without a valid App Check token (monitor mode)`);
  return false;
};

// The visitor's IP, hashed so no raw address is stored. Google's front end
// puts the client address first in X-Forwarded-For.
const clientKey = (request) => {
  const raw = request.rawRequest || {};
  const fwd = String((raw.headers && raw.headers["x-forwarded-for"]) || "").split(",")[0].trim();
  const ip = fwd || raw.ip || "unknown";
  return crypto.createHash("sha256").update(`portfolio-rate-limit:${ip}`).digest("hex").slice(0, 32);
};

// Fixed-window counter in rateLimits/{scope}_{key}. Counts the attempt and
// throws once more than `limit` were made in the current window. expireAt
// lets a Firestore TTL policy delete old counters.
const checkRateLimit = async ({ db, scope, key, limit, windowMs, now = Date.now() }) => {
  const ref = db.collection("rateLimits").doc(`${scope}_${key}`);
  const allowed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const d = snap.exists ? snap.data() : null;
    const fresh = !d || now - d.windowStart >= windowMs;
    const count = fresh ? 1 : d.count + 1;
    const windowStart = fresh ? now : d.windowStart;
    tx.set(ref, { count, windowStart, expireAt: new Date(windowStart + windowMs) });
    return count <= limit;
  });
  if (!allowed) {
    throw new AbuseError("resource-exhausted", "Zbyt wiele prób. Spróbuj ponownie za jakiś czas.");
  }
};

const LIMITS = {
  contact: { limit: 5, windowMs: 60 * 60 * 1000 },
  booking: { limit: 10, windowMs: 60 * 60 * 1000 }, // slot clashes count too
};

module.exports = { AbuseError, checkAppCheck, clientKey, checkRateLimit, LIMITS };
