<template>
  <Teleport to="body">
    <Transition name="pd">
      <div v-if="product" class="pd nova" @keydown="onKey">
        <div class="pd-scrim" aria-hidden="true" @click="emit('close')"></div>
        <div ref="panel" class="pd-panel" role="dialog" aria-modal="true" :aria-labelledby="`pd-title-${product.id}`">
          <button ref="closeBtn" type="button" class="icon pd-close" aria-label="Zamknij" @click="emit('close')">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </button>

          <div class="pd-gallery">
            <div class="pd-main">
              <Transition name="fade" mode="out-in">
                <img :key="shown" :src="product.images[shown]" :alt="`${product.title}, przykład ${shown + 1}`" />
              </Transition>
            </div>
            <div class="pd-thumbs" role="group" aria-label="Przykłady">
              <button
                v-for="(src, i) in product.images"
                :key="src"
                type="button"
                class="pd-thumb"
                :aria-pressed="shown === i"
                :aria-label="`Pokaż przykład ${i + 1}`"
                @click="shown = i"
              >
                <img :src="src" alt="" loading="lazy" />
              </button>
            </div>
          </div>

          <div class="pd-info">
            <p class="hud pd-cat">{{ categoryName }}, {{ product.count }} presetów</p>
            <h2 :id="`pd-title-${product.id}`" class="pd-title">{{ product.title }}</h2>
            <p class="text-mute">{{ product.description }}</p>

            <h3 class="pd-sub">Co zawiera pakiet</h3>
            <ul class="pd-list">
              <li>{{ product.count }} profesjonalnych presetów</li>
              <li v-for="line in included" :key="line">{{ line }}</li>
            </ul>

            <div class="pd-buy">
              <p class="pd-price">{{ product.price }} <small>zł</small></p>
              <router-link v-if="owned" to="/my-purchases" class="btn btn-g edge" @click="emit('close')">Masz go, pobierz</router-link>
              <button v-else-if="inCart" type="button" class="btn btn-g edge" @click="openCart">W koszyku, zobacz</button>
              <button v-else type="button" class="btn btn-v" @click="emit('add', product)">Dodaj do koszyka</button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
// Product details with example photos. Shown while `product` is set.
import { computed, nextTick, ref, watch } from 'vue'
import { categories, included } from '../data/products'
import { useCart } from '../composables/useCart'

const props = defineProps({
  product: { type: Object, default: null },
  owned: { type: Boolean, default: false },
  inCart: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'add'])

const { open: cartOpen } = useCart()
const panel = ref(null)
const closeBtn = ref(null)
const shown = ref(0)
let opener = null

const categoryName = computed(() => categories[props.product?.category] || '')

watch(
  () => props.product,
  async (p, prev) => {
    shown.value = 0
    if (p && !prev) {
      opener = document.activeElement
      document.documentElement.style.overflow = 'hidden'
      await nextTick()
      closeBtn.value?.focus()
    } else if (!p && prev) {
      document.documentElement.style.overflow = ''
      opener?.focus?.()
      opener = null
    }
  }
)

const openCart = () => {
  emit('close')
  cartOpen.value = true
}

const onKey = (e) => {
  if (e.key === 'Escape') emit('close')
  else if (e.key === 'Tab') {
    const f = [...panel.value.querySelectorAll('button, a[href]')]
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
</script>

<style scoped>
.pd {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: grid;
  place-items: center;
  padding: 16px;
  color: var(--paper);
}
.pd-scrim {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 20, 0.7);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.pd-panel {
  position: relative;
  width: min(1040px, 100%);
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  display: grid;
  gap: 28px;
  padding: clamp(18px, 3vw, 32px);
  border-radius: 32px;
  border: 1px solid rgba(192, 126, 255, 0.28);
  background: linear-gradient(160deg, rgba(33, 25, 69, 0.96), rgba(10, 8, 48, 0.96));
  box-shadow: 0 40px 120px -40px rgba(126, 42, 214, 0.8);
}
@media (min-width: 860px) {
  .pd-panel { grid-template-columns: 1.15fr 1fr; gap: 40px; }
}
.icon {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(0, 0, 38, 0.6);
  transition: background-color 0.3s;
}
.icon:hover {
  background: rgba(126, 42, 214, 0.5);
}
.pd-close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
}
.pd-main {
  aspect-ratio: 4 / 3;
  border-radius: 20px;
  overflow: hidden;
  background: #0a0830;
}
.pd-main img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pd-thumbs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-top: 10px;
}
.pd-thumb {
  aspect-ratio: 4 / 3;
  border-radius: 12px;
  overflow: hidden;
  opacity: 0.55;
  outline-offset: 2px;
  transition: opacity 0.3s, box-shadow 0.3s;
}
.pd-thumb:hover {
  opacity: 0.85;
}
.pd-thumb[aria-pressed="true"] {
  opacity: 1;
  box-shadow: 0 0 0 2px var(--lilac2);
}
.pd-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pd-info {
  display: flex;
  flex-direction: column;
}
.pd-cat {
  color: var(--lilac2);
  margin-bottom: 10px;
}
.pd-title {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  text-transform: uppercase;
  font-size: clamp(26px, 3vw, 36px);
  line-height: 1;
  margin-bottom: 14px;
  padding-right: 48px;
}
.pd-sub {
  margin: 26px 0 6px;
  font-weight: 600;
}
.pd-list {
  list-style: none;
  margin: 0;
  padding: 0;
  color: var(--mute);
}
.pd-list li {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 9px 0;
  border-top: 1px solid rgba(72, 56, 109, 0.6);
}
.pd-list li::before {
  content: "";
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--lilac2);
  box-shadow: 0 0 8px var(--lilac2);
}
.pd-buy {
  margin-top: auto;
  padding-top: 24px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.pd-price {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  font-size: 44px;
  line-height: 1;
}
.pd-price small {
  font-size: 18px;
  color: var(--mute);
}

.pd-enter-active,
.pd-leave-active {
  transition: opacity 0.3s;
}
.pd-enter-active .pd-panel {
  transition: transform 0.5s var(--ease-out);
}
.pd-enter-from,
.pd-leave-to {
  opacity: 0;
}
.pd-enter-from .pd-panel {
  transform: translateY(30px) scale(0.97);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .pd-enter-active, .pd-leave-active, .pd-enter-active .pd-panel, .fade-enter-active, .fade-leave-active {
    transition: none;
  }
}
</style>
