import { ref } from "vue";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";

// Reads the feed that the daily `syncInstagram` function writes to
// Firestore (public/instagram). Returns [] until it loads or if it's
// unavailable, so callers can show their own fallback.

const MONTHS = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];

const formatDate = (iso) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

// First line of the caption without hashtags/mentions, shortened for the card.
const titleFrom = (caption) => {
  const line = (caption || "").split("\n").find((l) => l.replace(/[#@]\S+/g, "").trim()) || "";
  const clean = line.replace(/[#@]\S+/g, "").replace(/\s+/g, " ").trim();
  if (!clean) return "Nowy post";
  return clean.length > 42 ? clean.slice(0, 40).trimEnd() + "…" : clean;
};

export function useInstagramFeed(count = 4) {
  const posts = ref([]);
  const loaded = ref(false);

  const load = async () => {
    try {
      const snap = await getDoc(doc(db, "public", "instagram"));
      const list = snap.exists() ? snap.data().posts || [] : [];
      posts.value = list.slice(0, count).map((p) => ({
        id: p.id,
        src: p.image,
        title: titleFrom(p.caption),
        label: formatDate(p.timestamp),
        href: p.permalink,
        isInstagram: true,
        isVideo: p.type === "VIDEO",
      }));
    } catch (err) {
      // Feed not set up yet or rules block it: keep the fallback photos.
      posts.value = [];
    } finally {
      loaded.value = true;
    }
  };

  load();
  return { posts, loaded };
}
