<template>
  <div class="acc nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <AccountHero lead="Twoje zakupione presety i produkty">
      <template #title>Moje <span class="grad">zakupy</span></template>
      <template v-if="purchases.length" #actions>
        <router-link to="/shop" class="btn btn-g edge">Przejdź do sklepu</router-link>
      </template>
    </AccountHero>

    <section class="acc-wrap acc-body" aria-live="polite">
      <div v-if="loading" class="list" aria-label="Wczytywanie zakupów">
        <div v-for="n in 3" :key="n" class="acc-skel sk"></div>
      </div>

      <div v-else-if="error" class="acc-panel glass edge acc-empty">
        <p class="acc-alert">{{ error }}</p>
        <button type="button" class="btn btn-g edge" @click="fetchPurchases">Spróbuj ponownie</button>
      </div>

      <div v-else-if="purchases.length === 0" class="acc-panel glass edge acc-empty">
        <p class="acc-empty-title">Brak zakupów</p>
        <p class="text-mute">Nie masz jeszcze żadnych zakupionych produktów.</p>
        <div class="acc-actions-row">
          <router-link to="/shop" class="btn btn-v">Przejdź do sklepu</router-link>
        </div>
      </div>

      <template v-else>
        <ul class="list" role="list">
          <li v-for="p in purchases" :key="p.id" class="item">
            <span class="thumb">
              <img v-if="p.productImage" :src="p.productImage" alt="" loading="lazy" decoding="async" />
            </span>
            <span class="main">
              <span class="name">{{ p.productName }}</span>
              <span class="sub">
                <span class="date">{{ formatDate(p.purchaseDate) }}</span>
                <span class="acc-pill" :data-tone="tone(p.status)">{{ statusText(p.status) }}</span>
              </span>
            </span>
            <span class="price display">{{ formatPrice(p.price) }}</span>
            <span class="acts">
              <a
                v-if="p.status === 'completed' && p.downloadUrl"
                :href="p.downloadUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-v"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 4v12" /><path d="M6 10l6 6 6-6" /><path d="M4 20h16" />
                </svg>
                Pobierz<span class="sr-only"> {{ p.productName }}</span>
              </a>
              <button
                v-if="p.downloadUrl"
                type="button"
                class="btn btn-g edge copy"
                :aria-label="`Kopiuj link do ${p.productName}`"
                @click="copyLink(p)"
              >
                <svg v-if="copied === p.id" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" />
                </svg>
                <span>{{ copied === p.id ? 'Skopiowano' : 'Kopiuj link' }}</span>
              </button>
              <span v-if="!(p.status === 'completed' && p.downloadUrl)" class="wait-note">
                {{ p.status === 'failed' ? 'Płatność nie doszła do skutku' : 'Link pojawi się po zaksięgowaniu płatności' }}
              </span>
            </span>
          </li>
        </ul>

        <p class="note text-mute">
          Linki do pobrania są ważne bezterminowo. Możesz pobrać produkty wielokrotnie.
          Jeśli masz problem z pobraniem, <router-link to="/contact">skontaktuj się ze mną</router-link>.
        </p>
      </template>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useToast } from 'vue-toastification'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../composables/useAuth'
import AccountHero from '../components/AccountHero.vue'

const { user } = useAuth()
const toast = useToast()

const purchases = ref([])
const loading = ref(true)
const error = ref('')
const copied = ref(null)

const fetchPurchases = async () => {
  loading.value = true
  error.value = ''
  try {
    // Sorted here instead of orderBy, so the query needs no composite index
    const snap = await getDocs(query(collection(db, 'purchases'), where('userId', '==', user.value.uid)))
    purchases.value = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.purchaseDate?.seconds || 0) - (a.purchaseDate?.seconds || 0))
  } catch {
    error.value = 'Nie udało się pobrać historii zakupów.'
  } finally {
    loading.value = false
  }
}

const formatDate = (ts) =>
  ts?.toDate
    ? ts.toDate().toLocaleDateString('pl-PL', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Przetwarzanie'
const formatPrice = (v) => (typeof v === 'number' ? `${v.toLocaleString('pl-PL')} zł` : '')

const STATUS = { completed: 'Opłacone', pending: 'Oczekujące', failed: 'Nieudane' }
const statusText = (s) => STATUS[s] || 'Oczekujące'
const tone = (s) => (s === 'completed' ? 'ok' : s === 'failed' ? 'bad' : 'wait')

let copiedTimer
const copyLink = async (p) => {
  try {
    await navigator.clipboard.writeText(p.downloadUrl)
    copied.value = p.id
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => (copied.value = null), 2000)
  } catch {
    toast.error('Nie udało się skopiować linku.')
  }
}

// The router guard waits for the session, so the user is known here
onMounted(() => user.value && fetchPurchases())
</script>

<style scoped>
.list {
  display: grid;
  gap: 12px;
}
.sk {
  height: 128px;
}

.item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-areas:
    "thumb main price"
    "acts acts acts";
  align-items: center;
  gap: 18px 20px;
  padding: clamp(14px, 2vw, 20px);
  border-radius: 24px;
  background: var(--glass);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08) inset;
  transition: box-shadow 0.35s;
}
.item:hover {
  box-shadow: 0 0 0 1px rgba(192, 126, 255, 0.35) inset;
}
@media (min-width: 900px) {
  .item {
    grid-template-columns: auto 1fr auto auto;
    grid-template-areas: "thumb main price acts";
    gap: 28px;
  }
}
.thumb {
  grid-area: thumb;
  width: clamp(64px, 8vw, 96px);
  aspect-ratio: 1;
  border-radius: 16px;
  overflow: hidden;
  background: radial-gradient(120px 90px at 30% 30%, rgba(126, 42, 214, 0.5), transparent 70%), #0a0830;
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.main {
  grid-area: main;
  display: grid;
  gap: 8px;
  min-width: 0;
}
.name {
  font-size: clamp(17px, 1.8vw, 22px);
  font-weight: 600;
}
.sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
}
.date {
  color: var(--mute);
  font-size: 14px;
}
.price {
  grid-area: price;
  font-size: clamp(20px, 2.2vw, 30px);
  color: var(--lilac);
  white-space: nowrap;
}
.acts {
  grid-area: acts;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.acts .btn {
  padding: 11px 20px;
  font-size: 14px;
}
.wait-note {
  color: var(--mute);
  font-size: 14px;
}
@media (min-width: 900px) {
  /* same width with or without buttons, so prices line up */
  .acts {
    width: 270px;
    justify-content: flex-end;
    text-align: right;
  }
}
@media (max-width: 899px) {
  .acts .btn {
    flex: 1 1 auto;
  }
}

.note {
  margin-top: 28px;
  max-width: 70ch;
  font-size: 15px;
}
.note a {
  color: var(--lilac);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.note a:hover {
  color: var(--paper);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
