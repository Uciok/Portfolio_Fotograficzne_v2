// Short-lived download links for purchased preset packs. The ZIPs are closed
// to the browser in storage.rules; a link is signed only after checking that
// the purchase belongs to the caller and has been paid.

const { getProduct } = require("./catalog");

const LINK_TTL_MS = 15 * 60 * 1000;

class DownloadError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code; // HttpsError code
  }
}

const createDownloadLink = async ({ purchaseId, userId, db, bucket, now = Date.now() }) => {
  if (!userId) throw new DownloadError("unauthenticated", "Zaloguj się, aby pobrać plik");
  if (typeof purchaseId !== "string" || !/^[A-Za-z0-9_-]{1,200}$/.test(purchaseId)) {
    throw new DownloadError("invalid-argument", "Nieprawidłowy zakup");
  }

  const snap = await db.collection("purchases").doc(purchaseId).get();
  // Same answer for "missing" and "someone else's", so ids can't be probed.
  if (!snap.exists || snap.data().userId !== userId) {
    throw new DownloadError("not-found", "Nie znaleziono zakupu");
  }
  const purchase = snap.data();
  if (purchase.status !== "completed") {
    throw new DownloadError("failed-precondition", "Płatność nie została jeszcze zaksięgowana");
  }

  const product = getProduct(Number(purchase.productId));
  if (!product) throw new DownloadError("not-found", "Ten produkt nie jest już dostępny");

  const [url] = await bucket.file(product.file).getSignedUrl({
    version: "v4",
    action: "read",
    expires: now + LINK_TTL_MS,
    responseDisposition: `attachment; filename="${product.file}"`,
  });
  return { url, expiresAt: now + LINK_TTL_MS };
};

module.exports = { createDownloadLink, DownloadError, LINK_TTL_MS };
