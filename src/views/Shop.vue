<template>
  <div class="sh nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <!-- Hero -->
    <section class="wrap hero">
      <p class="status hud"><i></i>Presety do Lightrooma</p>
      <h1 class="display sh-title" v-reveal>
        <span class="reveal-line"><span>Sklep</span></span>
        <span class="reveal-line"><span class="grad">z presetami</span></span>
      </h1>
      <p class="lead text-mute" v-reveal>
        Profesjonalne presety Lightroom stworzone podczas setek sesji. Nadaj swoim zdjęciom unikalny charakter!
      </p>
    </section>

    <!-- Products -->
    <section class="wrap prod-sec" aria-label="Presety">
      <div class="toolbar">
        <SegmentTabs v-model="filter" :options="filterOptions" label="Kategoria" panel-id="prod-grid" id-prefix="sh-tab" />
        <label class="sort glass edge">
          <span class="sr-only">Sortuj</span>
          <select v-model="sortBy">
            <option value="default">Domyślnie</option>
            <option value="price-low">Cena: od najniższej</option>
            <option value="price-high">Cena: od najwyższej</option>
          </select>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 4.5l3 3 3-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </label>
      </div>

      <div id="prod-grid" :key="filter" class="prod-grid" role="tabpanel" :aria-labelledby="`sh-tab-${filter}`">
        <article v-for="(p, i) in shown" :key="p.id" class="prod edge" v-reveal v-tilt="3" :style="{ '--d': i * 90 + 'ms' }">
          <button type="button" class="prod-media" :aria-label="`${p.title}, zobacz przykłady i szczegóły`" @click="openProduct(p)">
            <img :src="p.images[0]" alt="" loading="lazy" decoding="async" />
            <img class="alt" :src="p.images[1]" alt="" loading="lazy" decoding="async" />
            <span class="prod-count hud">{{ p.count }} presetów</span>
            <span v-if="p.tag" class="prod-tag">{{ p.tag }}</span>
            <span class="prod-peek" aria-hidden="true">Zobacz przykłady</span>
          </button>
          <div class="prod-body">
            <p class="hud prod-cat">{{ categories[p.category] }}</p>
            <h3 class="prod-title">{{ p.title }}</h3>
            <p class="text-mute prod-desc">{{ p.description }}</p>
            <div class="prod-buy">
              <p class="prod-price">{{ p.price }} <small>zł</small></p>
              <router-link v-if="isOwned(p.id)" to="/my-purchases" class="btn btn-g edge">Masz go, pobierz</router-link>
              <button v-else-if="has(p.id)" type="button" class="btn btn-g edge" @click="cartOpen = true">W koszyku</button>
              <button v-else type="button" class="btn btn-v" @click="addToCart(p)">Do koszyka</button>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- Why -->
    <section class="wrap sec">
      <p class="idx hud mb-[18px]" v-reveal>Dlaczego warto</p>
      <ul class="why">
        <li v-for="(w, i) in why" :key="w.title" class="why-item" v-reveal :style="{ '--d': i * 120 + 'ms' }">
          <h3>{{ w.title }}</h3>
          <p class="text-mute">{{ w.text }}</p>
        </li>
      </ul>
    </section>

    <!-- FAQ -->
    <section class="wrap sec faq-sec">
      <div class="faq-side">
        <p class="idx hud mb-[18px]" v-reveal>FAQ</p>
        <h2 class="display sec-title" v-reveal>
          <span class="reveal-line"><span>Pytania</span></span>
          <span class="reveal-line"><span class="grad">o presety</span></span>
        </h2>
      </div>
      <FaqList :items="faqs" />
    </section>

    <!-- CTA -->
    <section class="wrap sec">
      <div class="cta glass edge" v-reveal>
        <h2 class="display cta-title">
          <span class="reveal-line"><span>Wolisz sesję</span></span>
          <span class="reveal-line"><span class="grad">zamiast presetów?</span></span>
        </h2>
        <div class="cta-side">
          <p class="text-mute">Zobacz pakiety sesji motoryzacyjnych i portretowych.</p>
          <div class="flex flex-wrap gap-3">
            <router-link to="/booking" class="btn btn-v">Zarezerwuj sesję</router-link>
            <router-link to="/services" class="btn btn-g edge">Zobacz cennik</router-link>
          </div>
        </div>
      </div>
    </section>

    <ProductDialog
      :product="viewing"
      :owned="viewing ? isOwned(viewing.id) : false"
      :in-cart="viewing ? has(viewing.id) : false"
      @close="viewing = null"
      @add="addToCart"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../composables/useAuth'
import { useCart } from '../composables/useCart'
import { products, categories } from '../data/products'
import SegmentTabs from '../components/SegmentTabs.vue'
import FaqList from '../components/FaqList.vue'
import ProductDialog from '../components/ProductDialog.vue'

const toast = useToast()
const { user } = useAuth()
const { has, add, open: cartOpen } = useCart()

// Products the signed-in user already bought
const ownedProducts = ref([])
const fetchOwnedProducts = async () => {
  if (!user.value) {
    ownedProducts.value = []
    return
  }
  try {
    const q = query(collection(db, 'purchases'), where('userId', '==', user.value.uid))
    const snapshot = await getDocs(q)
    ownedProducts.value = snapshot.docs
      .map((doc) => doc.data())
      .filter((p) => p.status !== 'failed')
      .map((p) => p.productId)
  } catch {
    ownedProducts.value = []
  }
}
watch(user, fetchOwnedProducts, { immediate: true })
const isOwned = (id) => ownedProducts.value.includes(id)

// Filter and sort
const filter = ref('all')
const sortBy = ref('default')
const filterOptions = computed(() => [
  { key: 'all', label: 'Wszystkie', count: products.length },
  ...Object.entries(categories).map(([key, label]) => ({
    key,
    label,
    count: products.filter((p) => p.category === key).length,
  })),
])
const shown = computed(() => {
  const list = filter.value === 'all' ? [...products] : products.filter((p) => p.category === filter.value)
  if (sortBy.value === 'price-low') list.sort((a, b) => a.price - b.price)
  else if (sortBy.value === 'price-high') list.sort((a, b) => b.price - a.price)
  return list
})

// Cart
const addToCart = (product) => {
  if (isOwned(product.id)) {
    toast.info('Masz już ten pakiet w swoich zakupach.')
    return
  }
  if (add(product)) toast.success(`${product.title} w koszyku`)
}

// Details dialog
const viewing = ref(null)
const openProduct = (p) => {
  viewing.value = p
}

const why = [
  { title: 'Profesjonalna jakość', text: 'Stworzone podczas setek sesji. Sprawdzone na tysiącach zdjęć.' },
  { title: 'Natychmiastowy dostęp', text: 'Po zakupie otrzymasz link do pobrania w ciągu 5 minut.' },
  { title: 'Darmowe aktualizacje', text: 'Lifetime updates bez dodatkowych opłat. Raz kupujesz, zawsze masz.' },
]

const faqs = [
  {
    question: 'Jak instalować presety?',
    answer:
      'Do każdego pakietu dołączona jest szczegółowa instrukcja instalacji w formie PDF oraz video tutorial. Instalacja trwa 2–3 minuty.\n\nPresety działają na:\n• Lightroom Classic (Windows/Mac)\n• Lightroom CC (Windows/Mac)\n• Lightroom Mobile (iOS/Android)',
  },
  {
    question: 'Czy mogę zwrócić produkt?',
    answer:
      'Tak! Oferujemy 100% gwarancję zwrotu pieniędzy w ciągu 30 dni.\n\nJeśli z jakiegokolwiek powodu nie jesteś zadowolony, wystarczy napisać maila a zwrócimy całą kwotę - bez pytań.\n\nTwoje zadowolenie jest najważniejsze!',
  },
  {
    question: 'Czy otrzymam aktualizacje?',
    answer:
      'Tak! Wszystkie aktualizacje są DARMOWE i na zawsze.\n\nOtrzymasz:\n• Nowe presety dodawane do pakietu\n• Poprawki i optymalizacje\n• Dostęp do nowych wersji\n• Wsparcie techniczne\n\nRaz kupujesz, zawsze masz dostęp!',
  },
  {
    question: 'Na ilu komputerach mogę używać?',
    answer:
      'Możesz używać presetów na nieograniczonej liczbie swoich urządzeń.\n\nLicencja osobista obejmuje:\n• Wszystkie Twoje komputery\n• Wszystkie Twoje urządzenia mobilne\n• Użytek komercyjny (możesz edytować zdjęcia dla klientów)\n\nNie możesz: odsprzedawać presetów ani udostępniać innym osobom.',
  },
]
</script>

<style scoped>
.sh {
  position: relative;
  z-index: 1; /* sits above the old global body::before glow */
  background: var(--night);
  padding-bottom: 150px;
  overflow-x: clip; /* clip, not hidden, so the sticky toolbar still sticks */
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
.sh-title {
  font-size: clamp(32px, 8.2vw, 124px);
}
.sh-title .reveal-line:nth-child(2) {
  white-space: nowrap;
}
@media (min-width: 1024px) {
  .sh-title .reveal-line:nth-child(2) { padding-left: clamp(40px, 12vw, 200px); }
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

.sec {
  padding-top: clamp(120px, 13vw, 190px);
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

/* Toolbar: category tabs + sort, sticks under the navbar */
.prod-sec {
  padding-top: clamp(64px, 8vw, 110px);
}
.toolbar {
  position: sticky;
  top: 92px;
  z-index: 20;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
  pointer-events: none;
}
.toolbar > * {
  pointer-events: auto;
}
.sort {
  position: relative;
  display: flex;
  align-items: center;
  border-radius: 999px;
  color: var(--paper);
  box-shadow: 0 18px 50px -20px rgba(0, 0, 0, 0.8);
}
.sort select {
  appearance: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  padding: 14px 44px 14px 22px;
  border-radius: 999px;
  cursor: pointer;
}
.sort select option {
  background: #17103c;
  color: var(--paper);
}
.sort svg {
  position: absolute;
  right: 20px;
  pointer-events: none;
  color: var(--lilac);
}
/* On small screens the four tabs scroll sideways instead of squeezing */
@media (max-width: 700px) {
  .toolbar :deep(.tabs) {
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }
  .toolbar :deep(.tab) {
    padding: 10px 14px;
  }
}

/* Product grid */
.prod-grid {
  display: grid;
  gap: 18px;
}
@media (min-width: 680px) {
  .prod-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1100px) {
  .prod-grid { grid-template-columns: repeat(3, 1fr); }
}
.prod {
  --rx: 0deg;
  --ry: 0deg;
  --d: 0ms;
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 24px;
  overflow: hidden;
  background: linear-gradient(160deg, rgba(33, 25, 69, 0.9), rgba(10, 8, 48, 0.6));
  opacity: 0;
  transform: perspective(1000px) translateY(40px) rotateX(var(--rx)) rotateY(var(--ry));
  transition: opacity 0.8s var(--d), transform 0.9s var(--ease-out) var(--d), box-shadow 0.4s;
}
.prod.revealed {
  opacity: 1;
  transform: perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry));
}
.prod.revealed:hover {
  transition: opacity 0.8s, transform 0.2s, box-shadow 0.4s;
  box-shadow: 0 30px 90px -30px rgba(126, 42, 214, 0.9);
}
.prod-media {
  position: relative;
  display: block;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  cursor: zoom-in;
}
.prod-media img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: opacity 0.6s, transform 1.2s var(--ease-out);
}
/* Hover swaps to a second example photo */
.prod-media .alt {
  opacity: 0;
}
.prod:hover .prod-media .alt,
.prod-media:focus-visible .alt {
  opacity: 1;
}
.prod:hover .prod-media img {
  transform: scale(1.05);
}
.prod-media::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 38, 0.55), transparent 35%, transparent 70%, rgba(0, 0, 38, 0.5));
}
.prod-count {
  position: absolute;
  top: 16px;
  left: 18px;
  z-index: 1;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.6);
}
.prod-tag {
  position: absolute;
  top: 12px;
  right: 14px;
  z-index: 1;
  font-size: 12px;
  color: #fff;
  border-radius: 999px;
  padding: 4px 12px;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 16px rgba(126, 42, 214, 0.7);
}
.prod-peek {
  position: absolute;
  left: 50%;
  bottom: 16px;
  z-index: 1;
  translate: -50% 10px;
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  background: rgba(0, 0, 38, 0.7);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  opacity: 0;
  transition: opacity 0.3s, translate 0.4s var(--ease-out);
}
.prod:hover .prod-peek,
.prod-media:focus-visible .prod-peek {
  opacity: 1;
  translate: -50% 0;
}
.prod-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 24px 26px 26px;
}
.prod-cat {
  color: var(--lilac2);
  margin-bottom: 8px;
}
.prod-title {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 22px;
  line-height: 1.05;
  margin-bottom: 10px;
}
.prod-desc {
  font-size: 15px;
  margin-bottom: 22px;
}
.prod-buy {
  margin-top: auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-top: 18px;
  border-top: 1px solid rgba(72, 56, 109, 0.6);
}
.prod-price {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  font-size: 36px;
  line-height: 1;
}
.prod-price small {
  font-size: 16px;
  color: var(--mute);
}

/* Why */
.why {
  display: grid;
  gap: 18px 32px;
  margin: 0;
  padding: 0;
  list-style: none;
}
@media (min-width: 900px) {
  .why { grid-template-columns: repeat(3, 1fr); }
}
.why-item {
  --d: 0ms;
  position: relative;
  padding-top: 26px;
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.7s var(--d), transform 0.8s var(--ease-out) var(--d);
}
.why-item::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 1px;
  background: linear-gradient(90deg, var(--lilac2), rgba(72, 56, 109, 0.5));
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 1s var(--ease-out) calc(var(--d) + 0.2s);
}
.why-item.revealed {
  opacity: 1;
  transform: none;
}
.why-item.revealed::before {
  transform: scaleX(1);
}
.why-item h3 {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  text-transform: uppercase;
  font-size: clamp(20px, 2vw, 26px);
  margin-bottom: 10px;
}

/* FAQ */
.faq-sec {
  display: grid;
  gap: 36px 64px;
  align-items: start;
}
@media (min-width: 1024px) {
  .faq-sec { grid-template-columns: 0.8fr 1.2fr; }
  .faq-side {
    position: sticky;
    top: 120px;
  }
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
  font-size: clamp(30px, 4.6vw, 68px);
}
.cta-side {
  max-width: 420px;
}
.cta-side p {
  margin-bottom: 22px;
}

@media (prefers-reduced-motion: reduce) {
  .lead, .prod, .why-item { opacity: 1; transform: none; }
  .why-item::before { transform: none; }
}
</style>
