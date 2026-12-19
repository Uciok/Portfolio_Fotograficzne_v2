<template>
  <figure class="vf-frame edge" :class="{ open, tracking }" v-tilt="0" v-parallax @pointerenter="(e) => (tracking = e.pointerType === 'mouse')" @pointerleave="tracking = false">
    <div class="vf-img">
    <img
      :src="photo.src"
      :srcset="`${photo.src} 1200w, ${photo.srcLarge} 2400w`"
      sizes="(min-width: 1360px) 1312px, 100vw"
      :alt="`${photo.title}, ${photo.label}`"
      :style="{ objectPosition: position }"
      width="2400"
      height="1600"
      fetchpriority="high"
      @load="onLoad"
    />
    </div>
    <div class="tint" aria-hidden="true"></div>
    <div class="scan" aria-hidden="true"></div>
    <div class="pass" aria-hidden="true"></div>

    <!-- Shutter: slats that open once the photo has loaded -->
    <div class="shutter" aria-hidden="true">
      <span v-for="n in 8" :key="n" :style="{ '--i': n }"></span>
    </div>

    <!-- Viewfinder overlay -->
    <div class="hud-layer" aria-hidden="true">
      <span class="c tl"></span><span class="c tr"></span><span class="c bl"></span><span class="c br"></span>
      <div v-if="focus" class="af" :style="focusStyle"><span class="hud af-label">{{ tracking ? 'Śledzenie AF' : 'AF-C' }}</span></div>
    </div>

    <figcaption class="topbar hud">
      <span class="rec"><i></i>{{ photo.title }}, {{ photo.label.toLowerCase() }}</span>
      <span class="hidden sm:inline">{{ camera }}</span>
    </figcaption>

    <div class="readout-row" aria-label="Parametry zdjęcia">
      <dl class="readout">
        <div><dt>Migawka</dt><dd>{{ photo.shutter }}</dd></div>
        <div><dt>Przysłona</dt><dd>{{ photo.aperture }}</dd></div>
        <div><dt>ISO</dt><dd>{{ photo.iso }}</dd></div>
        <div class="hidden sm:block"><dt>Ogniskowa</dt><dd>28 mm</dd></div>
      </dl>
      <div class="meter hidden sm:flex" aria-hidden="true">
        <i v-for="(h, k) in meter" :key="k" :style="{ height: h + 'px' }"></i>
      </div>
    </div>
  </figure>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { camera } from '../data/work'

const props = defineProps({
  photo: { type: Object, required: true },
  position: { type: String, default: 'center 62%' },
  // Focus box in % of the frame: { x, y, w, h }
  focus: { type: Object, default: null },
})

const open = ref(false)
const tracking = ref(false)
const meter = [6, 10, 16, 22, 14, 18, 8, 12, 20, 9]

const focusStyle = computed(() => props.focus && {
  left: props.focus.x + '%',
  top: props.focus.y + '%',
  width: props.focus.w + '%',
  height: props.focus.h + '%',
})

const onLoad = () => requestAnimationFrame(() => (open.value = true))
// Cached images can fire load before mount; open anyway after a beat.
onMounted(() => setTimeout(() => (open.value = true), 900))
</script>

<style scoped>
.vf-frame {
  position: relative;
  margin: 0;
  height: clamp(420px, 46vw, 660px);
  border-radius: 30px;
  overflow: hidden;
  background: #05042a;
}
.vf-frame {
  --p: 0;
  --mx: 50%;
  --my: 50%;
}
/* Scroll parallax lives on the wrapper, the load zoom on the img */
.vf-img {
  position: absolute;
  inset: -6% 0;
  transform: translateY(calc(var(--p) * 5%));
}
img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(1.05) contrast(1.05);
  transform: scale(1.12);
  transition: transform 1.8s var(--ease-out);
}
.open img {
  transform: scale(1);
}
/* A slow scan line, once on open and then every few seconds */
.pass {
  position: absolute;
  left: 0;
  right: 0;
  height: 2px;
  top: -2%;
  z-index: 3;
  background: linear-gradient(90deg, transparent, rgba(251, 176, 255, 0.9), transparent);
  box-shadow: 0 0 22px 4px rgba(251, 176, 255, 0.45);
  opacity: 0;
  animation: pass 7s var(--ease-out) 1.2s infinite;
}
@keyframes pass {
  0% { top: -2%; opacity: 0; }
  4% { opacity: 1; }
  26% { top: 102%; opacity: 0.8; }
  27%, 100% { top: 102%; opacity: 0; }
}
.tint {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 38, 0.4), transparent 28%, transparent 58%, rgba(0, 0, 38, 0.65));
}
.scan {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 3px);
}

/* Shutter slats */
.shutter {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: repeat(8, 1fr);
  z-index: 4;
  pointer-events: none;
}
.shutter span {
  background: var(--night);
  transform-origin: top;
  /* Pure CSS so the frame always opens, even if JS is slow */
  animation: slat-open 0.7s var(--ease-out) both;
  animation-delay: calc(0.2s + var(--i) * 55ms);
}
@keyframes slat-open {
  to {
    transform: scaleY(0);
  }
}

/* HUD */
.hud-layer {
  position: absolute;
  inset: clamp(14px, 2vw, 26px);
  z-index: 3;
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
.af {
  position: absolute;
  border: 1.5px solid var(--focus);
  border-radius: 6px;
  box-shadow: 0 0 16px rgba(92, 255, 176, 0.5);
  opacity: 0;
  transform: scale(1.25);
  transition: opacity 0.3s 1s, transform 0.5s 1s var(--ease-out), left 0.45s var(--ease-out),
    top 0.45s var(--ease-out), border-color 0.3s;
}
.open .af {
  opacity: 1;
  transform: none;
  animation: af-lock 0.5s 1.1s steps(2, jump-none) 2;
}
/* Focus tracking: the AF box follows the pointer over the photo */
.tracking .af {
  left: calc(var(--mx) - 6.5%) !important;
  top: calc(var(--my) - 7.5%) !important;
  transition-delay: 0s;
}
@keyframes af-lock {
  50% { border-color: rgba(255, 255, 255, 0.9); box-shadow: none; }
}
.af-label {
  position: absolute;
  top: -22px;
  left: 0;
  font-size: 12px;
  color: var(--focus);
}
.vf-frame .topbar {
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 1px 8px rgba(0, 0, 38, 0.8);
}
.topbar {
  position: absolute;
  left: clamp(30px, 4vw, 56px);
  right: clamp(30px, 4vw, 56px);
  top: clamp(20px, 2.4vw, 32px);
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: #fff;
  z-index: 3;
}
.rec {
  display: flex;
  align-items: center;
  gap: 8px;
}
.rec i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff4d6d;
  box-shadow: 0 0 10px #ff4d6d;
}
.readout-row {
  position: absolute;
  left: clamp(30px, 4vw, 56px);
  right: clamp(30px, 4vw, 56px);
  bottom: clamp(24px, 2.6vw, 36px);
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  z-index: 3;
}
.readout {
  display: flex;
  gap: clamp(16px, 2vw, 28px);
  margin: 0;
  font-variation-settings: "wdth" 62;
  letter-spacing: 0.06em;
  color: #fff;
}
.readout dt {
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.6);
}
.readout dd {
  margin: 0;
  font-size: 18px;
}
.meter {
  align-items: flex-end;
  gap: 3px;
  height: 22px;
}
.meter i {
  width: 3px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 2px;
}
</style>
