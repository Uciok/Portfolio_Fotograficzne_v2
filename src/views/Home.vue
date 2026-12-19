<template>
  <div class="home nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <!-- Hero -->
    <section class="wrap hero">
      <p class="status hud"><i></i>Przyjmuję rezerwacje na nowy sezon</p>
      <div class="hero-title" v-reveal>
        <LiquidWord tag="h1" :lines="heroLines" />
      </div>
      <div class="hero-meta">
        <p class="text-mute max-w-[440px]">
          Fotografia motoryzacyjna i portretowa. Lublin, Warszawa i wszędzie tam, gdzie stoi Twoje auto.
        </p>
        <div class="flex flex-wrap gap-3">
          <router-link to="/portfolio" class="btn btn-g edge">Zobacz portfolio</router-link>
          <router-link to="/booking" class="btn btn-v">Zarezerwuj sesję</router-link>
        </div>
      </div>
      <div class="relative">
        <div class="floor" aria-hidden="true"></div>
        <div class="floor-grid hero-floor" aria-hidden="true"></div>
        <ViewfinderFrame :photo="hero" :focus="{ x: 24, y: 50, w: 13, h: 15 }" />
      </div>
    </section>

    <!-- Recent work -->
    <section class="wrap sec">
      <p class="idx hud mb-[18px]" v-reveal>Portfolio</p>
      <div class="head" v-reveal>
        <h2 class="display sec-title">
          <span class="reveal-line"><span>Ostatnie</span></span>
          <span class="reveal-line"><span class="grad">sesje</span></span>
        </h2>
      </div>
      <div class="grid4">
        <!-- Latest Instagram posts (synced daily at 18:00); falls back to local work -->
        <template v-if="igPosts.length">
          <PhotoCard v-for="(p, i) in igPosts" :key="p.id" :photo="p" :href="p.href" :delay="i * 110" />
        </template>
        <template v-else-if="igLoaded">
          <PhotoCard v-for="(p, i) in recent" :key="p.photo.id" :photo="p.photo" :position="p.pos" :delay="i * 110" to="/portfolio" />
        </template>
      </div>
    </section>

    <!-- Motoryzacja -->
    <section class="word" aria-labelledby="word-title" v-parallax>
      <div class="ring ring-b" aria-hidden="true"></div>
      <div class="ring" aria-hidden="true"></div>
      <div class="ring ring-dash" aria-hidden="true"></div>
      <div class="liquid-wrap">
        <LiquidWord text="Motoryzacja" heading-id="word-title" />
      </div>
      <div class="scanline" aria-hidden="true"></div>
      <div class="floor-grid word-floor" aria-hidden="true"></div>
    </section>

    <!-- Night -->
    <section class="night">
      <div class="wrap">
        <p class="idx hud mb-[18px]" v-reveal>Sesje nocne</p>
        <div class="head" v-reveal>
          <h2 class="display sec-title">
            <span class="reveal-line"><span>Po <span class="grad">zmroku</span></span></span>
          </h2>
        </div>
        <div class="split">
          <PhotoCard :photo="night[0]" :caption="false" class="split-a" :delay="0" />
          <PhotoCard :photo="night[1]" :caption="false" class="split-b" :delay="140" />
          <PhotoCard :photo="night[2]" :caption="false" class="split-c" :delay="260" />
          <PhotoCard :photo="night[3]" :caption="false" class="split-d" :delay="380" />
        </div>
      </div>
    </section>

    <!-- Packages -->
    <section class="wrap pt-8">
      <p class="idx hud mb-[18px]" v-reveal>Cennik</p>
      <div class="head" v-reveal>
        <h2 class="display sec-title"><span class="reveal-line"><span>Pakiety</span></span></h2>
        <p>Cena obejmuje obróbkę każdego zdjęcia. Przy rezerwacji wpłacasz 30% zaliczki.</p>
      </div>
      <div class="pk">
        <article v-for="(pkg, i) in packages" :key="pkg.name" class="pkg edge" :class="{ hot: pkg.hot }" v-tilt="4" v-reveal :style="{ '--d': i * 120 + 'ms' }">
          <div class="pkg-spot" aria-hidden="true"></div>
          <div class="orb" aria-hidden="true"></div>
          <span class="tag">{{ pkg.tag }}</span>
          <h3 class="pkg-name">{{ pkg.name }}</h3>
          <p class="price">{{ pkg.price }} <small>zł</small></p>
          <ul>
            <li v-for="f in pkg.features" :key="f">{{ f }}</li>
          </ul>
          <router-link to="/booking" class="btn w-full" :class="pkg.hot ? 'btn-v' : 'btn-g edge'">
            Wybierz {{ pkg.name }}
          </router-link>
        </article>
      </div>
      <p class="text-mute text-sm mt-6">
        Sesje portretowe od 299 zł.
        <router-link to="/services" class="text-lilac underline underline-offset-4">Zobacz pełny cennik</router-link>
      </p>
    </section>

    <!-- CTA -->
    <section class="wrap cta edge" v-reveal v-parallax>
      <div class="cta-img"><img :src="palace.src" :alt="`${palace.title}, ${palace.label}`" loading="lazy" decoding="async" /></div>
      <div class="shade" aria-hidden="true"></div>
      <div class="cta-corners" aria-hidden="true">
        <span class="c tl"></span><span class="c tr"></span><span class="c bl"></span><span class="c br"></span>
      </div>
      <div class="cta-in" v-reveal>
        <p class="status hud"><i></i>Odpowiadam w ciągu 24 godzin</p>
        <h2 class="display cta-title">
          <span class="reveal-line"><span>Twoje auto</span></span>
          <span class="reveal-line"><span class="grad">jest następne</span></span>
        </h2>
        <p class="text-mute mb-8 max-w-[440px]">Wybierz pakiet i termin, a potwierdzenie dostaniesz mailem.</p>
        <div class="flex flex-wrap gap-3">
          <router-link to="/booking" class="btn btn-v">Zarezerwuj sesję</router-link>
          <router-link to="/contact" class="btn btn-g edge">Napisz do mnie</router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import ViewfinderFrame from '../components/ViewfinderFrame.vue'
import PhotoCard from '../components/PhotoCard.vue'
import LiquidWord from '../components/LiquidWord.vue'

const heroLines = [
  { text: 'Zarezerwuj' },
  { text: 'swój kadr', class: 'grad', align: 'right' },
]
import { byId } from '../data/work'
import { useInstagramFeed } from '../composables/useInstagramFeed'

const { posts: igPosts, loaded: igLoaded } = useInstagramFeed(4)

const hero = byId('dsc02291')
const palace = byId('dsc02769')

const recent = [
  { photo: byId('dsc01750'), pos: '62% 50%' },
  { photo: byId('dsc07678'), pos: '58% 50%' },
  { photo: byId('dsc01148'), pos: '55% 50%' },
  { photo: byId('dsc00713'), pos: 'center' },
]

const night = ['dsc02430', 'dsc02624', 'dsc02632', 'dsc02466'].map(byId)

const packages = [
  { name: 'Basic', tag: '1 godzina', price: 499, features: ['15 zdjęć po obróbce', '1 lokalizacja', 'Gotowe w 14 dni'] },
  { name: 'Standard', tag: 'Najczęściej wybierany', price: 799, hot: true, features: ['25 zdjęć po obróbce', '2 lokalizacje', 'Wideo 10–15 s do rolek'] },
  { name: 'Premium', tag: 'Do 4 godzin', price: 1299, features: ['40 zdjęć po obróbce', '3+ lokalizacje i sesja nocna', 'Wideo 30–60 s z montażem'] },
]
</script>

<style scoped>
.home {
  position: relative;
  z-index: 1; /* sits above the old global body::before glow */
  background: var(--night);
  padding-bottom: 150px;
  overflow: hidden;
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
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--focus);
  box-shadow: 0 0 12px var(--focus);
}

/* Hero */
.hero {
  padding-top: 144px;
  z-index: 1;
}
.hero .status {
  margin-bottom: 26px;
}
.hero-title {
  --liquid-size: clamp(36px, 8.9vw, 128px);
  --liquid-pad: 0;
}
.hero-title .reveal-line > span {
  transition-duration: 1.1s;
}
.hero-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin: 28px 0 36px;
}
.floor {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: -170px;
  width: min(1500px, 120vw);
  height: 240px;
  background: radial-gradient(ellipse 50% 60% at 50% 0%, rgba(251, 176, 255, 0.55), rgba(126, 42, 214, 0.35) 40%, transparent 70%);
  filter: blur(18px);
  z-index: -1;
}
.hero-floor {
  bottom: -260px;
  z-index: -1;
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

.grid4 {
  display: grid;
  gap: 18px;
  grid-template-columns: 1fr;
  grid-auto-rows: 340px;
}
@media (min-width: 640px) {
  .grid4 { grid-template-columns: repeat(2, 1fr); grid-auto-rows: clamp(300px, 40vw, 440px); }
}
@media (min-width: 1024px) {
  .grid4 { grid-template-columns: repeat(4, 1fr); }
}

/* Motoryzacja */
.word {
  position: relative;
  height: clamp(420px, 42vw, 620px);
  margin-top: clamp(100px, 12vw, 170px);
  display: grid;
  place-items: center;
  overflow: hidden;
}
.scanline {
  position: absolute;
  left: 0;
  right: 0;
  top: 41%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--lilac), transparent);
  box-shadow: 0 0 24px 4px rgba(251, 176, 255, 0.5);
}
.word-floor {
  bottom: -170px;
}
.ring {
  position: absolute;
  width: min(560px, 90vw);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 1px solid rgba(192, 126, 255, 0.25);
}
.ring-b {
  width: min(760px, 120vw);
  border-color: rgba(192, 126, 255, 0.12);
}

/* Night */
.night {
  position: relative;
  margin-top: 140px;
  padding: 120px 0;
}
.night::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(var(--night), #04021c 25%, #04021c 75%, var(--night));
  z-index: -1;
}
.split {
  display: grid;
  gap: 18px;
  grid-template-columns: 1fr 1fr;
  grid-auto-rows: 240px;
}
@media (min-width: 1024px) {
  .split {
    grid-template-columns: 1.25fr 1fr 1fr;
    grid-template-rows: 261px 261px;
  }
  .split-a { grid-row: span 2; }
  .split-b { grid-column: 2; grid-row: 1; }
  .split-c { grid-column: 2; grid-row: 2; }
  .split-d { grid-column: 3; grid-row: 1 / span 2; }
}

/* Packages */
.pk {
  display: grid;
  gap: 18px;
}
@media (min-width: 900px) {
  .pk { grid-template-columns: repeat(3, 1fr); }
}
.pkg {
  position: relative;
  border-radius: 24px;
  padding: 34px;
  overflow: hidden;
  background: linear-gradient(160deg, rgba(33, 25, 69, 0.9), rgba(10, 8, 48, 0.6));
}
.pkg.hot {
  background: linear-gradient(160deg, rgba(70, 36, 130, 0.85), rgba(20, 12, 70, 0.7));
}
.pkg.hot::before {
  content: "";
  position: absolute;
  left: 50%;
  top: -1px;
  transform: translateX(-50%);
  width: 60%;
  height: 1px;
  background: linear-gradient(90deg, transparent, #fff, transparent);
  box-shadow: 0 0 30px 6px rgba(251, 176, 255, 0.6);
}
.orb {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  margin: 10px 0 30px 10px;
  position: relative;
  background: #05042a;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.15), 0 0 0 10px rgba(126, 42, 214, 0.15),
    0 0 0 22px rgba(126, 42, 214, 0.07), 0 0 40px 10px rgba(192, 126, 255, 0.35);
}
.orb::after {
  content: "";
  position: absolute;
  inset: 20px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fff, var(--lilac2) 45%, var(--violet));
}
.tag {
  position: absolute;
  right: 30px;
  top: 34px;
  font-size: 13px;
  color: var(--lilac);
  border: 1px solid rgba(251, 176, 255, 0.35);
  border-radius: 999px;
  padding: 4px 12px;
}
.pkg-name {
  text-transform: uppercase;
  font-size: 26px;
}
.price {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  font-size: 64px;
  line-height: 1.1;
  margin: 16px 0 6px;
}
.price small {
  font-size: 20px;
  color: var(--mute);
}
.pkg ul {
  list-style: none;
  margin: 22px 0 30px;
  padding: 0;
  color: var(--mute);
}
.pkg li {
  padding: 10px 0;
  border-top: 1px solid rgba(72, 56, 109, 0.6);
  display: flex;
  gap: 10px;
  align-items: center;
}
.pkg li::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--lilac2);
  box-shadow: 0 0 8px var(--lilac2);
}

/* CTA */
.cta {
  margin-top: clamp(110px, 12vw, 170px);
  height: clamp(460px, 37vw, 540px);
  border-radius: 36px;
  overflow: hidden;
  padding: 0;
}
.cta img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 60%;
}
.shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(0, 0, 38, 0.96), rgba(0, 0, 38, 0.65) 55%, rgba(0, 0, 38, 0.15));
}
.cta-corners {
  position: absolute;
  inset: 22px;
  pointer-events: none;
}
.c {
  position: absolute;
  width: 34px;
  height: 34px;
  border: 2px solid rgba(255, 255, 255, 0.85);
}
.tl { left: 0; top: 0; border-right: 0; border-bottom: 0; border-radius: 10px 0 0 0; }
.tr { right: 0; top: 0; border-left: 0; border-bottom: 0; border-radius: 0 10px 0 0; }
.bl { left: 0; bottom: 0; border-right: 0; border-top: 0; border-radius: 0 0 0 10px; }
.br { right: 0; bottom: 0; border-left: 0; border-top: 0; border-radius: 0 0 10px 0; }
.cta-in {
  position: absolute;
  left: clamp(32px, 5vw, 72px);
  right: 32px;
  top: 50%;
  transform: translateY(-50%);
  max-width: 780px;
}
.cta-in .status {
  margin-bottom: 18px;
}
.cta-title {
  font-size: clamp(34px, 5vw, 72px);
  margin-bottom: 22px;
}

/* ---------- Motion ---------- */
.status i {
  position: relative;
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

/* Section index line draws in */
.idx::after {
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.9s var(--ease-out) 0.2s;
}
.idx.revealed::after {
  transform: scaleX(1);
}

/* Motoryzacja: the liquid word drifts gently with scroll, rings turn */
.word {
  --p: 0;
}
.liquid-wrap {
  position: relative;
  z-index: 2;
  width: 100%;
  transform: translateX(calc(var(--p) * 3%));
}
.scanline {
  transform: translateY(calc(var(--p) * -120px));
}
.ring {
  transform: scale(calc(1 + var(--p) * 0.06));
}
.ring-dash {
  width: min(660px, 105vw);
  border: 0;
  background: conic-gradient(from 0deg, rgba(251, 176, 255, 0.7) 0 6deg, transparent 6deg 30deg,
      rgba(192, 126, 255, 0.5) 30deg 33deg, transparent 33deg 120deg,
      rgba(251, 176, 255, 0.7) 120deg 124deg, transparent 124deg 360deg);
  -webkit-mask: radial-gradient(closest-side, transparent calc(100% - 2px), #000 calc(100% - 2px));
  mask: radial-gradient(closest-side, transparent calc(100% - 2px), #000 calc(100% - 2px));
  animation: spin 26s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Night: photos switch on like lights */
.night :deep(.revealed .media img) {
  animation: lights-on 1.4s steps(1, end) var(--d) both;
}
@keyframes lights-on {
  0% { filter: brightness(0.15); }
  12% { filter: brightness(1.1); }
  18% { filter: brightness(0.3); }
  30% { filter: brightness(1.15); }
  38% { filter: brightness(0.55); }
  50%, 100% { filter: brightness(1); }
}

/* Packages: rise in, tilt and a spotlight under the pointer */
.pkg {
  --rx: 0deg;
  --ry: 0deg;
  --mx: 50%;
  --my: 0%;
  opacity: 0;
  transform: perspective(1000px) translateY(40px) rotateX(var(--rx)) rotateY(var(--ry));
  transition: opacity 0.8s var(--d), transform 0.9s var(--ease-out) var(--d), box-shadow 0.4s;
}
.pkg.revealed {
  opacity: 1;
  transform: perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry));
}
.pkg.revealed:hover {
  transition: opacity 0.8s, transform 0.2s, box-shadow 0.4s;
  box-shadow: 0 30px 90px -30px rgba(126, 42, 214, 0.9);
}
.pkg-spot {
  position: absolute;
  inset: 0;
  background: radial-gradient(380px circle at var(--mx) var(--my), rgba(192, 126, 255, 0.22), transparent 60%);
  opacity: 0;
  transition: opacity 0.4s;
  pointer-events: none;
}
.pkg:hover .pkg-spot {
  opacity: 1;
}
.orb {
  transition: transform 0.6s var(--ease-out), box-shadow 0.6s;
}
.pkg:hover .orb {
  transform: scale(1.08);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.25), 0 0 0 12px rgba(126, 42, 214, 0.25),
    0 0 0 26px rgba(126, 42, 214, 0.1), 0 0 60px 16px rgba(192, 126, 255, 0.55);
}
.orb::after {
  animation: orb 5s ease-in-out infinite;
}
@keyframes orb {
  50% { transform: scale(0.82); filter: hue-rotate(25deg); }
}
.pkg li {
  transition: color 0.3s, padding-left 0.3s var(--ease-out);
}
.pkg li:hover {
  color: var(--paper);
  padding-left: 6px;
}

/* CTA: slow zoom on reveal, parallax, brackets close in */
.cta {
  --p: 0;
}
.cta-img {
  position: absolute;
  inset: -8% 0;
  transform: translateY(calc(var(--p) * 6%));
}
.cta-img img {
  transform: scale(1.18);
  transition: transform 6s cubic-bezier(0.16, 1, 0.3, 1);
}
.cta.revealed .cta-img img {
  transform: scale(1);
}
.cta-corners .c {
  transition: transform 1s var(--ease-out) 0.3s, opacity 0.6s 0.3s;
  opacity: 0;
}
.cta-corners .tl { transform: translate(-24px, -24px); }
.cta-corners .tr { transform: translate(24px, -24px); }
.cta-corners .bl { transform: translate(-24px, 24px); }
.cta-corners .br { transform: translate(24px, 24px); }
.cta.revealed .cta-corners .c {
  opacity: 1;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .pkg, .cta-corners .c { opacity: 1; transform: none; }
  .night :deep(.media img) { animation: none; }
}
</style>
