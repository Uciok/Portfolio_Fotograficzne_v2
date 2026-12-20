<template>
  <div class="acc nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <AccountHero lead="Twoje zdjęcia z sesji">
      <template #title>Moje <span class="grad">galerie</span></template>
    </AccountHero>

    <section class="acc-wrap acc-body" aria-live="polite">
      <div v-if="loading" class="grid" aria-label="Wczytywanie galerii">
        <div v-for="n in 2" :key="n" class="acc-skel sk"></div>
      </div>

      <div v-else-if="error" class="acc-panel glass edge acc-empty">
        <p class="acc-alert">{{ error }}</p>
        <button type="button" class="btn btn-g edge" @click="fetchGalleries">Spróbuj ponownie</button>
      </div>

      <div v-else-if="galleries.length === 0" class="acc-panel glass edge acc-empty">
        <p class="acc-empty-title">Brak galerii</p>
        <p class="text-mute">Nie masz jeszcze przypisanych żadnych galerii ze zdjęciami. Galeria pojawi się tutaj po sesji.</p>
        <div class="acc-actions-row">
          <router-link to="/booking" class="btn btn-v">Zarezerwuj sesję</router-link>
          <router-link to="/contact" class="btn btn-g edge">Skontaktuj się</router-link>
        </div>
      </div>

      <div v-else class="grid">
        <router-link
          v-for="(g, i) in galleries"
          :key="g.id"
          :to="`/gallery/${g.id}`"
          class="card"
          :class="{ wide: galleries.length % 2 === 1 && i === 0 }"
        >
          <span class="cover">
            <img v-if="g.coverImage" :src="g.coverImage" alt="" loading="lazy" decoding="async" />
            <span v-else class="no-cover" aria-hidden="true"></span>
          </span>
          <span class="info">
            <span class="meta hud">
              {{ photoCount(g) }}<template v-if="g.createdAt">, {{ formatDate(g.createdAt) }}</template>
            </span>
            <span class="name">{{ g.title }}</span>
            <span v-if="g.description" class="desc">{{ g.description }}</span>
          </span>
          <span class="go" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14" /><path d="M13 6l6 6-6 6" />
            </svg>
          </span>
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../composables/useAuth'
import AccountHero from '../components/AccountHero.vue'

const { user } = useAuth()
const galleries = ref([])
const loading = ref(true)
const error = ref('')

const plural = (n, one, few, many) => {
  if (n === 1) return one
  const d = n % 10
  const t = n % 100
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many
}
const photoCount = (g) => {
  const n = g.photos?.length || 0
  return `${n} ${plural(n, 'zdjęcie', 'zdjęcia', 'zdjęć')}`
}
const formatDate = (ts) =>
  ts?.toDate ? ts.toDate().toLocaleDateString('pl-PL', { year: 'numeric', month: 'long', day: 'numeric' }) : ''

const fetchGalleries = async () => {
  loading.value = true
  error.value = ''
  try {
    const snap = await getDocs(query(collection(db, 'galleries'), where('clientId', '==', user.value.uid)))
    galleries.value = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)) // newest first
  } catch {
    error.value = 'Nie udało się pobrać galerii. Spróbuj ponownie później.'
  } finally {
    loading.value = false
  }
}

// The router guard waits for the session, so the user is known here
onMounted(() => user.value && fetchGalleries())
</script>

<style scoped>
.grid {
  display: grid;
  gap: clamp(16px, 2vw, 24px);
}
@media (min-width: 768px) {
  .grid { grid-template-columns: 1fr 1fr; }
  .wide { grid-column: 1 / -1; }
  .wide .cover { aspect-ratio: 21 / 9; }
}
.sk {
  aspect-ratio: 4 / 3;
  border-radius: 28px;
}

.card {
  position: relative;
  display: block;
  border-radius: 28px;
  overflow: hidden;
  isolation: isolate;
  color: var(--paper);
  background: var(--glass);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08) inset;
  transition: transform 0.5s var(--ease-out), box-shadow 0.4s;
}
.card:hover,
.card:focus-visible {
  transform: translateY(-4px);
  box-shadow: 0 0 0 1px rgba(192, 126, 255, 0.45) inset, 0 30px 60px -30px rgba(126, 42, 214, 0.9);
}
.cover {
  display: block;
  aspect-ratio: 4 / 3;
}
.cover img,
.no-cover {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 1.2s var(--ease-out);
}
.no-cover {
  background: radial-gradient(400px 260px at 30% 30%, rgba(126, 42, 214, 0.5), transparent 70%), #0a0830;
}
.card:hover .cover img {
  transform: scale(1.04);
}
/* text sits on a dark fade over the bottom of the photo */
.info {
  position: absolute;
  inset: auto 0 0 0;
  display: grid;
  gap: 6px;
  padding: clamp(20px, 3vw, 32px);
  padding-right: 88px;
  background: linear-gradient(0deg, rgba(2, 2, 30, 0.92) 0%, rgba(2, 2, 30, 0.6) 60%, transparent);
  z-index: 1;
}
.meta {
  color: var(--lilac);
}
.name {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  font-size: clamp(22px, 2.6vw, 34px);
  line-height: 1;
  text-transform: uppercase;
}
.desc {
  color: rgba(234, 230, 255, 0.75);
  font-size: 15px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.go {
  position: absolute;
  right: clamp(20px, 3vw, 32px);
  bottom: clamp(20px, 3vw, 32px);
  z-index: 2;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(3, 3, 44, 0.5);
  backdrop-filter: blur(8px);
  transition: background 0.3s, border-color 0.3s, transform 0.4s var(--ease-out);
}
.card:hover .go {
  background: var(--violet);
  border-color: transparent;
  transform: translateX(4px);
}
@media (prefers-reduced-motion: reduce) {
  .card:hover, .card:focus-visible { transform: none; }
  .card:hover .cover img { transform: none; }
}
</style>
