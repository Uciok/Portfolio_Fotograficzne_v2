const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { buildSessionParams } = require("./checkoutSession");
const { catalog } = require("./catalog");

const base = { itemIds: [1, 4], userId: "u1", suppliedEmail: "a@b.pl", authEmail: "auth@b.pl", siteUrl: "https://site.pl/" };

test("prices and names come from the server catalog", () => {
  const p = buildSessionParams(base);
  assert.deepStrictEqual(
    p.line_items.map((l) => [l.price_data.product_data.name, l.price_data.unit_amount, l.quantity]),
    [["Automotive Pro", 14900, 1], ["Moody Automotive", 7900, 1]],
  );
});

test("browser-supplied item objects with forged prices are rejected", () => {
  assert.throws(() => buildSessionParams({ ...base, itemIds: [{ id: 1, price: 0.01 }] }), /Nieznany/);
});

test("redirects use the configured site, not the request", () => {
  const p = buildSessionParams(base);
  assert.strictEqual(p.success_url, "https://site.pl/payment/success");
  assert.strictEqual(p.cancel_url, "https://site.pl/checkout");
});

test("site images are made absolute, stock ones kept", () => {
  const p = buildSessionParams({ ...base, itemIds: [1, 2] });
  assert.strictEqual(p.line_items[0].price_data.product_data.images[0], "https://site.pl/images/work/dsc02291-1200.webp");
  assert.match(p.line_items[1].price_data.product_data.images[0], /^https:\/\/images\.unsplash\.com\//);
});

test("metadata holds only user id and product ids", () => {
  const p = buildSessionParams(base);
  assert.deepStrictEqual(p.metadata, { userId: "u1", items: "[1,4]" });
});

test("rejects empty, unknown, duplicate and oversized carts", () => {
  assert.throws(() => buildSessionParams({ ...base, itemIds: [] }), /pusty/);
  assert.throws(() => buildSessionParams({ ...base, itemIds: "1" }), /pusty/);
  assert.throws(() => buildSessionParams({ ...base, itemIds: [999] }), /Nieznany/);
  assert.throws(() => buildSessionParams({ ...base, itemIds: [1.5] }), /Nieznany/);
  assert.throws(() => buildSessionParams({ ...base, itemIds: ["__proto__"] }), /Nieznany/);
  assert.throws(() => buildSessionParams({ ...base, itemIds: [1, 1] }), /więcej niż raz/);
  assert.throws(() => buildSessionParams({ ...base, itemIds: [1, 2, 3, 4, 5, 6, 1] }), /Za dużo/);
});

test("invalid supplied email falls back to the account email", () => {
  assert.strictEqual(buildSessionParams(base).customer_email, "a@b.pl");
  assert.strictEqual(buildSessionParams({ ...base, suppliedEmail: "nope" }).customer_email, "auth@b.pl");
  assert.strictEqual(buildSessionParams({ ...base, suppliedEmail: 42, authEmail: undefined }).customer_email, undefined);
});

test("fails closed when FRONTEND_URL is missing or not http(s)", () => {
  assert.throws(() => buildSessionParams({ ...base, siteUrl: "" }), /FRONTEND_URL/);
  assert.throws(() => buildSessionParams({ ...base, siteUrl: "javascript:alert(1)" }), /FRONTEND_URL/);
});

test("server catalog matches the shop's displayed names and prices", () => {
  const src = fs.readFileSync(path.join(__dirname, "../src/data/products.js"), "utf8");
  const shop = [...src.matchAll(/id:\s*(\d+),\s*title:\s*'([^']+)'[\s\S]*?price:\s*(\d+)/g)]
    .map(([, id, title, price]) => [Number(id), title, Number(price) * 100]);
  const server = Object.entries(catalog).map(([id, p]) => [Number(id), p.name, p.price]);
  assert.deepStrictEqual(shop, server);
});
