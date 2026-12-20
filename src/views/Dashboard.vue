<template>
  <div class="db nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <!-- Hero -->
    <section class="wrap hero">
      <p class="status hud"><i></i><span class="email">Zalogowano jako {{ user?.email }}</span></p>
      <div class="hero-row">
        <h1 class="display db-title" v-reveal>
          <span class="reveal-line"><span>{{ firstName ? 'Cześć,' : 'Twój' }} <span class="grad">{{ firstName || 'panel' }}</span></span></span>
        </h1>
        <button type="button" class="btn btn-g edge logout" :disabled="leaving" @click="handleLogout">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" />
          </svg>
          Wyloguj się
        </button>
      </div>
    </section>

    <!-- Account -->
    <section class="wrap account" aria-label="Twoje konto">
      <nav class="rows" aria-label="Panel klienta" v-reveal>
        <router-link v-for="r in rows" :key="r.to" :to="r.to" class="row">
          <span class="row-lead">
            <span v-if="r.count !== undefined" class="count display" :aria-hidden="r.count === null">
              {{ r.count === null ? '–' : r.count }}
            </span>
            <span v-else class="avatar display" aria-hidden="true">{{ initial }}</span>
          </span>
          <span class="row-text">
            <span class="row-title">{{ r.title }}</span>
            <span class="row-sub">{{ r.sub }}</span>
          </span>
          <span class="row-go" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14" /><path d="M13 6l6 6-6 6" />
            </svg>
          </span>
        </router-link>
      </nav>

    </section>

    <!-- Next session -->
    <section class="wrap sec" aria-labelledby="next-title">
      <p class="idx hud" v-reveal>Rezerwacje</p>
      <h2 id="next-title" class="display sec-title" v-reveal>
        <span class="reveal-line"><span>Najbliższa sesja</span></span>
      </h2>

      <div class="next glass edge" v-reveal aria-live="polite">
        <div v-if="loadingBookings" class="next-skel" aria-label="Wczytywanie rezerwacji">
          <span></span><span></span><span></span>
        </div>

        <div v-else-if="bookingsError" class="next-empty">
          <p>{{ bookingsError }}</p>
          <button type="button" class="btn btn-g edge" @click="fetchBookings">Spróbuj ponownie</button>
        </div>

        <div v-else-if="nextBooking" class="next-body">
          <div class="when">
            <span class="day display">{{ dayNum(nextBooking.date) }}</span>
            <span class="when-meta">
              <span class="month">{{ monthName(nextBooking.date) }}</span>
              <span class="hud">{{ weekday(nextBooking.date) }}, {{ nextBooking.time }}</span>
            </span>
          </div>
          <dl class="facts">
            <div>
              <dt class="hud">Pakiet</dt>
              <dd>{{ nextBooking.packageName }}</dd>
            </div>
            <div>
              <dt class="hud">Miejsce</dt>
              <dd>{{ nextBooking.location || 'Do ustalenia' }}</dd>
            </div>
            <div>
              <dt class="hud">Status</dt>
              <dd><span class="pill" :data-status="nextBooking.status">{{ statusLabel(nextBooking.status) }}</span></dd>
            </div>
          </dl>
          <p class="countdown">{{ countdown(nextBooking.date) }}</p>
        </div>

        <div v-else class="next-empty">
          <p class="empty-title">Nie masz zaplanowanej sesji</p>
          <p class="text-mute">Wybierz pakiet i termin. Potwierdzę go w ciągu 24 godzin.</p>
          <router-link to="/booking" class="btn btn-v">Zarezerwuj sesję</router-link>
        </div>
      </div>

      <div v-if="otherBookings.length" class="history" v-reveal>
        <h3 class="hud history-title">Pozostałe rezerwacje</h3>
        <ul>
          <li v-for="b in otherBookings" :key="b.id">
            <span class="h-date">{{ shortDate(b.date) }}, {{ b.time }}</span>
            <span class="h-pkg">{{ b.packageName }}</span>
            <span class="pill" :data-status="b.status">{{ statusLabel(b.status) }}</span>
          </li>
        </ul>
      </div>
      <p class="help text-mute" v-reveal>
        Masz pytania? <router-link to="/contact">Skontaktuj się ze mną</router-link>.
      </p>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { user, logout } = useAuth()

const displayName = ref('')
const galleries = ref(null) // null = still loading or failed
const purchases = ref(null)
const bookings = ref([])
const loadingBookings = ref(true)
const bookingsError = ref('')
const leaving = ref(false)

const firstName = computed(() => displayName.value.trim().split(/\s+/)[0] || '')
const initial = computed(() => (firstName.value || user.value?.email || '?').charAt(0).toUpperCase())

const plural = (n, one, few, many) => {
  if (n === 1) return one
  const d = n % 10
  const t = n % 100
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many
}

const rows = computed(() => [
  {
    to: '/galleries',
    title: 'Moje galerie',
    count: galleries.value === null ? null : galleries.value,
    sub: galleries.value
      ? `${galleries.value} ${plural(galleries.value, 'galeria', 'galerie', 'galerii')} ze zdjęciami z sesji`
      : 'Tu pojawią się zdjęcia z Twoich sesji',
  },
  {
    to: '/my-purchases',
    title: 'Moje zakupy',
    count: purchases.value === null ? null : purchases.value,
    sub: purchases.value
      ? `${purchases.value} ${plural(purchases.value, 'preset', 'presety', 'presetów')} do pobrania`
      : 'Kupione presety pobierzesz stąd',
  },
  {
    to: '/profile',
    title: 'Profil',
    sub: displayName.value ? 'Imię, telefon i dane konta' : 'Uzupełnij imię i telefon',
  },
])

// Bookings: dates are stored as "YYYY-MM-DD" strings
const toDate = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const todayStr = () => {
  const n = new Date()
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`
}
const dayNum = (s) => toDate(s).getDate()
const monthName = (s) => toDate(s).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' }).replace(/^\d+\s*/, '')
const weekday = (s) => toDate(s).toLocaleDateString('pl-PL', { weekday: 'long' })
const shortDate = (s) => toDate(s).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric' })
const countdown = (s) => {
  const days = Math.round((toDate(s) - toDate(todayStr())) / 86400000)
  if (days === 0) return 'To już dziś'
  if (days === 1) return 'Już jutro'
  return `Za ${days} ${plural(days, 'dzień', 'dni', 'dni')}`
}

const STATUS = {
  pending: 'Czeka na potwierdzenie',
  confirmed: 'Potwierdzona',
  completed: 'Zrealizowana',
  cancelled: 'Anulowana',
}
const statusLabel = (s) => STATUS[s] || 'Czeka na potwierdzenie'

const sorted = computed(() =>
  [...bookings.value].filter((b) => typeof b.date === 'string').sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
)
const nextBooking = computed(() => {
  const today = todayStr()
  return sorted.value.find((b) => b.date >= today && b.status !== 'cancelled' && b.status !== 'completed') || null
})
const otherBookings = computed(() =>
  sorted.value
    .filter((b) => b !== nextBooking.value)
    .reverse() // newest first
    .slice(0, 5),
)

const byUser = (name, field) => query(collection(db, name), where(field, '==', user.value.uid))

const fetchBookings = async () => {
  loadingBookings.value = true
  bookingsError.value = ''
  try {
    const snap = await getDocs(byUser('bookings', 'userId'))
    bookings.value = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch {
    bookingsError.value = 'Nie udało się wczytać rezerwacji.'
  } finally {
    loadingBookings.value = false
  }
}

const fetchCounts = async () => {
  const [g, p, profile] = await Promise.allSettled([
    getDocs(byUser('galleries', 'clientId')),
    getDocs(byUser('purchases', 'userId')),
    getDoc(doc(db, 'users', user.value.uid)),
  ])
  if (g.status === 'fulfilled') galleries.value = g.value.size
  if (p.status === 'fulfilled') purchases.value = p.value.size
  if (profile.status === 'fulfilled' && profile.value.exists()) displayName.value = profile.value.data().displayName || ''
}

const handleLogout = async () => {
  leaving.value = true
  try {
    await logout()
    router.push('/')
  } catch {
    leaving.value = false
  }
}

onMounted(() => {
  // The router guard waits for the session, so the user is known here
  if (!user.value) return
  fetchBookings()
  fetchCounts()
})
</script>

<style scoped>
.db {
  position: relative;
  z-index: 1; /* sits above the old global body::before glow */
  background: var(--night);
  padding-bottom: 150px;
  overflow-x: clip;
}
.wrap {
  position: relative;
  max-width: 1312px;
  margin: 0 auto;
  padding: 0 16px;
}
@media (min-width: 768px) {
  .wrap { padding: 0 32px; }
}
@media (min-width: 1376px) {
  .wrap { padding: 0; }
}

.status {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.status .email {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.status i {
  position: relative;
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--focus);
  box-shadow: 0 0 12px var(--focus);
}
.status i::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px solid var(--focus);
  animation: ping 2.4s var(--ease-out) infinite;
}
@keyframes ping {
  0% { transform: scale(1); opacity: 0.9; }
  70%, 100% { transform: scale(3); opacity: 0; }
}

/* Hero */
.hero {
  padding-top: 128px;
  z-index: 1;
}
.hero .status {
  margin-bottom: 18px;
}
.account {
  padding-top: clamp(28px, 4vw, 48px);
}
.hero-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 28px;
}
.db-title {
  font-size: clamp(34px, 5.4vw, 80px);
  min-width: 0;
  overflow-wrap: anywhere;
}
.logout:disabled {
  opacity: 0.6;
  cursor: progress;
}

/* Sections */
.sec {
  padding-top: clamp(72px, 9vw, 128px);
}
.sec .idx {
  margin-bottom: 18px;
}
.sec-title {
  font-size: clamp(30px, 4.2vw, 60px);
  margin-bottom: clamp(28px, 4vw, 48px);
}
/* room for the dot over Ż, which the reveal mask would otherwise clip */
.sec-title .reveal-line {
  padding-top: 0.14em;
  margin-top: -0.14em;
}
.idx::after {
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.9s var(--ease-out) 0.2s;
}
.idx.revealed::after {
  transform: scaleX(1);
}

/* Next session panel */
.next {
  border-radius: 32px;
  padding: clamp(24px, 4vw, 48px);
  background: radial-gradient(700px 300px at 0% 0%, rgba(126, 42, 214, 0.32), transparent 70%), var(--glass);
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 0.8s 0.15s, transform 0.9s var(--ease-out) 0.15s;
}
.next.revealed {
  opacity: 1;
  transform: none;
}
.next-body {
  display: grid;
  gap: 28px 56px;
  align-items: center;
}
@media (min-width: 900px) {
  .next-body {
    grid-template-columns: auto 1fr auto;
  }
}
.when {
  display: flex;
  align-items: center;
  gap: 18px;
}
.day {
  font-size: clamp(88px, 11vw, 150px);
  line-height: 0.8;
  background: linear-gradient(180deg, #fff 10%, var(--lilac2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.when-meta {
  display: grid;
  gap: 6px;
}
.month {
  font-size: clamp(22px, 2.4vw, 30px);
  font-weight: 600;
}
.when-meta .hud {
  font-size: 14px;
}
.facts {
  display: grid;
  gap: 18px 32px;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
}
.facts dt {
  margin-bottom: 6px;
}
.facts dd {
  font-size: 17px;
  font-weight: 500;
}
.countdown {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  font-size: clamp(18px, 1.8vw, 22px);
  text-transform: uppercase;
  color: var(--lilac);
  white-space: nowrap;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: #ffd48a;
  background: rgba(255, 196, 92, 0.12);
  border: 1px solid rgba(255, 196, 92, 0.35);
}
.pill::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.pill[data-status="confirmed"] {
  color: #8ff0c0;
  background: rgba(90, 230, 160, 0.12);
  border-color: rgba(90, 230, 160, 0.35);
}
.pill[data-status="completed"] {
  color: var(--lilac);
  background: rgba(192, 126, 255, 0.12);
  border-color: rgba(192, 126, 255, 0.35);
}
.pill[data-status="cancelled"] {
  color: var(--mute);
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.15);
}

.next-empty {
  display: grid;
  justify-items: start;
  gap: 12px;
}
.next-empty .btn {
  margin-top: 10px;
}
.empty-title {
  font-size: clamp(22px, 2.4vw, 30px);
  font-weight: 600;
}

.next-skel {
  display: grid;
  gap: 14px;
}
.next-skel span {
  height: 18px;
  border-radius: 9px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.05));
  background-size: 200% 100%;
  animation: shimmer 1.4s linear infinite;
}
.next-skel span:first-child {
  height: 64px;
  width: 40%;
  border-radius: 16px;
}
.next-skel span:last-child {
  width: 60%;
}
@keyframes shimmer {
  to { background-position: -200% 0; }
}

/* Booking history */
.history {
  margin-top: 28px;
  opacity: 0;
  transition: opacity 0.8s 0.3s;
}
.history.revealed {
  opacity: 1;
}
.history-title {
  margin-bottom: 10px;
}
.history li {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px 20px;
  align-items: center;
  padding: 16px 4px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.h-date {
  font-weight: 500;
}
.h-pkg {
  grid-row: 2;
  color: var(--mute);
  font-size: 14px;
}
.history .pill {
  grid-row: 1 / span 2;
  grid-column: 2;
}
@media (min-width: 768px) {
  .history li {
    grid-template-columns: 220px 1fr auto;
  }
  .h-pkg {
    grid-row: auto;
  }
  .history .pill {
    grid-row: auto;
    grid-column: auto;
  }
}

/* Account rows */
.rows {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.8s 0.15s, transform 0.9s var(--ease-out) 0.15s;
}
.rows.revealed {
  opacity: 1;
  transform: none;
}
.row {
  position: relative;
  display: grid;
  grid-template-columns: clamp(64px, 9vw, 120px) 1fr auto;
  align-items: center;
  gap: 16px clamp(16px, 3vw, 40px);
  padding: clamp(18px, 2.4vw, 28px) clamp(8px, 1.4vw, 18px);
  border-radius: 20px;
  color: var(--paper);
  transition: transform 0.45s var(--ease-out), background 0.35s;
}
/* straight divider, kept apart from the row so its rounded hover corners don't bend it */
.row::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  transition: opacity 0.3s;
}
.row:hover::after,
.row:focus-visible::after {
  opacity: 0;
}
/* grows a little and lifts onto a soft violet glass on hover */
.row:hover,
.row:focus-visible {
  transform: scale(1.025);
  background: radial-gradient(500px 120px at 0% 50%, rgba(126, 42, 214, 0.22), transparent 75%), rgba(255, 255, 255, 0.03);
  z-index: 1;
}
/* violet line that grows across the top border on hover */
.row::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 1px;
  background: linear-gradient(90deg, var(--lilac2), var(--violet-hi), transparent);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.6s var(--ease-out);
}
.row:hover::before,
.row:focus-visible::before {
  transform: scaleX(1);
}
.count {
  font-size: clamp(44px, 6vw, 88px);
  line-height: 0.85;
  color: var(--lilac);
}
.avatar {
  display: grid;
  place-items: center;
  width: clamp(48px, 6vw, 80px);
  aspect-ratio: 1;
  border-radius: 50%;
  font-size: clamp(22px, 2.6vw, 34px);
  background: linear-gradient(160deg, var(--violet-hi), var(--violet));
  box-shadow: 0 10px 40px -10px rgba(126, 42, 214, 0.9);
}
.row-text {
  display: grid;
  gap: 4px;
  min-width: 0;
}
.row-title {
  font-size: clamp(20px, 2.2vw, 28px);
  font-weight: 600;
}
.row-sub {
  color: var(--mute);
  font-size: 15px;
}
.row-go {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.14);
  transition: background 0.3s, border-color 0.3s, transform 0.4s var(--ease-out);
}
.row:hover .row-go {
  background: var(--violet);
  border-color: transparent;
  transform: translateX(4px);
}
@media (max-width: 480px) {
  .row-go {
    width: 40px;
    height: 40px;
  }
}

.help {
  margin-top: 32px;
}
.help a {
  color: var(--lilac);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.help a:hover {
  color: var(--paper);
}

@media (prefers-reduced-motion: reduce) {
  .next, .rows, .history { opacity: 1; transform: none; }
  .row:hover, .row:focus-visible { transform: none; }
  .status i::after, .next-skel span { animation: none; }
}
</style>
