<template>
  <div class="ab nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <!-- Hero: name on the left, portrait in a viewfinder on the right -->
    <section class="wrap hero">
      <div class="hero-text">
        <p class="status hud"><i></i>Lublin i Warszawa</p>
        <h1 class="display name" v-reveal>
          <span class="reveal-line"><span>Dawid</span></span>
          <span class="reveal-line"><span class="grad">Uciński</span></span>
        </h1>
        <p class="lead text-mute" v-reveal>
          Fotograf motoryzacyjny i portretowy. Przyjeżdżam tam, gdzie stoi Twoje auto.
        </p>
        <div class="flex flex-wrap gap-3 cta-row" v-reveal>
          <router-link to="/contact" class="btn btn-v">Napisz do mnie</router-link>
          <router-link to="/portfolio" class="btn btn-g edge">Zobacz portfolio</router-link>
        </div>
      </div>

      <figure class="me edge" v-reveal v-tilt="3">
        <img
          src="/images/ja-gero.webp"
          alt="Dawid Uciński, portret w studiu"
          width="1067"
          height="1600"
          decoding="async"
        />
        <div class="me-shade" aria-hidden="true"></div>
        <span class="c tl" aria-hidden="true"></span><span class="c tr" aria-hidden="true"></span>
        <span class="c bl" aria-hidden="true"></span><span class="c br" aria-hidden="true"></span>
        <div class="af" aria-hidden="true"><span class="af-label hud">AF oko</span></div>
      </figure>
    </section>

    <!-- Story -->
    <section class="wrap sec">
      <p class="idx hud mb-[18px]" v-reveal>Historia</p>
      <div class="story" v-reveal>
        <p class="story-lead display">
          <span class="reveal-line"><span>Fotografuję</span></span>
          <span class="reveal-line"><span>od ponad <span class="grad nowrap">3 lat</span></span></span>
        </p>
        <div class="story-body text-mute">
          <p>
            Zaczęło się od aparatu i fascynacji samochodami. Chciałem pokazać auta tak, jak widzą je ich
            właściciele: z charakterem, w dobrym świetle i w miejscu, które do nich pasuje.
          </p>
          <p>
            Dziś robię sesje motoryzacyjne i portretowe. Najnowsze znajdziesz w
            <router-link to="/portfolio" class="inline-link">portfolio</router-link>.
          </p>
        </div>
      </div>
    </section>

    <!-- How a session works -->
    <section class="wrap sec">
      <p class="idx hud mb-[18px]" v-reveal>Współpraca</p>
      <div class="head" v-reveal>
        <h2 class="display sec-title">
          <span class="reveal-line"><span>Jak</span></span>
          <span class="reveal-line"><span class="grad">pracuję</span></span>
        </h2>
      </div>
      <ol class="steps">
        <li v-for="(s, i) in steps" :key="s.title" class="step" v-reveal :style="{ '--d': i * 120 + 'ms' }">
          <span class="step-n display">{{ String(i + 1).padStart(2, '0') }}</span>
          <h3>{{ s.title }}</h3>
          <p class="text-mute">{{ s.text }}</p>
        </li>
      </ol>
    </section>

    <!-- Gear -->
    <section class="wrap sec">
      <p class="idx hud mb-[18px]" v-reveal>Sprzęt</p>
      <div class="head" v-reveal>
        <h2 class="display sec-title">
          <span class="reveal-line"><span>Mój</span></span>
          <span class="reveal-line"><span class="grad">zestaw</span></span>
        </h2>
      </div>
      <div class="gear">
        <figure class="gear-img edge" v-reveal v-parallax>
          <img src="/images/sony.webp" alt="Aparat Sony w ciemnym studiu" width="1600" height="1067" loading="lazy" decoding="async" />
        </figure>
        <dl class="gear-list">
          <div v-for="(g, i) in gear" :key="g.name" class="gear-row" v-reveal :style="{ '--d': i * 90 + 'ms' }">
            <dt class="hud">{{ g.kind }}</dt>
            <dd>{{ g.name }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <!-- CTA -->
    <section class="wrap sec">
      <div class="cta glass edge" v-reveal>
        <h2 class="display cta-title">
          <span class="reveal-line"><span>Porozmawiajmy</span></span>
          <span class="reveal-line"><span class="grad">o Twojej sesji</span></span>
        </h2>
        <div class="cta-side">
          <p class="text-mute">Napisz, co chcesz sfotografować, a zaproponuję pakiet i termin.</p>
          <div class="flex flex-wrap gap-3">
            <router-link to="/contact" class="btn btn-v">Napisz do mnie</router-link>
            <router-link to="/services" class="btn btn-g edge">Zobacz cennik</router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const steps = [
  { title: 'Rezerwacja', text: 'Wybierasz pakiet i wolny termin w kalendarzu.' },
  { title: 'Sesja', text: 'Od godziny do czterech, w miejscu, które razem wybierzemy.' },
  { title: 'Obróbka', text: 'Każde zdjęcie edytuję ręcznie. Gotowe są w 7\u2060–\u206014 dni.' },
  { title: 'Galeria', text: 'Zdjęcia pobierasz z prywatnej galerii na stronie.' },
]

const gear = [
  { kind: 'Aparat', name: 'Sony A7 III' },
  { kind: 'Obiektyw', name: 'Sony FE 28 mm F2' },
  { kind: 'Obiektyw', name: 'Sony FE 50 mm F1.8' },
  { kind: 'Gimbal', name: 'DJI RS 3 Mini' },
]
</script>

<style scoped>
.ab {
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

/* Fade-up for plain text blocks */
.lead,
.cta-row {
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.8s 0.25s, transform 0.8s var(--ease-out) 0.25s;
}
.cta-row {
  transition-delay: 0.4s;
}
.lead.revealed,
.cta-row.revealed {
  opacity: 1;
  transform: none;
}

/* Hero */
.hero {
  z-index: 1;
  padding-top: 132px;
  display: grid;
  gap: 48px;
  align-items: center;
}
@media (min-width: 1024px) {
  .hero {
    grid-template-columns: 1.15fr 1fr;
    gap: 64px;
  }
}
.hero .status {
  margin-bottom: 26px;
}
.name {
  font-size: clamp(48px, 9vw, 132px);
}
.lead {
  max-width: 420px;
  margin: 28px 0 32px;
  font-size: 18px;
}

/* Portrait in a viewfinder */
.me {
  --rx: 0deg;
  --ry: 0deg;
  position: relative;
  margin: 0;
  justify-self: center;
  width: min(100%, 480px);
  aspect-ratio: 2 / 3;
  border-radius: 28px;
  overflow: hidden;
  background: #0a0830;
  transform: perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 0.5s var(--ease-out), box-shadow 0.5s;
  box-shadow: 0 40px 100px -40px rgba(126, 42, 214, 0.9);
}
.me img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  clip-path: inset(100% 0 0 0);
  transform: scale(1.15);
  transition: clip-path 1.2s var(--ease-out) 0.15s, transform 1.8s var(--ease-out) 0.15s;
}
.me.revealed img {
  clip-path: inset(0);
  transform: scale(1);
}
.me-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 60%, rgba(0, 0, 38, 0.55));
  pointer-events: none;
}
.me .c {
  position: absolute;
  width: 30px;
  height: 30px;
  border: 2px solid rgba(255, 255, 255, 0.9);
  opacity: 0;
  transition: transform 0.9s var(--ease-out) 0.9s, opacity 0.5s 0.9s;
}
.me .tl { left: 18px; top: 18px; border-right: 0; border-bottom: 0; border-radius: 8px 0 0 0; transform: translate(-16px, -16px); }
.me .tr { right: 18px; top: 18px; border-left: 0; border-bottom: 0; border-radius: 0 8px 0 0; transform: translate(16px, -16px); }
.me .bl { left: 18px; bottom: 18px; border-right: 0; border-top: 0; border-radius: 0 0 0 8px; transform: translate(-16px, 16px); }
.me .br { right: 18px; bottom: 18px; border-left: 0; border-top: 0; border-radius: 0 0 8px 0; transform: translate(16px, 16px); }
.me.revealed .c {
  opacity: 1;
  transform: none;
}
/* Focus box hunts, then locks on the face */
.af {
  position: absolute;
  left: 31%;
  top: 12%;
  width: 22%;
  height: 17%;
  border: 2px solid var(--focus);
  border-radius: 6px;
  box-shadow: 0 0 14px rgba(92, 255, 176, 0.5);
  opacity: 0;
}
.me.revealed .af {
  animation: af-lock 1.3s var(--ease-out) 1.3s forwards;
}
@keyframes af-lock {
  0% { opacity: 0; transform: scale(1.6); }
  35% { opacity: 1; transform: scale(0.9); }
  55% { transform: scale(1.06); }
  75%, 100% { opacity: 1; transform: scale(1); }
}
.af-label {
  position: absolute;
  left: -2px;
  top: calc(100% + 6px);
  white-space: nowrap;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(0, 0, 38, 0.78);
  color: var(--focus);
  font-size: 12px;
}

/* Sections */
.sec {
  padding-top: clamp(120px, 13vw, 190px);
}
.head {
  margin-bottom: 44px;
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

/* Story */
.story {
  display: grid;
  gap: 32px 64px;
  align-items: end;
}
@media (min-width: 1024px) {
  .story { grid-template-columns: 1.2fr 1fr; }
}
.story-lead {
  font-size: clamp(32px, 4.4vw, 64px);
  margin: 0;
}
.nowrap {
  white-space: nowrap;
}
.story-body {
  max-width: 520px;
  font-size: 18px;
  line-height: 1.65;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.8s 0.3s, transform 0.8s var(--ease-out) 0.3s;
}
.story.revealed .story-body {
  opacity: 1;
  transform: none;
}
.story-body p + p {
  margin-top: 18px;
}
.inline-link {
  color: var(--paper);
  background: linear-gradient(90deg, var(--lilac), var(--lilac2)) 0 100% / 100% 1px no-repeat;
  transition: background-size 0.3s, color 0.3s;
}
.inline-link:hover {
  color: var(--lilac);
}

/* Steps */
.steps {
  display: grid;
  gap: 18px;
  margin: 0;
  padding: 0;
  list-style: none;
}
@media (min-width: 640px) {
  .steps { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1024px) {
  .steps { grid-template-columns: repeat(4, 1fr); gap: 32px; }
}
.step {
  --d: 0ms;
  position: relative;
  padding-top: 26px;
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.7s var(--d), transform 0.8s var(--ease-out) var(--d);
}
/* Hairline that draws across above each step */
.step::before {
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
.step.revealed {
  opacity: 1;
  transform: none;
}
.step.revealed::before {
  transform: scaleX(1);
}
.step-n {
  display: block;
  font-size: 44px;
  color: transparent;
  -webkit-text-stroke: 1px var(--lilac2);
  margin-bottom: 18px;
  transition: color 0.4s;
}
.step:hover .step-n {
  color: var(--lilac2);
}
.step h3 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 8px;
}

/* Gear */
.gear {
  display: grid;
  gap: 32px 56px;
  align-items: center;
}
@media (min-width: 1024px) {
  .gear { grid-template-columns: 1.3fr 1fr; }
}
.gear-img {
  --p: 0;
  position: relative;
  margin: 0;
  aspect-ratio: 3 / 2;
  border-radius: 28px;
  overflow: hidden;
  background: #000;
}
.gear-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 45%;
  transform: translateY(calc(var(--p) * 3%)) scale(1.08);
  transition: filter 0.6s;
  filter: brightness(0.9);
}
.gear-img:hover img {
  filter: brightness(1.15);
}
.gear-list {
  margin: 0;
}
.gear-row {
  --d: 0ms;
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  padding: 22px 0;
  border-bottom: 1px solid rgba(72, 56, 109, 0.55);
  opacity: 0;
  transform: translateX(24px);
  transition: opacity 0.6s var(--d), transform 0.7s var(--ease-out) var(--d), padding-left 0.3s var(--ease-out);
}
.gear-row:first-child {
  border-top: 1px solid rgba(72, 56, 109, 0.55);
}
.gear-row.revealed {
  opacity: 1;
  transform: none;
}
.gear-row::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -1px;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, var(--lilac), var(--lilac2));
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.5s var(--ease-out);
}
.gear-row:hover {
  padding-left: 8px;
}
.gear-row:hover::after {
  transform: scaleX(1);
}
.gear-row dd {
  margin: 0;
  font-size: clamp(18px, 1.6vw, 22px);
  font-weight: 600;
  text-align: right;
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
  .lead, .cta-row, .story-body, .step, .gear-row, .me .c { opacity: 1; transform: none; }
  .me img { clip-path: none; transform: none; }
  .step::before { transform: none; }
  .me .af { opacity: 1; animation: none; }
  .gear-img img { transform: none; }
}
</style>
