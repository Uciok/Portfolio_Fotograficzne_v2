<template>
  <div class="acc nova ps">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <section class="acc-wrap inner">
      <svg class="tick" width="96" height="96" viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r="34" />
        <path d="M22 37l10 10 19-21" />
      </svg>

      <h1 class="display title" v-reveal>
        <span class="reveal-line"><span>Płatność</span></span>
        <span class="reveal-line"><span class="grad">zakończona!</span></span>
      </h1>
      <p class="lead text-mute" v-reveal>Dziękujemy za zakup! Twoje produkty są już dostępne do pobrania.</p>

      <div class="acc-panel glass edge next" v-reveal>
        <h2 class="next-title">Co dalej?</h2>
        <ul class="steps" role="list">
          <li>
            <span class="dot" aria-hidden="true"></span>
            <span>Otrzymałeś email z potwierdzeniem zakupu</span>
          </li>
          <li>
            <span class="dot" aria-hidden="true"></span>
            <span>Produkty są dostępne na stronie "Moje Zakupy"</span>
          </li>
        </ul>
      </div>

      <div class="acts" v-reveal>
        <router-link to="/my-purchases" class="btn btn-v">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 4v12" /><path d="M6 10l6 6 6-6" /><path d="M4 20h16" />
          </svg>
          Moje Zakupy
        </router-link>
        <router-link to="/shop" class="btn btn-g edge">Kontynuuj zakupy</router-link>
      </div>

      <router-link to="/" class="home">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M19 12H5" /><path d="M11 18l-6-6 6-6" />
        </svg>
        Powrót do strony głównej
      </router-link>
    </section>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useCart } from '../composables/useCart'

const { clear } = useCart()

// Wyczyść koszyk po udanej płatności (także licznik w nawigacji)
onMounted(clear)
</script>

<style scoped>
.inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  text-align: center;
  padding-top: 150px;
}
.tick {
  margin-bottom: 28px;
  filter: drop-shadow(0 0 18px rgba(92, 255, 176, 0.45));
}
.tick circle {
  fill: none;
  stroke: var(--focus);
  stroke-width: 2;
  stroke-dasharray: 214;
  stroke-dashoffset: 214;
  animation: draw 0.9s var(--ease-out) forwards;
}
.tick path {
  fill: none;
  stroke: var(--focus);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 50;
  stroke-dashoffset: 50;
  animation: draw 0.5s var(--ease-out) 0.7s forwards;
}
@keyframes draw {
  to { stroke-dashoffset: 0; }
}

.title {
  font-size: clamp(32px, 8vw, 104px);
  line-height: 0.95;
}
.lead {
  margin-top: 22px;
  font-size: 18px;
  max-width: 52ch;
}

/* Fade-up for the blocks below the title */
.lead,
.next,
.acts {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity 0.7s 0.3s, transform 0.8s var(--ease-out) 0.3s;
}
.next { transition-delay: 0.45s; }
.acts { transition-delay: 0.6s; }
.lead.revealed,
.next.revealed,
.acts.revealed {
  opacity: 1;
  transform: none;
}

.next {
  width: 100%;
  max-width: 760px;
  margin-top: 44px;
  text-align: left;
}
.next-title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 16px;
}
.steps {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--mute);
}
.steps li {
  display: flex;
  align-items: center;
  gap: 12px;
}
.dot {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--focus);
  box-shadow: 0 0 10px var(--focus);
}

.acts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 28px;
}
.acts .btn {
  gap: 10px;
}
@media (max-width: 520px) {
  .acts { width: 100%; }
  .acts .btn { flex: 1 1 100%; }
}

.home {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 32px;
  font-size: 14px;
  color: var(--mute);
  transition: color 0.25s, gap 0.3s var(--ease-out);
}
.home:hover {
  color: var(--paper);
  gap: 12px;
}

@media (prefers-reduced-motion: reduce) {
  .tick circle,
  .tick path {
    animation: none;
    stroke-dashoffset: 0;
  }
  .lead, .next, .acts {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
