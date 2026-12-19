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

    <!-- Packages -->
    <section class="wrap sec">
      <p class="idx hud mb-[18px]" v-reveal>Cennik</p>
      <div class="head" v-reveal>
        <h2 class="display sec-title"><span class="reveal-line"><span>Pakiety</span></span></h2>
        <p>Cena obejmuje obróbkę każdego zdjęcia. Przy rezerwacji wpłacasz 30% zaliczki.</p>
      </div>
      <div class="pk">
        <PackageCard v-for="(pkg, i) in packages" :key="pkg.id" :pkg="pkg" items="highlights" :delay="i * 120" />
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
import PackageCard from '../components/PackageCard.vue'
import { packages as allPackages } from '../data/packages'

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


const packages = allPackages.moto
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

/* Packages */
.pk {
  display: grid;
  gap: 18px;
}
@media (min-width: 900px) {
  .pk { grid-template-columns: repeat(3, 1fr); }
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
  .cta-corners .c { opacity: 1; transform: none; }
}
</style>
