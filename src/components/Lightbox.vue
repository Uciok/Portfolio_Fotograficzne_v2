<template>
  <Teleport to="body">
    <Transition name="lb">
      <div
        v-if="photo"
        ref="root"
        class="lb nova"
        role="dialog"
        aria-modal="true"
        :aria-label="`${photo.title}, zdjęcie ${index + 1} z ${items.length}`"
        @keydown="onKey"
        @click.self="close"
      >
        <header class="bar hud">
          <span>{{ pad(index + 1) }} / {{ pad(items.length) }}</span>
          <button ref="closeBtn" type="button" class="icon glass edge" aria-label="Zamknij" @click="close">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </button>
        </header>

        <div class="stage" @click.self="close" @pointerdown="onDown" @pointerup="onUp">
          <Transition :name="dir > 0 ? 'nx' : 'pv'" mode="out-in">
            <figure :key="photo.id" class="shot">
              <div class="frame">
                <!-- Blurred grid image as a placeholder while the large version loads -->
                <img v-if="photo.srcLarge" class="low" :src="photo.src" alt="" aria-hidden="true" />
                <img
                  class="high"
                  :class="{ ready: !photo.srcLarge || loadedId === photo.id }"
                  :src="photo.srcLarge || photo.src"
                  :alt="`${photo.title}, ${photo.label}`"
                  @load="loadedId = photo.id"
                />
                <span class="c tl" aria-hidden="true"></span><span class="c tr" aria-hidden="true"></span>
                <span class="c bl" aria-hidden="true"></span><span class="c br" aria-hidden="true"></span>
              </div>
            </figure>
          </Transition>

          <button v-if="items.length > 1" type="button" class="nav prev icon glass" aria-label="Poprzednie zdjęcie" @click="go(-1)">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M11 4L6 9l5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button v-if="items.length > 1" type="button" class="nav next icon glass" aria-label="Następne zdjęcie" @click="go(1)">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M7 4l5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>

        <footer class="meta">
          <div>
            <p class="title">{{ photo.title }}</p>
            <p class="text-mute">{{ photo.label }}</p>
          </div>
          <a v-if="photo.href" :href="photo.href" target="_blank" rel="noopener noreferrer" class="btn btn-g edge ig-link">
            Zobacz na Instagramie
          </a>
          <dl v-else-if="photo.shutter" class="exif hud">
            <div><dt>Czas</dt><dd>{{ photo.shutter }}</dd></div>
            <div><dt>Przysłona</dt><dd>{{ photo.aperture }}</dd></div>
            <div><dt>ISO</dt><dd>{{ photo.iso }}</dd></div>
            <div v-if="camera" class="cam"><dt>Aparat</dt><dd>{{ camera }}</dd></div>
          </dl>
        </footer>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
// Fullscreen viewer for a list of photos. v-model:index opens it (a number)
// and closes it (null). Arrows/swipe move between photos, Esc closes, focus
// stays inside while open and returns to the opener afterwards.
import { computed, nextTick, ref, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  items: { type: Array, required: true },
  index: { type: Number, default: null },
  camera: { type: String, default: '' },
})
const emit = defineEmits(['update:index'])

const root = ref(null)
const closeBtn = ref(null)
const loadedId = ref(null)
const dir = ref(1)
let opener = null

const photo = computed(() => (props.index === null ? null : props.items[props.index] || null))
const pad = (n) => String(n).padStart(2, '0')

const go = (step) => {
  const n = props.items.length
  dir.value = step
  emit('update:index', (props.index + step + n) % n)
}
const close = () => emit('update:index', null)

// Preload the neighbours so moving between photos feels instant.
const preload = (i) => {
  const p = props.items[(i + props.items.length) % props.items.length]
  if (p) new Image().src = p.srcLarge || p.src
}

watch(
  () => props.index,
  async (i, prev) => {
    if (i !== null && prev === null) {
      opener = document.activeElement
      document.documentElement.style.overflow = 'hidden'
      await nextTick()
      closeBtn.value?.focus()
    } else if (i === null && prev !== null) {
      document.documentElement.style.overflow = ''
      opener?.focus?.()
      opener = null
    }
    if (i !== null) {
      preload(i + 1)
      preload(i - 1)
    }
  }
)

const onKey = (e) => {
  if (e.key === 'Escape') close()
  else if (e.key === 'ArrowRight') go(1)
  else if (e.key === 'ArrowLeft') go(-1)
  else if (e.key === 'Tab') {
    // Keep focus inside the dialog
    const f = [...root.value.querySelectorAll('button, a[href]')]
    const first = f[0]
    const last = f[f.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

// Swipe on touch screens
let startX = null
let startY = null
const onDown = (e) => {
  if (e.pointerType === 'mouse') return
  startX = e.clientX
  startY = e.clientY
}
const onUp = (e) => {
  if (startX === null) return
  const dx = e.clientX - startX
  const dy = e.clientY - startY
  startX = startY = null
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
}

onBeforeUnmount(() => {
  document.documentElement.style.overflow = ''
})
</script>

<style scoped>
.lb {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: grid;
  grid-template-rows: auto 1fr auto;
  background: rgba(0, 0, 26, 0.94);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  color: var(--paper);
}
.bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px clamp(16px, 3vw, 32px);
  color: var(--mute);
}
.icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--paper);
  border: 1px solid rgba(255, 255, 255, 0.14);
  transition: background-color 0.3s, transform 0.3s var(--ease-out);
}
.icon:hover {
  background: rgba(126, 42, 214, 0.45);
  transform: scale(1.06);
}

.stage {
  position: relative;
  min-height: 0;
  display: grid;
  place-items: center;
  padding: 0 clamp(16px, 7vw, 110px);
  touch-action: pan-y;
}
.shot {
  margin: 0;
  max-width: 100%;
  max-height: 100%;
  display: grid;
  place-items: center;
}
.frame {
  position: relative;
  display: grid;
}
.frame img {
  grid-area: 1 / 1;
  display: block;
  max-width: 100%;
  max-height: calc(100dvh - 190px);
  object-fit: contain;
  border-radius: 14px;
}
.low {
  filter: blur(6px);
  transform: scale(1.002);
}
.high {
  opacity: 0;
  transition: opacity 0.5s;
}
.high.ready {
  opacity: 1;
}
/* Viewfinder corners hug the photo */
.c {
  position: absolute;
  width: 26px;
  height: 26px;
  border: 2px solid rgba(255, 255, 255, 0.85);
  pointer-events: none;
}
.tl { left: -12px; top: -12px; border-right: 0; border-bottom: 0; border-radius: 8px 0 0 0; }
.tr { right: -12px; top: -12px; border-left: 0; border-bottom: 0; border-radius: 0 8px 0 0; }
.bl { left: -12px; bottom: -12px; border-right: 0; border-top: 0; border-radius: 0 0 0 8px; }
.br { right: -12px; bottom: -12px; border-left: 0; border-top: 0; border-radius: 0 0 8px 0; }

.nav {
  position: absolute;
  top: 50%;
  translate: 0 -50%;
}
.prev { left: clamp(10px, 2vw, 32px); }
.next { right: clamp(10px, 2vw, 32px); }

.meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 14px 32px;
  padding: 18px clamp(16px, 3vw, 32px) 22px;
}
.title {
  font-weight: 600;
  font-size: 18px;
}
.exif {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 26px;
  margin: 0;
}
.exif dt {
  color: var(--mute);
}
.exif dd {
  margin: 2px 0 0;
  color: var(--paper);
  font-size: 15px;
}

/* Open/close */
.lb-enter-active,
.lb-leave-active {
  transition: opacity 0.35s;
}
.lb-enter-active .frame {
  transition: transform 0.5s var(--ease-out);
}
.lb-enter-from,
.lb-leave-to {
  opacity: 0;
}
.lb-enter-from .frame {
  transform: scale(0.94);
}
/* Moving between photos slides in the direction of travel */
.nx-enter-active, .nx-leave-active, .pv-enter-active, .pv-leave-active {
  transition: opacity 0.22s, transform 0.3s var(--ease-out);
}
.nx-enter-from, .pv-leave-to { opacity: 0; transform: translateX(40px); }
.nx-leave-to, .pv-enter-from { opacity: 0; transform: translateX(-40px); }

@media (max-width: 640px) {
  .nav { display: none; }
  .cam { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .lb-enter-active, .lb-leave-active, .nx-enter-active, .nx-leave-active, .pv-enter-active, .pv-leave-active {
    transition: none;
  }
}
</style>
