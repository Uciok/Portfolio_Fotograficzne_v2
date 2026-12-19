// Daily Instagram sync for "Ostatnie sesje" on the home page and the
// Motoryzacja gallery and "Najlepsze kadry" on the portfolio page.
//
// Every day at 18:00 (Europe/Warsaw) this fetches all posts with the
// Instagram API (Unified Login, graph.facebook.com), copies each image into
// Cloud Storage (the Instagram CDN links expire) and writes the newest posts
// (`posts`) and the most liked ones (`top`) to Firestore at public/instagram,
// which the site reads.
//
// The token is a system-user access token from the Meta app's Unified Login
// configuration. It never expires, so there is nothing to refresh: it is read
// straight from the IG_ACCESS_TOKEN secret (see INSTAGRAM.md).

const { onSchedule } = require("firebase-functions/v2/scheduler");
const { defineSecret } = require("firebase-functions/params");
const { logger } = require("firebase-functions");
const admin = require("firebase-admin");
const { getStorage, getDownloadURL } = require("firebase-admin/storage");
const sharp = require("sharp");

// One image at a time and no libvips cache: keeps memory flat on 4096 px sources.
sharp.cache(false);
sharp.concurrency(1);

const igToken = defineSecret("IG_ACCESS_TOKEN");

const GRAPH = "https://graph.facebook.com/v25.0";
// Instagram account ID of @uciomedia (public, not a secret).
const IG_USER_ID = "17841451318452150";
const POST_COUNT = 10; // portfolio shows 10, home the first 4
const TOP_COUNT = 3; // portfolio "Najlepsze kadry"
const MAX_PAGES = 6; // 50 posts a page; stops runaway paging on big accounts
// Cards are ~320 px wide (640 px on 2x screens); 1200 px leaves headroom.
const IMAGE_WIDTH = 1200;
const IMAGE_QUALITY = 78;

function getToken() {
  const token = igToken.value();
  if (!token) throw new Error("No Instagram token: set the IG_ACCESS_TOKEN secret.");
  return token;
}

// All posts, newest first, with like and comment counts for ranking.
async function fetchPosts(token) {
  const fields =
    "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count";
  let url = `${GRAPH}/${IG_USER_ID}/media?fields=${fields}&limit=50&access_token=${encodeURIComponent(token)}`;
  const all = [];
  for (let page = 0; url && page < MAX_PAGES; page++) {
    const res = await fetch(url);
    const body = await res.json();
    if (!res.ok) {
      throw new Error(`Instagram API ${res.status}: ${body.error?.message || "unknown error"}`);
    }
    all.push(...(body.data || []));
    url = body.paging?.next;
  }
  return all;
}

const score = (p) => (p.like_count || 0) + (p.comments_count || 0);

// Copy the post image into Storage once, resized to a web-friendly WebP;
// later runs reuse it.
async function mirrorImage(bucket, post) {
  const file = bucket.file(`instagram/${post.id}-${IMAGE_WIDTH}.webp`);
  const [exists] = await file.exists();
  if (!exists) {
    const source = post.media_type === "VIDEO" ? post.thumbnail_url : post.media_url;
    if (!source) return null;
    const img = await fetch(source);
    if (!img.ok) throw new Error(`Image download failed for ${post.id}: ${img.status}`);
    const original = Buffer.from(await img.arrayBuffer());
    const resized = await sharp(original)
      .rotate() // respect EXIF orientation before metadata is dropped
      .resize({ width: IMAGE_WIDTH, withoutEnlargement: true })
      .webp({ quality: IMAGE_QUALITY })
      .toBuffer();
    await file.save(resized, {
      contentType: "image/webp",
      metadata: { cacheControl: "public, max-age=31536000, immutable" },
    });
    // Remove the full-size copy saved by the earlier version of this function.
    await bucket.file(`instagram/${post.id}.jpg`).delete({ ignoreNotFound: true });
  }
  return getDownloadURL(file);
}

exports.syncInstagram = onSchedule(
  {
    schedule: "0 18 * * *",
    timeZone: "Europe/Warsaw",
    secrets: [igToken],
    retryCount: 2,
    memory: "1GiB",
    timeoutSeconds: 180,
  },
  async () => {
    const db = admin.firestore();
    const bucket = getStorage().bucket();

    const token = getToken();
    const all = await fetchPosts(token);

    // Mirror each post's image once and shape it for the site; null if unusable.
    const mirrored = new Map();
    const toEntry = async (p) => {
      if (!mirrored.has(p.id)) {
        let entry = null;
        try {
          const image = await mirrorImage(bucket, p);
          if (image) {
            entry = {
              id: p.id,
              image,
              caption: (p.caption || "").slice(0, 600),
              permalink: p.permalink,
              timestamp: p.timestamp,
              type: p.media_type,
              likes: p.like_count ?? null,
              comments: p.comments_count ?? 0,
            };
          }
        } catch (err) {
          logger.error("Skipping post", { id: p.id, error: err.message });
        }
        mirrored.set(p.id, entry);
      }
      return mirrored.get(p.id);
    };

    const pick = async (list, count) => {
      const out = [];
      for (const p of list) {
        if (out.length === count) break;
        const entry = await toEntry(p);
        if (entry) out.push(entry);
      }
      return out;
    };

    const posts = await pick(all, POST_COUNT);
    const top = await pick([...all].sort((a, b) => score(b) - score(a)), TOP_COUNT);

    if (posts.length === 0) {
      // Keep whatever is already on the site rather than blanking the section.
      logger.warn("Instagram sync returned no usable posts; keeping previous feed");
      return;
    }

    await db.doc("public/instagram").set({
      posts,
      top,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    logger.info("Instagram feed updated", { count: posts.length, top: top.length, scanned: all.length });
  }
);
