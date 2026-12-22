const { test } = require("node:test");
const assert = require("node:assert");
const { checkAppCheck, clientKey, checkRateLimit } = require("./abuse");

const fakeDb = () => {
  const docs = new Map();
  let queue = Promise.resolve();
  return {
    docs,
    collection: (c) => ({ doc: (id) => ({ path: `${c}/${id}` }) }),
    // Transactions on one document run one at a time, as in Firestore
    runTransaction(fn) {
      const run = queue.then(async () => {
        const writes = [];
        const result = await fn({
          get: async (ref) => ({ exists: docs.has(ref.path), data: () => docs.get(ref.path) }),
          set: (ref, data) => writes.push([ref.path, data]),
        });
        writes.forEach(([p, d]) => docs.set(p, d));
        return result;
      });
      queue = run.catch(() => {});
      return run;
    },
  };
};

const HOUR = 60 * 60 * 1000;
const T0 = 1_800_000_000_000;
const hit = (db, now, key = "k1", scope = "contact") =>
  checkRateLimit({ db, scope, key, limit: 3, windowMs: HOUR, now });

test("allows up to the limit, then refuses", async () => {
  const db = fakeDb();
  for (let i = 0; i < 3; i++) await hit(db, T0 + i);
  await assert.rejects(hit(db, T0 + 10), (e) => e.code === "resource-exhausted");
});

test("a new window starts after windowMs", async () => {
  const db = fakeDb();
  for (let i = 0; i < 4; i++) await hit(db, T0).catch(() => {});
  await assert.doesNotReject(hit(db, T0 + HOUR));
  assert.strictEqual(db.docs.get("rateLimits/contact_k1").count, 1);
});

test("visitors and forms are counted separately", async () => {
  const db = fakeDb();
  for (let i = 0; i < 3; i++) await hit(db, T0);
  await assert.doesNotReject(hit(db, T0, "k2"));
  await assert.doesNotReject(hit(db, T0, "k1", "booking"));
});

test("simultaneous requests can't slip past the limit", async () => {
  const db = fakeDb();
  const results = await Promise.allSettled(Array.from({ length: 8 }, () => hit(db, T0)));
  assert.strictEqual(results.filter((r) => r.status === "fulfilled").length, 3);
});

test("counters carry an expiry for Firestore TTL", async () => {
  const db = fakeDb();
  await hit(db, T0);
  assert.strictEqual(db.docs.get("rateLimits/contact_k1").expireAt.getTime(), T0 + HOUR);
});

test("client key hashes the first forwarded IP and never stores it raw", () => {
  const req = (h, ip) => ({ rawRequest: { headers: h, ip } });
  const a = clientKey(req({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }));
  const b = clientKey(req({ "x-forwarded-for": "203.0.113.7" }));
  const c = clientKey(req({}, "198.51.100.2"));
  assert.strictEqual(a, b);
  assert.notStrictEqual(a, c);
  assert.match(a, /^[0-9a-f]{32}$/);
  assert.ok(!a.includes("203"));
});

test("App Check: valid token passes; missing token is logged in monitor mode, refused when enforced", () => {
  assert.strictEqual(checkAppCheck({ app: { appId: "x" } }, { enforce: true, name: "t" }), true);
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.strictEqual(checkAppCheck({}, { enforce: false, name: "t" }), false);
  } finally {
    console.warn = warn;
  }
  assert.throws(() => checkAppCheck({}, { enforce: true, name: "t" }), (e) => e.code === "failed-precondition");
});
