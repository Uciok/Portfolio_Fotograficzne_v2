// Server-owned shop catalog. Checkout charges these prices, whatever the
// browser shows. Keep names and prices in step with src/data/products.js
// (catalog.test.js fails if they drift apart).
//
// price is in grosze (149 zł = 14900). image is root-relative for the site's
// own files, absolute for stock placeholders.

const BUCKET = "https://firebasestorage.googleapis.com/v0/b/portfolio-fotograficzne.firebasestorage.app/o";
const UNSPLASH = (id) => `https://images.unsplash.com/${id}?w=900&h=1200&fit=crop&auto=format&q=75`;

const catalog = {
  1: { name: "Automotive Pro", price: 14900, image: "/images/work/dsc02291-1200.webp", file: "Automotive-Pro.zip" },
  2: { name: "Portrait Collection", price: 9900, image: UNSPLASH("photo-1494790108377-be9c29b29330"), file: "Portrait-Collection.zip" },
  3: { name: "Complete Collection", price: 19900, image: "/images/work/dsc00713-1200.webp", file: "Complete-Collection.zip" },
  4: { name: "Moody Automotive", price: 7900, image: "/images/work/dsc02430-1200.webp", file: "moody-presets.zip" },
  5: { name: "Cinematic Pack", price: 11900, image: "/images/work/dsc02632-1200.webp", file: "cinematic-pack.zip" },
  6: { name: "Natural Beauty", price: 8900, image: UNSPLASH("photo-1507003211169-0a1dd7228f2d"), file: "Natural-Beauty.zip" },
};

const MAX_ITEMS = Object.keys(catalog).length;

const getProduct = (id) => (Object.prototype.hasOwnProperty.call(catalog, id) ? catalog[id] : null);

const getDownloadUrl = (id) => {
  const p = getProduct(id);
  return p ? `${BUCKET}/${p.file}?alt=media` : "";
};

const absoluteImage = (image, siteUrl) => (image.startsWith("http") ? image : `${siteUrl}${image}`);

// Validates the ids the browser sent. Returns a clean list of integer ids,
// or throws with a message safe to show the user.
const validateItemIds = (input) => {
  if (!Array.isArray(input) || input.length === 0) throw new Error("Koszyk jest pusty");
  if (input.length > MAX_ITEMS) throw new Error("Za dużo produktów w koszyku");
  const ids = input.map(Number);
  if (ids.some((id) => !Number.isInteger(id) || !getProduct(id))) throw new Error("Nieznany produkt w koszyku");
  if (new Set(ids).size !== ids.length) throw new Error("Produkt występuje w koszyku więcej niż raz");
  return ids;
};

module.exports = { catalog, getProduct, getDownloadUrl, absoluteImage, validateItemIds };
