// Verifies that a webhook request really comes from Stripe.
// Throws if the signature header or raw body is missing, or the signature doesn't match.
const verifyStripeEvent = (req, stripe, secret) => {
  const sig = req.headers["stripe-signature"];
  if (!sig) {
    throw new Error("Missing stripe-signature header");
  }
  if (!req.rawBody) {
    throw new Error("Missing raw request body");
  }
  if (!secret) {
    throw new Error("Webhook secret is not configured");
  }
  return stripe.webhooks.constructEvent(req.rawBody, sig, secret);
};

module.exports = { verifyStripeEvent };
