<template>
  <div class="sv nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <!-- Hero -->
    <section class="wrap hero">
      <p class="status hud"><i></i>Zaliczka 30% przy rezerwacji</p>
      <h1 class="display sv-title" v-reveal>
        <span class="reveal-line"><span>Cennik</span></span>
        <span class="reveal-line"><span class="grad">i pakiety</span></span>
      </h1>
      <p class="lead text-mute" v-reveal>
        Wybierz pakiet dla siebie. Wszystkie ceny zawierają profesjonalną obróbkę i dostawę w formie cyfrowej.
      </p>
    </section>

    <!-- Packages + comparison share the sticky category switch -->
    <section class="wrap pk-sec" aria-label="Pakiety">
      <div class="tabs-row">
        <SegmentTabs
          v-model="active"
          :options="categories"
          label="Rodzaj sesji"
          panel-id="pk-panel"
          id-prefix="pk-tab"
        />
      </div>

      <div id="pk-panel" role="tabpanel" :aria-labelledby="`pk-tab-${active}`">
        <div :key="active" class="pk">
          <PackageCard v-for="(pkg, i) in current" :key="pkg.id" :pkg="pkg" show-summary :delay="i * 120" />
        </div>

        <div class="cmp-head" v-reveal>
          <h2 class="display sec-title">
            <span class="reveal-line"><span>Porównanie</span></span>
            <span class="reveal-line"><span class="grad">pakietów</span></span>
          </h2>
        </div>
        <div class="cmp-wrap glass edge" v-reveal>
          <table :key="active" class="cmp">
            <caption class="sr-only">Porównanie pakietów: {{ activeLabel }}</caption>
            <thead>
              <tr>
                <th scope="col"><span class="sr-only">Cecha</span></th>
                <th v-for="pkg in current" :key="pkg.id" scope="col" :class="{ hot: pkg.hot }">{{ pkg.name }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, r) in rows" :key="row[0]" :style="{ '--r': r * 50 + 'ms' }">
                <th scope="row">{{ row[0] }}</th>
                <td v-for="(cell, c) in row.slice(1)" :key="c" :class="{ hot: current[c]?.hot, last: r === rows.length - 1 }">
                  <template v-if="cell">{{ cell }}</template>
                  <template v-else><span aria-hidden="true" class="none">—</span><span class="sr-only">brak</span></template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="wrap sec faq-sec">
      <div class="faq-side">
        <p class="idx hud mb-[18px]" v-reveal>FAQ</p>
        <h2 class="display sec-title" v-reveal>
          <span class="reveal-line"><span>Często</span></span>
          <span class="reveal-line"><span>zadawane</span></span>
          <span class="reveal-line"><span class="grad">pytania</span></span>
        </h2>
      </div>
      <FaqList :items="faqs" />
    </section>

    <!-- CTA -->
    <section class="wrap sec">
      <div class="cta glass edge" v-reveal>
        <h2 class="display cta-title">
          <span class="reveal-line"><span>Nie możesz</span></span>
          <span class="reveal-line"><span class="grad">się zdecydować?</span></span>
        </h2>
        <div class="cta-side">
          <p class="text-mute">Skontaktuj się ze mną, a wspólnie dobierzemy pakiet.</p>
          <div class="flex flex-wrap gap-3">
            <router-link to="/contact" class="btn btn-v">Napisz do mnie</router-link>
            <router-link to="/booking" class="btn btn-g edge">Zarezerwuj termin</router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import PackageCard from '../components/PackageCard.vue'
import SegmentTabs from '../components/SegmentTabs.vue'
import FaqList from '../components/FaqList.vue'
import { packages, comparison } from '../data/packages'

const categories = [
  { key: 'moto', label: 'Motoryzacja' },
  { key: 'portrait', label: 'Portrety' },
]
const active = ref('moto')
const activeLabel = computed(() => categories.find((c) => c.key === active.value).label)
const current = computed(() => packages[active.value])
const rows = computed(() => comparison[active.value])

const faqs = [
  {
    question: 'Jak długo czekam na zdjęcia?',
    answer:
      'Czas realizacji zależy od wybranego pakietu:\n\n• Basic: 14 dni\n• Standard: 7–10 dni\n• Premium: 7 dni\n\nOferuję również ekspresową realizację w 3 dni za dodatkową opłatą 150 zł.',
  },
  {
    question: 'Czy mogę dokupić dodatkowe zdjęcia?',
    answer:
      'Tak! Po sesji otrzymasz galerię ze wszystkimi zdjęciami (nieobrobionymi). Możesz dokupić dodatkowe zdjęcia:\n\n• Pojedyncze zdjęcie: 30 zł/szt\n• Pakiet 5 zdjęć: 120 zł (24 zł/szt)\n• Pakiet 10 zdjęć: 200 zł (20 zł/szt)',
  },
  {
    question: 'W jakiej formie otrzymam zdjęcia?',
    answer:
      'Wszystkie zdjęcia otrzymasz w formie cyfrowej:\n\n• Link do pobrania (ważny 30 dni)\n• Rozdzielczość: Full HD (gotowe do druku)\n• Format: JPG\n• Opcjonalnie: RAW za dodatkową opłatą\n\nZdjęcia będą gotowe do publikacji na social media i druku.',
  },
  {
    question: 'Czy muszę wpłacić zaliczkę?',
    answer:
      'Tak, aby zarezerwować termin:\n\n• Zaliczka: 30% wartości pakietu\n• Termin wpłaty: do 3 dni od rezerwacji\n• Pozostała kwota: po sesji, przed odbiorem zdjęć\n• Metody płatności: przelew, BLIK, gotówka',
  },
  {
    question: 'Co jeśli pogoda będzie zła?',
    answer:
      'Dla sesji plenerowych:\n\n• Monitoruję prognozy na 48h przed sesją\n• W razie złej pogody kontaktuję się z Tobą\n• Przenosimy sesję na inny termin (bez dodatkowych opłat)\n• Możliwa zamiana na sesję studyjną\n\nTwoja wygoda i jakość zdjęć są priorytetem!',
  },
  {
    question: 'Czy mogę anulować rezerwację?',
    answer:
      'Warunki anulacji:\n\n• Do 7 dni przed: 100% zwrotu zaliczki\n• 3–7 dni przed: 50% zwrotu zaliczki\n• Mniej niż 3 dni: brak zwrotu\n\nMożesz też przełożyć termin bez dodatkowych opłat (do 2 tygodni od pierwotnej daty).',
  },
]
</script>

<style scoped>
.sv {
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
.sv-title {
  font-size: clamp(44px, 10vw, 150px);
}
.sv-title .reveal-line:nth-child(2) {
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

/* Packages */
.pk-sec {
  padding-top: clamp(64px, 8vw, 110px);
}
.tabs-row {
  position: sticky;
  top: 92px;
  z-index: 20;
  display: flex;
  margin-bottom: 28px;
  pointer-events: none;
}
.pk {
  display: grid;
  gap: 18px;
}
@media (min-width: 900px) {
  .pk { grid-template-columns: repeat(3, 1fr); }
}

/* Comparison table */
.cmp-head {
  padding-top: clamp(100px, 11vw, 160px);
  margin-bottom: 36px;
}
.cmp-wrap {
  border-radius: 28px;
  overflow-x: auto;
  padding: 8px clamp(2px, 2vw, 24px);
}
.cmp {
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}
.cmp th,
.cmp td {
  padding: 18px clamp(6px, 1.4vw, 20px);
  text-align: center;
  border-bottom: 1px solid rgba(72, 56, 109, 0.55);
  font-size: clamp(13px, 1.3vw, 16px);
}
@media (max-width: 480px) {
  .cmp th,
  .cmp td { padding: 14px 4px; font-size: 12.5px; }
  .cmp tbody th { padding-left: 8px; }
}
.cmp tbody tr:last-child th,
.cmp tbody tr:last-child td {
  border-bottom: 0;
}
.cmp thead th {
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-size: clamp(13px, 1.3vw, 15px);
  color: var(--paper);
}
.cmp tbody th {
  text-align: left;
  font-weight: 500;
  color: var(--mute);
}
.cmp td {
  color: var(--paper);
}
/* The recommended column glows */
.cmp .hot {
  background: rgba(126, 42, 214, 0.16);
}
.cmp thead .hot {
  color: var(--lilac);
  box-shadow: inset 0 2px 0 var(--lilac2);
}
.cmp .last {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  font-size: clamp(15px, 1.7vw, 22px);
}
.none {
  color: rgba(169, 166, 201, 0.45);
}
/* Rows slide in one after another */
.cmp tbody tr {
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 0.5s calc(var(--r) + 0.2s), transform 0.6s var(--ease-out) calc(var(--r) + 0.2s), background-color 0.3s;
}
.cmp-wrap.revealed tbody tr {
  opacity: 1;
  transform: none;
}
.cmp tbody tr:hover {
  background: rgba(255, 255, 255, 0.03);
}

/* FAQ: title on the left stays in view while answers open on the right */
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
  .lead, .cmp tbody tr { opacity: 1; transform: none; }
}
</style>
