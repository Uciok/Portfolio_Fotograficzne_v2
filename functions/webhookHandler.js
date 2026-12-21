// Turns a verified Stripe event into purchase records.
//
// One document per (checkout session, product), id `${sessionId}_${productId}`,
// so a retried event updates the same documents instead of adding copies,
// and a customer buying the same product again gets a new record.
//
// Status:
//   checkout.session.completed + paid       -> completed (getDownloadLink allowed)
//   checkout.session.completed + unpaid     -> pending   (BLIK / P24 still settling)
//   checkout.session.async_payment_succeeded -> completed
//   checkout.session.async_payment_failed    -> failed
// A pending update never overwrites a final status: Stripe doesn't guarantee
// event order, so "completed" can arrive after "async_payment_succeeded".

const HANDLED = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
]);

const FINAL = new Set(["completed", "failed"]);

const statusFor = (event) => {
  const session = event.data.object;
  switch (event.type) {
    case "checkout.session.async_payment_succeeded":
      return "completed";
    case "checkout.session.async_payment_failed":
      return "failed";
    default:
      return session.payment_status === "paid" || session.payment_status === "no_payment_required"
        ? "completed"
        : "pending";
  }
};

// metadata.items is a JSON list of product ids. Older sessions stored full
// item objects in items, or a "1,4" string in productIds; both are still read.
// Names and prices always come from the catalog, never from metadata.
const readItems = (session, getProduct) => {
  const userId = session.metadata && session.metadata.userId;
  const meta = session.metadata || {};
  let raw;
  if (typeof meta.productIds === "string") {
    // Format written by the checkout deployed before this one: "1,4"
    raw = meta.productIds.split(",").filter((s) => s.trim() !== "");
  } else {
    try {
      raw = JSON.parse(meta.items || "null");
    } catch {
      raw = null;
    }
  }
  if (!userId || !Array.isArray(raw)) return null;

  const items = [];
  for (const entry of raw) {
    const id = Number(entry && typeof entry === "object" ? entry.id : entry);
    const product = getProduct(id);
    if (!product) {
      console.error(`Session ${session.id}: unknown product ${JSON.stringify(entry)}, skipped`);
      continue;
    }
    items.push({ id, name: product.name, image: product.image, price: product.price / 100 });
  }
  return items.length ? { userId, items } : null;
};

// Returns a short string describing what happened, for logging.
// Throws if Firestore fails, so the caller answers non-2xx and Stripe retries.
const handleStripeEvent = async (event, { db, serverTimestamp, getProduct }) => {
  if (!HANDLED.has(event.type)) return "ignored";

  const session = event.data.object;
  const parsed = readItems(session, getProduct);
  if (!parsed) {
    // A retry won't fix bad metadata, so don't make Stripe retry it.
    console.error(`Session ${session.id}: missing or invalid metadata, skipped`);
    return "invalid-metadata";
  }

  const { userId, items } = parsed;
  const status = statusFor(event);
  const refs = items.map((item) => db.collection("purchases").doc(`${session.id}_${item.id}`));

  await db.runTransaction(async (tx) => {
    const snaps = await Promise.all(refs.map((ref) => tx.get(ref)));

    snaps.forEach((snap, i) => {
      const item = items[i];
      const current = snap.exists ? snap.data().status : null;
      if (status === "pending" && FINAL.has(current)) return;

      const data = {
        userId,
        productId: item.id,
        productName: item.name,
        productImage: item.image,
        price: item.price,
        customerEmail: session.customer_email || (session.customer_details && session.customer_details.email) || null,
        stripeSessionId: session.id,
        status,
      };
      if (!snap.exists) data.purchaseDate = serverTimestamp();

      tx.set(refs[i], data, { merge: true });
    });
  });

  return `${status}:${items.length}`;
};

module.exports = { handleStripeEvent };
