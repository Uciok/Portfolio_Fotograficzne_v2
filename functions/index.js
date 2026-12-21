const { onCall } = require("firebase-functions/v2/https");
const { onRequest } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const { defineString, defineSecret } = require("firebase-functions/params");
const { verifyStripeEvent } = require("./stripeEvent");
const { handleStripeEvent } = require("./webhookHandler");

// Zdefiniuj parametry środowiskowe
const stripeSecretKey = defineString("STRIPE_SECRET_KEY");
const webhookSecret = defineSecret("STRIPE_WEBHOOK_SECRET");

admin.initializeApp();
const db = admin.firestore();

// Funkcja helper do inicjalizacji Stripe (lazy loading)
const getStripe = () => {
  return require("stripe")(stripeSecretKey.value());
};

const getDownloadUrl = (productId) => {
  const urls = {
    1: "https://firebasestorage.googleapis.com/v0/b/portfolio-fotograficzne.firebasestorage.app/o/Automotive-Pro.zip?alt=media",
    2: "https://firebasestorage.googleapis.com/v0/b/portfolio-fotograficzne.firebasestorage.app/o/Portrait-Collection.zip?alt=media",
    3: "https://firebasestorage.googleapis.com/v0/b/portfolio-fotograficzne.firebasestorage.app/o/Complete-Collection.zip?alt=media",
    4: "https://firebasestorage.googleapis.com/v0/b/portfolio-fotograficzne.firebasestorage.app/o/moody-presets.zip?alt=media",
    5: "https://firebasestorage.googleapis.com/v0/b/portfolio-fotograficzne.firebasestorage.app/o/cinematic-pack.zip?alt=media",
    6: "https://firebasestorage.googleapis.com/v0/b/portfolio-fotograficzne.firebasestorage.app/o/Natural-Beauty.zip?alt=media",
  };
  return urls[productId] || "";
};

// Utworzenie Checkout Session
exports.createCheckoutSession = onCall(async (request) => {
  console.log("=== DEBUG START ===");
  console.log("Request auth:", request.auth);
  console.log("Request data:", request.data);
  console.log("=== DEBUG END ===");

  try {
    const stripe = getStripe();

    // Weryfikacja użytkownika - w v2 to request.auth
    if (!request.auth) {
      throw new Error("Musisz być zalogowany");
    }

    const { items, customerEmail, successUrl, cancelUrl } = request.data;

    // Przygotuj line items dla Stripe
    const lineItems = items.map((item) => ({
      price_data: {
        currency: "pln",
        product_data: {
          name: item.name,
          images: [item.image],
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: 1,
    }));

    // Utwórz Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card", "blik", "p24"],
      line_items: lineItems,
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: customerEmail,
      metadata: {
        userId: request.auth.uid,
        items: JSON.stringify(items),
      },
    });

    return { sessionId: session.id, url: session.url };
  } catch (error) {
    console.error("Error creating checkout session:", error);
    throw new Error(error.message);
  }
});

// Webhook do weryfikacji płatności
exports.stripeWebhook = onRequest({ secrets: [webhookSecret] }, async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  const stripe = getStripe();

  let event;

  try {
    event = verifyStripeEvent(req, stripe, webhookSecret.value());
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send("Webhook Error: invalid signature");
  }

  try {
    const result = await handleStripeEvent(event, {
      db,
      serverTimestamp: () => admin.firestore.FieldValue.serverTimestamp(),
      getDownloadUrl,
    });
    console.log(`Stripe event ${event.id} (${event.type}): ${result}`);
  } catch (error) {
    // Non-2xx makes Stripe retry; writes are idempotent, so retries are safe.
    console.error(`Stripe event ${event.id} failed:`, error.message);
    return res.status(500).send("Processing failed");
  }

  res.json({ received: true });
});

// Daily Instagram feed sync for the home page (see functions/instagram.js)
exports.syncInstagram = require("./instagram").syncInstagram;
