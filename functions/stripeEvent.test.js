const { test } = require("node:test");
const assert = require("node:assert");
const Stripe = require("stripe");
const { verifyStripeEvent } = require("./stripeEvent");

const stripe = Stripe("sk_test_dummy");
const SECRET = "whsec_test_secret";

const payload = JSON.stringify({
  id: "evt_test",
  type: "checkout.session.completed",
  data: { object: { id: "cs_test", metadata: { userId: "u1", items: "[]" } } },
});

const req = (headers, rawBody = Buffer.from(payload)) => ({ headers, rawBody });

test("accepts a correctly signed event", () => {
  const sig = stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
  const event = verifyStripeEvent(req({ "stripe-signature": sig }), stripe, SECRET);
  assert.strictEqual(event.type, "checkout.session.completed");
});

test("rejects a request with no signature header", () => {
  assert.throws(() => verifyStripeEvent(req({}), stripe, SECRET), /stripe-signature/);
});

test("rejects a forged signature", () => {
  const sig = stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_attacker" });
  assert.throws(() => verifyStripeEvent(req({ "stripe-signature": sig }), stripe, SECRET));
});

test("rejects a tampered body with a valid signature", () => {
  const sig = stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
  const tampered = Buffer.from(payload.replace('"u1"', '"attacker"'));
  assert.throws(() => verifyStripeEvent(req({ "stripe-signature": sig }, tampered), stripe, SECRET));
});

test("rejects when raw body is missing", () => {
  const sig = stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
  assert.throws(() => verifyStripeEvent(req({ "stripe-signature": sig }, null), stripe, SECRET), /raw/);
});

test("rejects when secret is not configured", () => {
  const sig = stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
  assert.throws(() => verifyStripeEvent(req({ "stripe-signature": sig }), stripe, ""), /secret/);
});
