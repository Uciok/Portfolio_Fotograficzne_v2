<template>
  <article class="pkg edge" :class="{ hot: pkg.hot }" v-tilt="4" v-reveal :style="{ '--d': delay + 'ms' }">
    <div class="pkg-spot" aria-hidden="true"></div>
    <div class="orb" aria-hidden="true"></div>
    <span class="tag">{{ pkg.tag }}</span>
    <h3 class="pkg-name">{{ pkg.name }}</h3>
    <p class="price">{{ pkg.price }} <small>zł</small></p>
    <p v-if="showSummary && pkg.summary" class="summary">{{ pkg.summary }}</p>
    <ul>
      <li v-for="f in list" :key="f.text" :class="{ off: f.ok === false }">
        <span v-if="f.ok === false" class="sr-only">Nie zawiera: </span>{{ f.text }}
      </li>
    </ul>
    <router-link :to="{ path: '/booking', query: { pakiet: pkg.id } }" class="btn w-full" :class="pkg.hot ? 'btn-v' : 'btn-g edge'">
      Wybierz {{ pkg.name }}
    </router-link>
  </article>
</template>

<script setup>
// One pricing card. `items` picks which list to show: 'highlights' (short,
// used on Home) or 'features' (full, with items that aren't included).
import { computed } from 'vue'

const props = defineProps({
  pkg: { type: Object, required: true },
  items: { type: String, default: 'features' },
  showSummary: { type: Boolean, default: false },
  delay: { type: Number, default: 0 },
})

const list = computed(() =>
  (props.pkg[props.items] || []).map((f) => (typeof f === 'string' ? { text: f } : f))
)
</script>

<style scoped>
.pkg {
  --rx: 0deg;
  --ry: 0deg;
  --mx: 50%;
  --my: 0%;
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 24px;
  padding: 34px;
  overflow: hidden;
  background: linear-gradient(160deg, rgba(33, 25, 69, 0.9), rgba(10, 8, 48, 0.6));
  /* Rise in, then tilt under the pointer */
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
/* Spotlight that follows the pointer */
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
  width: 64px;
  height: 64px;
  border-radius: 50%;
  margin: 10px 0 30px 10px;
  position: relative;
  background: #05042a;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.15), 0 0 0 10px rgba(126, 42, 214, 0.15),
    0 0 0 22px rgba(126, 42, 214, 0.07), 0 0 40px 10px rgba(192, 126, 255, 0.35);
  transition: transform 0.6s var(--ease-out), box-shadow 0.6s;
}
.pkg:hover .orb {
  transform: scale(1.08);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.25), 0 0 0 12px rgba(126, 42, 214, 0.25),
    0 0 0 26px rgba(126, 42, 214, 0.1), 0 0 60px 16px rgba(192, 126, 255, 0.55);
}
.orb::after {
  content: "";
  position: absolute;
  inset: 20px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fff, var(--lilac2) 45%, var(--violet));
  animation: orb 5s ease-in-out infinite;
}
@keyframes orb {
  50% { transform: scale(0.82); filter: hue-rotate(25deg); }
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
.summary {
  color: var(--mute);
}
.pkg ul {
  list-style: none;
  margin: 22px 0 30px;
  padding: 0;
  color: var(--mute);
  flex: 1;
}
.pkg li {
  padding: 10px 0;
  border-top: 1px solid rgba(72, 56, 109, 0.6);
  display: flex;
  gap: 10px;
  align-items: center;
  transition: color 0.3s, padding-left 0.3s var(--ease-out);
}
.pkg li::before {
  content: "";
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--lilac2);
  box-shadow: 0 0 8px var(--lilac2);
}
.pkg li:hover {
  color: var(--paper);
  padding-left: 6px;
}
/* Not included: hollow dot, struck through */
.pkg li.off {
  color: rgba(169, 166, 201, 0.45);
  text-decoration: line-through;
  text-decoration-color: rgba(169, 166, 201, 0.4);
}
.pkg li.off::before {
  background: transparent;
  box-shadow: inset 0 0 0 1px rgba(169, 166, 201, 0.5);
}
.pkg li.off:hover {
  color: rgba(169, 166, 201, 0.6);
}

@media (prefers-reduced-motion: reduce) {
  .pkg { opacity: 1; transform: none; }
}
</style>
