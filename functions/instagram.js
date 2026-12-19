// Daily Instagram sync for the "Ostatnie sesje" section on the home page.
//
// Every day at 18:00 (Europe/Warsaw) this fetches the latest posts with the
// Instagram API (Unified Login, graph.facebook.com), copies each image into
// Cloud Storage (the Instagram CDN links expire) and writes the list to
// Firestore at public/instagram, which the site reads.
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
const POST_COUNT = 8; // home shows 4; keep a few spare
// Cards are ~320 px wide (640 px on 2x screens); 1200 px leaves headroom.
const IMAGE_WIDTH = 1200;
const IMAGE_QUALITY = 78;

function getToken() {
  const token = igToken.value();
  if (!token) throw new Error("No Instagram token: set the IG_ACCESS_TOKEN secret.");
  return token;
}

async function fetchPosts(token) {
  const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
  const res = await fetch(
    `${GRAPH}/${IG_USER_ID}/media?fields=${fields}&limit=${POST_COUNT}&access_token=${encodeURIComponent(token)}`
  );
  const body = await res.json();
  if (!res.ok) {
    throw new Error(`Instagram API ${res.status}: ${body.error?.message || "unknown error"}`);
  }
  return body.data || [];
}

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
    timeoutSeconds: 120,
  },
  async () => {
    const db = admin.firestore();
    const bucket = getStorage().bucket();

    const token = getToken();
    const raw = await fetchPosts(token);

    const posts = [];
    for (const p of raw) {
      try {
        const image = await mirrorImage(bucket, p);
        if (!image) continue;
        posts.push({
          id: p.id,
          image,
          caption: (p.caption || "").slice(0, 600),
          permalink: p.permalink,
          timestamp: p.timestamp,
          type: p.media_type,
        });
      } catch (err) {
        logger.error("Skipping post", { id: p.id, error: err.message });
      }
    }

    if (posts.length === 0) {
      // Keep whatever is already on the site rather than blanking the section.
      logger.warn("Instagram sync returned no usable posts; keeping previous feed");
      return;
    }

    await db.doc("public/instagram").set({
      posts,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    logger.info("Instagram feed updated", { count: posts.length });
  }
);
