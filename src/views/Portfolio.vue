<template>
  <div class="pf nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <!-- Hero -->
    <section class="wrap hero">
      <p class="status hud"><i></i>{{ camera }}</p>
      <h1 class="display pf-title" v-reveal>
        <span class="reveal-line"><span>Auta</span></span>
        <span class="reveal-line"><span class="grad">i ludzie</span></span>
      </h1>
      <p class="lead text-mute" v-reveal>
        Motoryzacja i portrety. Najnowsze sesje samochodowe trafiają tu prosto z mojego Instagrama.
      </p>

      <!-- Placeholder numbers until the real ones are in -->
      <dl ref="statsEl" class="stats glass edge" v-reveal>
        <div v-for="s in stats" :key="s.label" class="stat">
          <dd class="display">{{ s.shown }}{{ s.suffix }}</dd>
          <dt class="hud">{{ s.label }}</dt>
        </div>
      </dl>
    </section>

    <!-- Most liked Instagram posts -->
    <section v-if="top.length" class="wrap sec">
      <p class="idx hud mb-[18px]" v-reveal>Instagram</p>
      <div class="head" v-reveal>
        <h2 class="display sec-title">
          <span class="reveal-line"><span>Najlepsze</span></span>
          <span class="reveal-line"><span class="grad">kadry</span></span>
        </h2>
        <p>Posty, które polubiliście najbardziej.</p>
      </div>
      <div class="top3">
        <PhotoCard
          v-for="(p, i) in top"
          :key="p.id"
          :photo="p"
          :href="p.href"
          :badge="`#${i + 1}`"
          :delay="i * 120"
          :tilt-max="3"
          :class="`top-${i}`"
        />
      </div>
    </section>

    <!-- Gallery -->
    <section class="wrap sec" aria-labelledby="gallery-title">
      <p class="idx hud mb-[18px]" v-reveal>Galeria</p>
      <div class="head" v-reveal>
        <h2 id="gallery-title" class="display sec-title">
          <span class="reveal-line"><span>Wszystkie</span></span>
          <span class="reveal-line"><span class="grad">sesje</span></span>
        </h2>
      </div>

      <div class="tabs-row">
        <div class="tabs glass edge" role="tablist" aria-label="Kategoria" :style="{ '--i': activeIndex }">
          <span class="pill" aria-hidden="true"></span>
          <button
            v-for="(c, i) in categories"
            :id="`tab-${c.key}`"
            :key="c.key"
            ref="tabEls"
            type="button"
            role="tab"
            class="tab"
            :aria-selected="active === c.key"
            :tabindex="active === c.key ? 0 : -1"
            aria-controls="pf-grid"
            @click="active = c.key"
            @keydown.right.prevent="focusTab(i + 1)"
            @keydown.left.prevent="focusTab(i - 1)"
          >
            {{ c.name }} <span v-if="c.items.length" class="count">{{ c.items.length }}</span>
          </button>
        </div>
      </div>

      <div
        id="pf-grid"
        :key="active"
        class="grid"
        :class="active"
        role="tabpanel"
        :aria-labelledby="`tab-${active}`"
      >
        <PhotoCard
          v-for="(p, i) in current"
          :key="p.id"
          :photo="p"
          button
          :delay="(i % 6) * 80"
          :tilt-max="3"
          :class="tileClass(i)"
          @click="openAt(i)"
        />
      </div>
    </section>

    <!-- CTA -->
    <section class="wrap sec">
      <div class="cta glass edge" v-reveal>
        <h2 class="display cta-title">
          <span class="reveal-line"><span>Twoje auto</span></span>
          <span class="reveal-line"><span class="grad">w tym kadrze</span></span>
        </h2>
        <div class="cta-side">
          <p class="text-mute">Wybierz pakiet i termin, a potwierdzenie dostaniesz mailem.</p>
          <div class="flex flex-wrap gap-3">
            <router-link to="/booking" class="btn btn-v">Zarezerwuj sesję</router-link>
            <router-link to="/services" class="btn btn-g edge">Zobacz cennik</router-link>
          </div>
        </div>
      </div>
    </section>

    <Lightbox v-model:index="viewing" :items="current" :camera="camera" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import PhotoCard from '../components/PhotoCard.vue'
import Lightbox from '../components/Lightbox.vue'
import { work, camera } from '../data/work'
import { portraits } from '../data/portraits'
import { useInstagramFeed } from '../composables/useInstagramFeed'

// Cars come from the latest Instagram posts; the local photos stand in if
// the feed can't be loaded.
const { posts, top, loaded } = useInstagramFeed(10)
const cars = computed(() => (posts.value.length ? posts.value : loaded.value ? work : []))

const categories = computed(() => [
  { key: 'moto', name: 'Motoryzacja', items: cars.value },
  { key: 'portrait', name: 'Portrety', items: portraits },
])
const active = ref('moto')
const activeIndex = computed(() => categories.value.findIndex((c) => c.key === active.value))
const current = computed(() => categories.value[activeIndex.value].items)

const tabEls = ref([])
const focusTab = (i) => {
  const n = categories.value.length
  const next = (i + n) % n
  active.value = categories.value[next].key
  tabEls.value[next]?.focus()
}

// Viewer (closed if its list changes underneath it)
const viewing = ref(null)
watch(current, () => {
  viewing.value = null
})
const openAt = (i) => {
  viewing.value = i
}

// Tile sizes. Cars: a 6-column rhythm of big/tall/wide tiles that always
// closes rows; the last odd tile stretches to fill. Portraits: one feature
// tile per five, alternating sides.
const tileClass = (i) => {
  const n = current.value.length
  if (active.value === 'portrait') {
    const cycle = Math.floor(i / 5)
    if (i % 5 !== 0) return 't-one'
    return cycle % 2 ? 't-feat t-feat-r' : 't-feat'
  }
  const pattern = ['t-big', 't-tall', 't-wide', 't-wide', 't-tall', 't-big']
  const rest = n % 6
  const lastCycle = i >= n - rest
  if (lastCycle) {
    const pos = i % 6
    if (rest === 1) return 't-full'
    if (rest === 3 && pos === 2) return 't-full'
    if (rest === 5 && pos === 4) return 't-full'
  }
  return pattern[i % 6]
}

// Stats count up once when they scroll into view.
const stats = reactive([
  { value: 200, suffix: '+', label: 'Zrealizowanych sesji', shown: 0 },
  { value: 3, suffix: '+', label: 'Lata doświadczenia', shown: 0 },
  { value: 200, suffix: '+', label: 'Zadowolonych klientów', shown: 0 },
  { value: 30, suffix: 'k+', label: 'Wykonanych zdjęć', shown: 0 },
])
const statsEl = ref(null)
let io
let raf = 0
const countUp = () => {
  const start = performance.now()
  const step = (now) => {
    const t = Math.min(1, (now - start) / 1400)
    const e = 1 - Math.pow(1 - t, 3)
    for (const s of stats) s.shown = Math.round(s.value * e)
    if (t < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const s of stats) s.shown = s.value
    return
  }
  io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    io.disconnect()
    countUp()
  })
  io.observe(statsEl.value)
})
onBeforeUnmount(() => {
  io?.disconnect()
  cancelAnimationFrame(raf)
})
</script>

<style scoped>
.pf {
  position: relative;
  z-index: 1; /* sits above the old global body::before glow */
  background: var(--night);
  padding-bottom: 150px;
  overflow-x: clip; /* clip, not hidden, so the sticky tabs still stick */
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
}
.status i {
  position: relative;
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
  padding-top: 144px;
  z-index: 1;
}
.hero .status {
  margin-bottom: 26px;
}
.pf-title {
  font-size: clamp(44px, 10vw, 150px);
}
.pf-title .reveal-line:nth-child(2) {
  padding-left: clamp(40px, 16vw, 260px);
}
.lead {
  max-width: 460px;
  margin: 28px 0 0 auto;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.8s 0.3s, transform 0.8s var(--ease-out) 0.3s;
}
.lead.revealed {
  opacity: 1;
  transform: none;
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  margin: 56px 0 0;
  border-radius: 24px;
}
@media (min-width: 900px) {
  .stats { grid-template-columns: repeat(4, 1fr); }
}
.stat {
  display: flex;
  flex-direction: column-reverse;
  gap: 8px;
  padding: 26px clamp(18px, 2.4vw, 32px);
  border-top: 1px solid rgba(72, 56, 109, 0.45);
  border-left: 1px solid rgba(72, 56, 109, 0.45);
}
.stat:nth-child(-n + 2) { border-top: 0; }
.stat:nth-child(odd) { border-left: 0; }
@media (min-width: 900px) {
  .stat { border-top: 0; }
  .stat:nth-child(odd) { border-left: 1px solid rgba(72, 56, 109, 0.45); }
  .stat:first-child { border-left: 0; }
}
.stat dd {
  margin: 0;
  font-size: clamp(34px, 4vw, 56px);
  font-variant-numeric: tabular-nums;
}

/* Section heads */
.sec {
  padding-top: clamp(120px, 13vw, 190px);
}
.head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-bottom: 44px;
}
.head p {
  color: var(--mute);
  max-width: 360px;
}
.sec-title {
  font-size: clamp(36px, 5.3vw, 76px);
}
.idx::after {
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.9s var(--ease-out) 0.2s;
}
.idx.revealed::after {
  transform: scaleX(1);
}

/* Top 3: #1 big on the left, #2 and #3 stacked */
.top3 {
  display: grid;
  gap: 18px;
  grid-auto-rows: 380px;
}
.top3 :deep(.pcard-wrap) {
  min-height: 0;
}
@media (min-width: 900px) {
  .top3 {
    grid-template-columns: 1.35fr 1fr;
    grid-template-rows: repeat(2, clamp(260px, 24vw, 340px));
  }
  .top-0 { grid-row: span 2; }
}

/* Tabs */
.tabs-row {
  position: sticky;
  top: 92px;
  z-index: 20;
  display: flex;
  margin-bottom: 28px;
  pointer-events: none;
}
.tabs {
  --i: 0;
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  padding: 5px;
  border-radius: 999px;
  pointer-events: auto;
  box-shadow: 0 18px 50px -20px rgba(0, 0, 0, 0.8);
}
.pill {
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 5px;
  width: calc(50% - 5px);
  border-radius: 999px;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 22px rgba(126, 42, 214, 0.7);
  transform: translateX(calc(var(--i) * 100%));
  transition: transform 0.5s var(--ease-out);
}
.tab {
  position: relative;
  padding: 11px 22px;
  border-radius: 999px;
  font-weight: 600;
  color: var(--mute);
  transition: color 0.3s;
  white-space: nowrap;
}
.tab[aria-selected="true"] {
  color: #fff;
}
.tab:hover {
  color: var(--paper);
}
.count {
  margin-left: 4px;
  font-size: 12px;
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}

/* Gallery grid */
.grid {
  display: grid;
  gap: 18px;
  grid-template-columns: 1fr;
  grid-auto-rows: 300px;
  grid-auto-flow: dense;
}
.grid :deep(.pcard-wrap) {
  min-height: 0;
}
.grid.portrait {
  grid-template-columns: repeat(2, 1fr);
  grid-auto-rows: 240px;
}
.portrait .t-feat {
  grid-column: span 2;
  grid-row: span 2;
}
@media (min-width: 640px) {
  .grid.moto {
    grid-template-columns: repeat(2, 1fr);
    grid-auto-rows: clamp(240px, 34vw, 320px);
  }
  .moto .t-big,
  .moto .t-full { grid-column: span 2; }
  .grid.portrait { grid-auto-rows: clamp(260px, 40vw, 380px); }
}
@media (min-width: 1024px) {
  .grid.moto {
    grid-template-columns: repeat(6, 1fr);
    grid-auto-rows: clamp(190px, 19vw, 270px);
  }
  .moto .t-big { grid-column: span 4; grid-row: span 2; }
  .moto .t-tall { grid-column: span 2; grid-row: span 2; }
  .moto .t-wide { grid-column: span 3; }
  .moto .t-full { grid-column: span 6; grid-row: span 2; }

  .grid.portrait {
    grid-template-columns: repeat(4, 1fr);
    grid-auto-rows: clamp(260px, 26vw, 400px);
  }
  .portrait .t-feat-r { grid-column: 3 / span 2; }
}

/* CTA */
.cta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 28px 40px;
  padding: clamp(32px, 5vw, 64px);
  border-radius: 36px;
  background: radial-gradient(700px 300px at 0% 0%, rgba(126, 42, 214, 0.35), transparent 70%), var(--glass);
}
.cta-title {
  font-size: clamp(34px, 5vw, 72px);
}
.cta-side {
  max-width: 420px;
}
.cta-side p {
  margin-bottom: 22px;
}

@media (prefers-reduced-motion: reduce) {
  .lead { opacity: 1; transform: none; }
  .pill { transition: none; }
}
</style>
