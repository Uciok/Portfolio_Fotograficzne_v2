<template>
  <Teleport to="body">
    <Transition name="cd">
      <div v-if="open" class="cd nova" @keydown="onKey">
        <div class="cd-scrim" aria-hidden="true" @click="close"></div>
        <aside ref="panel" class="cd-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <header class="cd-head">
            <h2 id="cart-title" class="cd-title">Koszyk <span class="text-mute">({{ count }})</span></h2>
            <button ref="closeBtn" type="button" class="icon" aria-label="Zamknij koszyk" @click="close">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            </button>
          </header>

          <div v-if="!count" class="cd-empty">
            <p class="text-mute">Koszyk jest pusty.</p>
            <router-link to="/shop" class="btn btn-g edge" @click="close">Zobacz presety</router-link>
          </div>

          <template v-else>
            <TransitionGroup tag="ul" name="row" class="cd-list">
              <li v-for="item in items" :key="item.id" class="cd-item">
                <img :src="item.image" alt="" />
                <div class="cd-info">
                  <p class="cd-name">{{ item.title }}</p>
                  <p class="cd-price">{{ item.price }} zł</p>
                </div>
                <button type="button" class="cd-remove" :aria-label="`Usuń ${item.title} z koszyka`" @click="remove(item.id)">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
                </button>
              </li>
            </TransitionGroup>

            <footer class="cd-foot">
              <div class="cd-total">
                <span class="text-mute">Razem</span>
                <strong>{{ total }} zł</strong>
              </div>
              <button type="button" class="btn btn-v w-full" @click="checkout">Przejdź do kasy</button>
              <button type="button" class="cd-clear" @click="onClear">
                {{ confirmClear ? 'Na pewno? Kliknij ponownie' : 'Wyczyść koszyk' }}
              </button>
            </footer>
          </template>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
// Side panel with the cart. Opened from anywhere through useCart().open.
import { nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '../composables/useCart'

const { items, open, remove, clear, count, total } = useCart()
const router = useRouter()

const panel = ref(null)
const closeBtn = ref(null)
const confirmClear = ref(false)
let opener = null

const close = () => {
  open.value = false
}

watch(open, async (isOpen) => {
  confirmClear.value = false
  if (isOpen) {
    opener = document.activeElement
    document.documentElement.style.overflow = 'hidden'
    await nextTick()
    closeBtn.value?.focus()
  } else {
    document.documentElement.style.overflow = ''
    opener?.focus?.()
    opener = null
  }
})

// Close when navigating away
router.afterEach(close)

const checkout = () => {
  close()
  router.push('/checkout')
}

// Clearing needs a second click instead of a browser confirm()
const onClear = () => {
  if (confirmClear.value) {
    clear()
    confirmClear.value = false
  } else {
    confirmClear.value = true
  }
}

const onKey = (e) => {
  if (e.key === 'Escape') close()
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
.cd {
  position: fixed;
  inset: 0;
  z-index: 10000;
  color: var(--paper);
}
.cd-scrim {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 20, 0.6);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
.cd-panel {
  position: absolute;
  top: 12px;
  right: 12px;
  bottom: 12px;
  width: min(420px, calc(100vw - 24px));
  display: flex;
  flex-direction: column;
  border-radius: 28px;
  border: 1px solid rgba(192, 126, 255, 0.28);
  background: rgba(16, 12, 52, 0.92);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: -30px 0 80px -30px rgba(126, 42, 214, 0.6);
}
.cd-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 22px 22px 18px 26px;
  border-bottom: 1px solid rgba(72, 56, 109, 0.6);
}
.cd-title {
  font-size: 20px;
  font-weight: 600;
}
.icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.14);
  transition: background-color 0.3s;
}
.icon:hover {
  background: rgba(126, 42, 214, 0.45);
}
.cd-empty {
  flex: 1;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 18px;
  padding: 24px;
}
.cd-list {
  flex: 1;
  overflow-y: auto;
  margin: 0;
  padding: 10px 14px;
  list-style: none;
}
.cd-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px;
  border-radius: 16px;
  transition: background-color 0.3s;
}
.cd-item:hover {
  background: rgba(255, 255, 255, 0.04);
}
.cd-item img {
  width: 72px;
  height: 54px;
  object-fit: cover;
  border-radius: 10px;
  flex-shrink: 0;
}
.cd-info {
  flex: 1;
  min-width: 0;
}
.cd-name {
  font-weight: 600;
}
.cd-price {
  color: var(--lilac);
  font-variant-numeric: tabular-nums;
}
.cd-remove {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--mute);
  transition: color 0.3s, background-color 0.3s;
}
.cd-remove:hover {
  color: #fff;
  background: rgba(255, 80, 120, 0.25);
}
.cd-foot {
  padding: 20px 26px 24px;
  border-top: 1px solid rgba(72, 56, 109, 0.6);
  display: grid;
  gap: 12px;
}
.cd-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 4px;
}
.cd-total strong {
  font-variation-settings: "wdth" 125;
  font-size: 30px;
  font-weight: 600;
}
.cd-clear {
  justify-self: center;
  font-size: 14px;
  color: var(--mute);
  padding: 6px;
  transition: color 0.3s;
}
.cd-clear:hover {
  color: var(--paper);
}

/* Slide in from the right */
.cd-enter-active,
.cd-leave-active {
  transition: opacity 0.35s;
}
.cd-enter-active .cd-panel,
.cd-leave-active .cd-panel {
  transition: transform 0.45s var(--ease-out);
}
.cd-enter-from,
.cd-leave-to {
  opacity: 0;
}
.cd-enter-from .cd-panel,
.cd-leave-to .cd-panel {
  transform: translateX(110%);
}
.row-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}
.row-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
@media (prefers-reduced-motion: reduce) {
  .cd-enter-active, .cd-leave-active, .cd-enter-active .cd-panel, .cd-leave-active .cd-panel, .row-leave-active {
    transition: none;
  }
}
</style>
