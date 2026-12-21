<template>
  <div class="acc nova nf">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <section class="acc-wrap inner">
      <p class="code display" aria-hidden="true">
        <span>4</span><span class="grad zero">0</span><span>4</span>
      </p>

      <h1 class="title" v-reveal>Ups! Ta strona nie istnieje</h1>
      <p class="lead text-mute" v-reveal>
        Strona, której szukasz, mogła zostać przeniesiona, usunięta
        lub adres został wpisany niepoprawnie.
      </p>

      <div class="acts" v-reveal>
        <router-link to="/" class="btn btn-v">Wróć na stronę główną</router-link>
        <router-link to="/portfolio" class="btn btn-g edge">Zobacz portfolio</router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
// Catch-all route for unknown addresses
</script>

<style scoped>
.nf {
  display: flex;
  align-items: center;
}
.inner {
  display: grid;
  justify-items: center;
  text-align: center;
  padding-top: 140px;
  max-width: 820px;
}

.code {
  display: flex;
  font-size: clamp(120px, 26vw, 300px);
  line-height: 0.85;
  letter-spacing: -0.02em;
}
.code span {
  display: inline-block;
  opacity: 0;
  transform: translateY(40%);
  animation: rise 0.9s var(--ease-out) forwards;
}
.code span:nth-child(2) { animation-delay: 0.08s; }
.code span:nth-child(3) { animation-delay: 0.16s; }
.zero {
  filter: drop-shadow(0 0 30px rgba(126, 42, 214, 0.55));
}
@keyframes rise {
  to { opacity: 1; transform: none; }
}

.title {
  margin-top: 28px;
  font-size: clamp(26px, 3.4vw, 42px);
  font-weight: 600;
}
.lead {
  margin-top: 16px;
  font-size: 18px;
  line-height: 1.6;
  max-width: 52ch;
}

.title,
.lead,
.acts {
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 0.7s 0.35s, transform 0.8s var(--ease-out) 0.35s;
}
.lead { transition-delay: 0.45s; }
.acts { transition-delay: 0.55s; }
.title.revealed,
.lead.revealed,
.acts.revealed {
  opacity: 1;
  transform: none;
}

.acts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 36px;
}
@media (max-width: 520px) {
  .acts { width: 100%; }
  .acts .btn { flex: 1 1 100%; }
}

@media (prefers-reduced-motion: reduce) {
  .code span { animation: none; opacity: 1; transform: none; }
  .title, .lead, .acts { opacity: 1; transform: none; transition: none; }
}
</style>
