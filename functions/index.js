const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const { getStorage } = require("firebase-admin/storage");
const { defineString, defineSecret } = require("firebase-functions/params");
const { verifyStripeEvent } = require("./stripeEvent");
const { handleStripeEvent } = require("./webhookHandler");
const { buildSessionParams } = require("./checkoutSession");
const { getProduct } = require("./catalog");
const { createDownloadLink, DownloadError } = require("./downloads");
const { BookingError, validateBooking, reserveBooking, listBookedSlots } = require("./booking");

// Zdefiniuj parametry środowiskowe
// Stripe keys live in Secret Manager (firebase functions:secrets:set ...).
const stripeSecretKey = defineSecret("STRIPE_SECRET_KEY");
const webhookSecret = defineSecret("STRIPE_WEBHOOK_SECRET");
// Public site origin, e.g. https://example.com. Stripe redirects back here.
const siteUrl = defineString("FRONTEND_URL");

admin.initializeApp();
const db = admin.firestore();

// Funkcja helper do inicjalizacji Stripe (lazy loading)
const getStripe = () => {
  return require("stripe")(stripeSecretKey.value());
};

// Utworzenie Checkout Session. The browser sends product ids only; prices,
// names and redirect URLs are decided here.
exports.createCheckoutSession = onCall({ secrets: [stripeSecretKey] }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Musisz być zalogowany");
  }

  const { items, customerEmail } = request.data || {};

  let params;
  try {
    params = buildSessionParams({
      itemIds: items,
      userId: request.auth.uid,
      suppliedEmail: customerEmail,
      authEmail: request.auth.token && request.auth.token.email,
      siteUrl: siteUrl.value(),
    });
  } catch (err) {
    if (err.message === "FRONTEND_URL is not configured") {
      console.error(err.message);
      throw new HttpsError("internal", "Płatności są chwilowo niedostępne");
    }
    throw new HttpsError("invalid-argument", err.message);
  }

  try {
    const session = await getStripe().checkout.sessions.create(params);
    return { sessionId: session.id, url: session.url };
  } catch (error) {
    console.error(`Stripe session error for user ${request.auth.uid}:`, error.code || error.type || error.message);
    throw new HttpsError("internal", "Nie udało się rozpocząć płatności");
  }
});

// Webhook do weryfikacji płatności
exports.stripeWebhook = onRequest({ secrets: [webhookSecret, stripeSecretKey] }, async (req, res) => {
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
      getProduct,
    });
    console.log(`Stripe event ${event.id} (${event.type}): ${result}`);
  } catch (error) {
    // Non-2xx makes Stripe retry; writes are idempotent, so retries are safe.
    console.error(`Stripe event ${event.id} failed:`, error.message);
    return res.status(500).send("Processing failed");
  }

  res.json({ received: true });
});

// Session booking. Validates on the server and reserves the slot atomically,
// so two people can't book the same date and time.
exports.createBooking = onCall(async (request) => {
  try {
    const booking = validateBooking(request.data, {
      now: new Date(),
      userId: request.auth ? request.auth.uid : null,
    });
    return await reserveBooking(booking, {
      db,
      serverTimestamp: () => admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (err) {
    if (err instanceof BookingError) throw new HttpsError(err.code, err.message);
    console.error("createBooking failed:", err.code || err.message);
    throw new HttpsError("internal", "Nie udało się zapisać rezerwacji. Spróbuj ponownie za chwilę.");
  }
});

// Taken booking slots for the calendar: dates and times only.
exports.getBookedSlots = onCall(async () => {
  try {
    return { slots: await listBookedSlots({ db, now: new Date() }) };
  } catch (err) {
    console.error("getBookedSlots failed:", err.code || err.message);
    throw new HttpsError("internal", "Nie udało się wczytać terminów");
  }
});

// Short-lived signed link to a purchased ZIP. Signing needs the functions'
// service account to hold "Service Account Token Creator" on itself.
exports.getDownloadLink = onCall(async (request) => {
  try {
    return await createDownloadLink({
      purchaseId: request.data && request.data.purchaseId,
      userId: request.auth ? request.auth.uid : null,
      db,
      bucket: getStorage().bucket(),
    });
  } catch (err) {
    if (err instanceof DownloadError) throw new HttpsError(err.code, err.message);
    console.error("getDownloadLink failed:", err.code || err.message);
    throw new HttpsError("internal", "Nie udało się przygotować pliku do pobrania");
  }
});

// Daily Instagram feed sync for the home page (see functions/instagram.js)
exports.syncInstagram = require("./instagram").syncInstagram;
