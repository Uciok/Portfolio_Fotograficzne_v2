const { test } = require("node:test");
const assert = require("node:assert");
const { handleStripeEvent } = require("./webhookHandler");
const { getProduct } = require("./catalog");

// Minimal in-memory Firestore: collection().doc(), runTransaction, tx.get/set(merge).
const fakeDb = ({ failWrites = false } = {}) => {
  const docs = new Map();
  const db = {
    docs,
    collection: (name) => ({ doc: (id) => ({ path: `${name}/${id}` }) }),
    runTransaction: async (fn) => {
      const writes = [];
      const tx = {
        get: async (ref) => ({
          exists: docs.has(ref.path),
          data: () => docs.get(ref.path),
        }),
        set: (ref, data, opts) => writes.push({ ref, data, opts }),
      };
      await fn(tx);
      if (failWrites) throw new Error("firestore unavailable");
      for (const { ref, data, opts } of writes) {
        docs.set(ref.path, opts && opts.merge ? { ...(docs.get(ref.path) || {}), ...data } : data);
      }
    },
  };
  return db;
};

const deps = (db) => ({
  db,
  serverTimestamp: () => "TS",
  getProduct,
});

const items = [1, 4];

const event = (type, sessionOverrides = {}) => ({
  id: "evt_1",
  type,
  data: {
    object: {
      id: "cs_1",
      payment_status: "paid",
      customer_email: "a@b.pl",
      metadata: { userId: "u1", items: JSON.stringify(items) },
      ...sessionOverrides,
    },
  },
});

test("paid checkout creates completed purchases, no stored download URL", async () => {
  const db = fakeDb();
  await handleStripeEvent(event("checkout.session.completed"), deps(db));
  const doc = db.docs.get("purchases/cs_1_1");
  assert.strictEqual(doc.status, "completed");
  assert.strictEqual(doc.downloadUrl, undefined);
  assert.strictEqual(doc.purchaseDate, "TS");
  assert.strictEqual(db.docs.size, 2);
});

test("unpaid checkout (BLIK/P24) creates pending purchases", async () => {
  const db = fakeDb();
  await handleStripeEvent(event("checkout.session.completed", { payment_status: "unpaid" }), deps(db));
  const doc = db.docs.get("purchases/cs_1_1");
  assert.strictEqual(doc.status, "pending");
  assert.strictEqual(doc.downloadUrl, undefined);
});

test("async success completes a pending purchase and keeps its date", async () => {
  const db = fakeDb();
  await handleStripeEvent(event("checkout.session.completed", { payment_status: "unpaid" }), deps(db));
  await handleStripeEvent(event("checkout.session.async_payment_succeeded"), {
    ...deps(db),
    serverTimestamp: () => "LATER",
  });
  const doc = db.docs.get("purchases/cs_1_1");
  assert.strictEqual(doc.status, "completed");
  assert.strictEqual(doc.downloadUrl, undefined);
  assert.strictEqual(doc.purchaseDate, "TS");
});

test("async failure marks the purchase failed", async () => {
  const db = fakeDb();
  await handleStripeEvent(event("checkout.session.completed", { payment_status: "unpaid" }), deps(db));
  await handleStripeEvent(event("checkout.session.async_payment_failed", { payment_status: "unpaid" }), deps(db));
  const doc = db.docs.get("purchases/cs_1_1");
  assert.strictEqual(doc.status, "failed");
  assert.strictEqual(doc.downloadUrl, undefined);
});

test("a late 'completed' event does not downgrade an already paid purchase", async () => {
  const db = fakeDb();
  await handleStripeEvent(event("checkout.session.async_payment_succeeded"), deps(db));
  await handleStripeEvent(event("checkout.session.completed", { payment_status: "unpaid" }), deps(db));
  assert.strictEqual(db.docs.get("purchases/cs_1_1").status, "completed");
});

test("retried event does not create duplicates", async () => {
  const db = fakeDb();
  await handleStripeEvent(event("checkout.session.completed"), deps(db));
  await handleStripeEvent(event("checkout.session.completed"), deps(db));
  assert.strictEqual(db.docs.size, 2);
});

test("buying the same product again in a new session is recorded", async () => {
  const db = fakeDb();
  await handleStripeEvent(event("checkout.session.completed"), deps(db));
  await handleStripeEvent(event("checkout.session.completed", { id: "cs_2" }), deps(db));
  assert.strictEqual(db.docs.size, 4);
  assert.ok(db.docs.has("purchases/cs_2_1"));
});

test("Firestore failure throws so the webhook answers 500 and Stripe retries", async () => {
  const db = fakeDb({ failWrites: true });
  await assert.rejects(handleStripeEvent(event("checkout.session.completed"), deps(db)), /unavailable/);
});

test("unrelated events are ignored", async () => {
  const db = fakeDb();
  assert.strictEqual(await handleStripeEvent(event("payment_intent.created"), deps(db)), "ignored");
  assert.strictEqual(db.docs.size, 0);
});

test("bad metadata is skipped without throwing", async () => {
  const db = fakeDb();
  const r = await handleStripeEvent(event("checkout.session.completed", { metadata: { items: "{oops" } }), deps(db));
  assert.strictEqual(r, "invalid-metadata");
  assert.strictEqual(db.docs.size, 0);
});

test("names and prices come from the catalog, not metadata", async () => {
  const db = fakeDb();
  const forged = [{ id: 1, name: "Free stuff", image: "x.jpg", price: 0.01 }];
  await handleStripeEvent(event("checkout.session.completed", { metadata: { userId: "u1", items: JSON.stringify(forged) } }), deps(db));
  const doc = db.docs.get("purchases/cs_1_1");
  assert.strictEqual(doc.productName, "Automotive Pro");
  assert.strictEqual(doc.price, 149);
});

test("unknown product ids are skipped, known ones kept", async () => {
  const db = fakeDb();
  await handleStripeEvent(event("checkout.session.completed", { metadata: { userId: "u1", items: "[1, 999]" } }), deps(db));
  assert.strictEqual(db.docs.size, 1);
  assert.ok(db.docs.has("purchases/cs_1_1"));
});

test("older 'productIds' metadata (\"1,4\") is still recorded", async () => {
  const db = fakeDb();
  await handleStripeEvent(event("checkout.session.completed", { metadata: { userId: "u1", productIds: "1,4" } }), deps(db));
  assert.ok(db.docs.has("purchases/cs_1_1"));
  assert.ok(db.docs.has("purchases/cs_1_4"));
  assert.strictEqual(db.docs.get("purchases/cs_1_4").productName, "Moody Automotive");
});
