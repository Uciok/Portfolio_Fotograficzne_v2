const { test } = require("node:test");
const assert = require("node:assert");
const { createDownloadLink, LINK_TTL_MS } = require("./downloads");

const NOW = 1_800_000_000_000;

const fakeDb = (docs) => ({
  collection: (col) => ({
    doc: (id) => ({
      get: async () => ({ exists: docs[`${col}/${id}`] !== undefined, data: () => docs[`${col}/${id}`] }),
    }),
  }),
});

const fakeBucket = () => {
  const calls = [];
  return {
    calls,
    file: (name) => ({
      getSignedUrl: async (opts) => {
        calls.push({ name, ...opts });
        return [`https://signed/${name}?exp=${opts.expires}`];
      },
    }),
  };
};

const docs = {
  "purchases/paid": { userId: "alice", productId: 1, status: "completed" },
  "purchases/pending": { userId: "alice", productId: 1, status: "pending" },
  "purchases/failed": { userId: "alice", productId: 1, status: "failed" },
  "purchases/bobs": { userId: "bob", productId: 3, status: "completed" },
  "purchases/gone": { userId: "alice", productId: 99, status: "completed" },
};

const link = (purchaseId, userId = "alice", bucket = fakeBucket()) =>
  createDownloadLink({ purchaseId, userId, db: fakeDb(docs), bucket, now: NOW });

test("paid purchase gets a 15-minute signed read link for its own file", async () => {
  const bucket = fakeBucket();
  const r = await link("paid", "alice", bucket);
  assert.strictEqual(r.url, `https://signed/Automotive-Pro.zip?exp=${NOW + LINK_TTL_MS}`);
  assert.strictEqual(r.expiresAt, NOW + 15 * 60 * 1000);
  assert.strictEqual(bucket.calls.length, 1);
  assert.strictEqual(bucket.calls[0].action, "read");
  assert.strictEqual(bucket.calls[0].version, "v4");
  assert.match(bucket.calls[0].responseDisposition, /^attachment; filename="Automotive-Pro\.zip"$/);
});

test("someone else's purchase looks the same as a missing one", async () => {
  const bucket = fakeBucket();
  await assert.rejects(link("bobs", "alice", bucket), (e) => e.code === "not-found");
  await assert.rejects(link("nope", "alice", bucket), (e) => e.code === "not-found");
  assert.strictEqual(bucket.calls.length, 0);
});

test("pending and failed purchases get no link", async () => {
  await assert.rejects(link("pending"), (e) => e.code === "failed-precondition");
  await assert.rejects(link("failed"), (e) => e.code === "failed-precondition");
});

test("signed-out callers and malformed ids are rejected", async () => {
  await assert.rejects(link("paid", null), (e) => e.code === "unauthenticated");
  await assert.rejects(link("../secret"), (e) => e.code === "invalid-argument");
  await assert.rejects(link({ id: "paid" }), (e) => e.code === "invalid-argument");
});

test("product no longer in the catalog gets no link", async () => {
  await assert.rejects(link("gone"), (e) => e.code === "not-found");
});
