// Builds Stripe Checkout Session parameters from product ids only.
// Names, prices and images come from the server catalog; redirect URLs come
// from the configured site URL, never from the browser.

const { getProduct, absoluteImage, validateItemIds } = require("./catalog");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const pickEmail = (supplied, authEmail) => {
  if (typeof supplied === "string") {
    const email = supplied.trim();
    if (email.length <= 254 && EMAIL_RE.test(email)) return email;
  }
  return authEmail || undefined;
};

const buildSessionParams = ({ itemIds, userId, suppliedEmail, authEmail, siteUrl }) => {
  if (!siteUrl || !/^https?:\/\//.test(siteUrl)) throw new Error("FRONTEND_URL is not configured");
  const base = siteUrl.replace(/\/+$/, "");
  const ids = validateItemIds(itemIds);

  return {
    payment_method_types: ["card", "blik", "p24"],
    mode: "payment",
    line_items: ids.map((id) => {
      const p = getProduct(id);
      return {
        price_data: {
          currency: "pln",
          product_data: { name: p.name, images: [absoluteImage(p.image, base)] },
          unit_amount: p.price,
        },
        quantity: 1,
      };
    }),
    success_url: `${base}/payment/success`,
    cancel_url: `${base}/checkout`,
    customer_email: pickEmail(suppliedEmail, authEmail),
    metadata: {
      userId,
      items: JSON.stringify(ids),
    },
  };
};

module.exports = { buildSessionParams };
