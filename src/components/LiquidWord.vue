<template>
  <div
    ref="root"
    class="liquid"
    :style="{ '--lx': lx + 'px', '--ly': ly + 'px', '--lr': radius + 'px' }"
    @pointermove="onMove"
    @pointerleave="onLeave"
  >
    <!-- Two displacement filters: a calm one for the whole word, a strong one under the cursor -->
    <svg class="defs" aria-hidden="true" focusable="false">
      <filter :id="calmId" x="-5%" y="-20%" width="110%" height="140%">
        <feTurbulence ref="calmNoise" type="fractalNoise" baseFrequency="0.009 0.028" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" :scale="calmScale" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter :id="waveId" x="-5%" y="-30%" width="110%" height="160%">
        <feTurbulence ref="waveNoise" type="fractalNoise" baseFrequency="0.018 0.05" numOctaves="2" seed="9" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" :scale="waveScale" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>

    <component
      :is="tag"
      :id="headingId"
      class="word display calm"
      :class="{ multi: lines }"
      :style="{ filter: `url(#${calmId})` }"
    >
      <template v-if="lines">
        <span v-for="(l, i) in lines" :key="i" class="reveal-line" :class="l.align && `al-${l.align}`">
          <span :class="l.class">{{ l.text }}</span>
        </span>
      </template>
      <template v-else>{{ text }}</template>
    </component>
    <span class="word display wave" :class="{ multi: lines }" aria-hidden="true" :style="{ filter: `url(#${waveId})` }">
      <template v-if="lines">
        <span v-for="(l, i) in lines" :key="i" class="reveal-line" :class="l.align && `al-${l.align}`">
          <span :class="l.class">{{ l.text }}</span>
        </span>
      </template>
      <template v-else>{{ text }}</template>
    </span>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, useId } from 'vue'

const props = defineProps({
  // Single-line word, or `lines`: [{ text, class?, align?: 'left' | 'right' }] for a multi-line heading
  text: { type: String, default: '' },
  lines: { type: Array, default: null },
  tag: { type: String, default: 'h2' },
  headingId: { type: String, default: undefined },
})

const uid = useId()
const calmId = `liquid-calm-${uid}`
const waveId = `liquid-wave-${uid}`

const root = ref(null)
const calmNoise = ref(null)
const waveNoise = ref(null)

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const calmScale = ref(reduced ? 0 : 7)
const waveScale = ref(0)
const radius = ref(0)
const lx = ref(-999)
const ly = ref(-999)

// Pointer energy: rises with speed, decays every frame.
let energy = 0
let lastX = null
let lastY = null
let raf = 0
let visible = false
let t0 = performance.now()

const onMove = (e) => {
  if (reduced || e.pointerType !== 'mouse') return
  const r = root.value.getBoundingClientRect()
  lx.value = e.clientX - r.left
  ly.value = e.clientY - r.top
  if (lastX !== null) {
    const speed = Math.hypot(e.clientX - lastX, e.clientY - lastY)
    energy = Math.min(1, energy + speed / 160)
  }
  lastX = e.clientX
  lastY = e.clientY
}
const onLeave = () => {
  lastX = lastY = null
}

const tick = (now) => {
  raf = 0
  if (!visible) return
  const t = (now - t0) / 1000

  // Slow breathing of the calm layer
  calmNoise.value?.setAttribute(
    'baseFrequency',
    `${(0.009 + Math.sin(t * 0.6) * 0.0025).toFixed(4)} ${(0.028 + Math.cos(t * 0.45) * 0.006).toFixed(4)}`
  )
  // The cursor ripple flows faster and scales with pointer energy
  waveNoise.value?.setAttribute(
    'baseFrequency',
    `${(0.018 + Math.sin(t * 1.7) * 0.005).toFixed(4)} ${(0.05 + Math.cos(t * 1.3) * 0.012).toFixed(4)}`
  )
  energy *= 0.94
  waveScale.value = +(10 + energy * 55).toFixed(1)
  radius.value = Math.round(90 + energy * 190)

  raf = requestAnimationFrame(tick)
}

let io
onMounted(() => {
  if (reduced) return
  io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible && !raf) {
      t0 = performance.now() - 1000
      raf = requestAnimationFrame(tick)
    }
  })
  io.observe(root.value)
})
onBeforeUnmount(() => {
  io?.disconnect()
  cancelAnimationFrame(raf)
})
</script>

<style scoped>
.liquid {
  position: relative;
  width: 100%;
  display: grid;
  place-items: center;
  padding: var(--liquid-pad, 0.25em 0);
  cursor: crosshair;
}
.defs {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}
.word {
  grid-area: 1 / 1;
  margin: 0;
  white-space: nowrap;
  width: 100%;
  text-align: center;
  font-size: var(--liquid-size, clamp(32px, 9.4vw, 140px));
  line-height: 1;
  background: linear-gradient(100deg, #fff 0%, var(--lilac) 40%, var(--lilac2) 70%, #8f5cff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  will-change: filter;
}
/* Multi-line: colour comes from each line's own class (e.g. .grad), not one gradient */
.word.multi {
  background: none;
  color: var(--paper);
  text-align: left;
  line-height: 0.92;
}
.word.multi .reveal-line {
  padding-bottom: 0.06em;
}
.al-right {
  text-align: right;
}
.al-left {
  text-align: left;
}
/* The calm layer fades out under the cursor so the two copies never double up */
.calm {
  -webkit-mask: radial-gradient(circle var(--lr) at var(--lx) var(--ly), transparent 0%, rgba(0, 0, 0, 0.4) 55%, #000 100%);
  mask: radial-gradient(circle var(--lr) at var(--lx) var(--ly), transparent 0%, rgba(0, 0, 0, 0.4) 55%, #000 100%);
}
/* Strong ripple, visible only in a circle that follows the cursor */
.wave {
  pointer-events: none;
  -webkit-mask: radial-gradient(circle var(--lr) at var(--lx) var(--ly), #000 0%, rgba(0, 0, 0, 0.6) 45%, transparent 100%);
  mask: radial-gradient(circle var(--lr) at var(--lx) var(--ly), #000 0%, rgba(0, 0, 0, 0.6) 45%, transparent 100%);
}
@media (hover: none), (prefers-reduced-motion: reduce) {
  .wave {
    display: none;
  }
  .calm {
    -webkit-mask: none;
    mask: none;
  }
  .liquid {
    cursor: auto;
  }
}
</style>
