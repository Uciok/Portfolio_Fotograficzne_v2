<template>
  <div class="pcard-wrap" v-reveal :style="{ '--d': delay + 'ms' }">
    <component
      :is="href ? 'a' : to ? 'router-link' : button ? 'button' : 'figure'"
      v-bind="linkAttrs"
      class="pcard edge"
      v-tilt="tiltMax"
    >
      <div class="media">
        <img
          :src="photo.src"
          :alt="`${photo.title}, ${photo.label}`"
          :style="{ objectPosition: position }"
          loading="lazy"
          decoding="async"
          width="1200"
          height="800"
        />
      </div>
      <div class="topshade" aria-hidden="true"></div>
      <div class="glowtl" aria-hidden="true"></div>
      <div class="spot" aria-hidden="true"></div>
      <div class="sweep" aria-hidden="true"></div>
      <div v-if="photo.shutter" class="ex hud" aria-label="Parametry zdjęcia">
        <span>{{ photo.shutter }}</span><span>{{ photo.aperture }}</span><span>ISO {{ photo.iso }}</span>
      </div>
      <div v-else-if="photo.isInstagram" class="ex hud">
        <span class="ig">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>
          Instagram
        </span>
        <span v-if="badge">{{ badge }}</span>
        <span v-else-if="photo.isVideo">Rolka</span>
      </div>
      <div v-if="caption" class="chip glass">
        <div>
          <b>{{ photo.title }}</b>
          <span>{{ photo.label }}</span>
        </div>
        <em v-if="to || href" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M4 10L10 4M5 4h5v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </em>
        <em v-else-if="button" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 5V2h3M12 5V2H9M2 9v3h3M12 9v3H9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </em>
      </div>
    </component>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  photo: { type: Object, required: true },
  position: { type: String, default: 'center' },
  caption: { type: Boolean, default: true },
  to: { type: String, default: null },
  href: { type: String, default: null },
  delay: { type: Number, default: 0 },
  tiltMax: { type: Number, default: 5 },
  // Render as a button (e.g. to open a viewer); listen with @click on the card
  button: { type: Boolean, default: false },
  // Short text on the right of the top row, e.g. a rank
  badge: { type: String, default: null },
})

// Only bind what the chosen element needs; a stray href would override router-link's.
const linkAttrs = computed(() => {
  if (props.href) {
    return {
      href: props.href,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `${props.photo.title}, otwórz post na Instagramie`,
    }
  }
  if (props.to) return { to: props.to }
  if (props.button) return { type: 'button', 'aria-label': `Powiększ: ${props.photo.title}` }
  return {}
})
</script>

<style scoped>
.pcard-wrap {
  height: 100%;
  min-height: 280px;
  perspective: 1100px;
}
.pcard {
  --rx: 0deg;
  --ry: 0deg;
  --mx: 50%;
  --my: 50%;
  position: relative;
  display: block;
  margin: 0;
  height: 100%;
  border-radius: 24px;
  overflow: hidden;
  background: #0a0830;
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  transform-style: preserve-3d;
  transition: transform 0.5s var(--ease-out), box-shadow 0.5s var(--ease-out);
  will-change: transform;
}
button.pcard {
  width: 100%;
  padding: 0;
  border: 0;
  text-align: left;
  color: inherit;
  font: inherit;
  cursor: zoom-in;
}
.pcard:hover {
  transition-duration: 0.15s, 0.5s;
  box-shadow: 0 30px 80px -30px rgba(126, 42, 214, 0.9);
}
.pcard::after {
  transition: opacity 0.4s;
}

/* Scroll-in: the frame wipes open from the bottom while the photo settles */
.media {
  position: absolute;
  inset: 0;
  clip-path: inset(100% 0 0 0 round 24px);
  transition: clip-path 1.1s var(--ease-out) var(--d);
}
.media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.25);
  transition: transform 1.6s var(--ease-out) var(--d);
}
.revealed .media {
  clip-path: inset(0 0 0 0 round 24px);
}
.revealed .media img {
  transform: scale(1);
}
.revealed .pcard:hover .media img {
  transform: scale(1.07);
  transition: transform 1.2s var(--ease-out);
}

.topshade {
  position: absolute;
  inset: 0 0 auto 0;
  height: 110px;
  background: linear-gradient(180deg, rgba(0, 0, 38, 0.8), rgba(0, 0, 38, 0.35) 45%, transparent);
  z-index: 2;
}
.glowtl {
  position: absolute;
  inset: 0;
  background: radial-gradient(400px 220px at 0% 0%, rgba(192, 126, 255, 0.35), transparent 60%);
  mix-blend-mode: screen;
  z-index: 2;
}
/* Light that follows the pointer */
.spot {
  position: absolute;
  inset: 0;
  background: radial-gradient(320px circle at var(--mx) var(--my), rgba(251, 176, 255, 0.28), transparent 60%);
  mix-blend-mode: screen;
  opacity: 0;
  transition: opacity 0.4s;
  z-index: 2;
}
.pcard:hover .spot {
  opacity: 1;
}
/* Scan line that passes over the photo on hover */
.sweep {
  position: absolute;
  left: 0;
  right: 0;
  top: -10%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--lilac), transparent);
  box-shadow: 0 0 18px 3px rgba(251, 176, 255, 0.55);
  opacity: 0;
  z-index: 3;
}
.pcard:hover .sweep {
  animation: sweep 1.1s var(--ease-out);
}
@keyframes sweep {
  0% { top: -2%; opacity: 0; }
  15% { opacity: 1; }
  100% { top: 102%; opacity: 0; }
}

.ex {
  position: absolute;
  top: 14px;
  left: 16px;
  right: 16px;
  display: flex;
  justify-content: space-between;
  z-index: 3;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.6);
  opacity: 0;
  transform: translateY(-8px);
  transition: opacity 0.5s calc(var(--d) + 0.5s), transform 0.5s var(--ease-out) calc(var(--d) + 0.5s);
}
.revealed .ex {
  opacity: 1;
  transform: none;
}
.chip {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 16px;
  padding: 12px 16px;
  font-size: 14px;
  z-index: 3;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.5s calc(var(--d) + 0.6s), transform 0.6s var(--ease-out) calc(var(--d) + 0.6s),
    background-color 0.3s;
}
.revealed .chip {
  opacity: 1;
  transform: none;
}
.revealed .pcard:hover .chip {
  transform: translateY(-4px);
  background: rgba(60, 30, 120, 0.6);
  transition-delay: 0s;
}
.chip b {
  display: block;
  font-weight: 600;
}
.ig {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.chip span {
  color: var(--mute);
}
.chip em {
  font-style: normal;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  display: grid;
  place-items: center;
  box-shadow: 0 0 16px rgba(126, 42, 214, 0.8);
  flex-shrink: 0;
  transition: transform 0.4s var(--ease-out), box-shadow 0.4s;
}
.pcard:hover .chip em {
  transform: rotate(45deg) scale(1.1);
  box-shadow: 0 0 26px rgba(192, 126, 255, 1);
}

@media (prefers-reduced-motion: reduce) {
  .media { clip-path: none; }
  .media img, .ex, .chip { transform: none; opacity: 1; }
}
</style>
