<template>
  <header class="nav nova" :class="{ solid: scrolled || route.path !== '/' }">
    <div class="nav-inner">
      <router-link to="/" class="text-[17px]" aria-label="Ucio Media, strona główna">
        <Logo />
      </router-link>

      <nav class="pill glass edge hidden lg:flex" aria-label="Główna nawigacja">
        <router-link
          v-for="link in navLinks"
          :key="link.path"
          :to="link.path"
          class="pill-link"
          :class="{ on: isActive(link.path) }"
        >
          {{ link.name }}
        </router-link>
      </nav>

      <div class="hidden lg:flex items-center gap-5 text-sm text-mute">
        <button
          v-if="cartCount"
          type="button"
          class="cart-btn glass edge"
          :aria-label="`Koszyk, ${cartCount} ${cartCount === 1 ? 'produkt' : cartCount < 5 ? 'produkty' : 'produktów'}`"
          @click="cartOpen = true"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          <span class="cart-count">{{ cartCount }}</span>
        </button>
        <template v-if="user">
          <router-link to="/dashboard" class="hover:text-paper transition-colors">Panel</router-link>
          <button @click="handleLogout" class="hover:text-paper transition-colors">Wyloguj</button>
        </template>
        <router-link v-else to="/login" class="hover:text-paper transition-colors">Zaloguj</router-link>
        <router-link to="/booking" class="btn btn-v">Zarezerwuj sesję</router-link>
      </div>

      <div class="lg:hidden flex items-center gap-2">
        <button
          v-if="cartCount"
          type="button"
          class="cart-btn glass edge"
          :aria-label="`Koszyk, ${cartCount} ${cartCount === 1 ? 'produkt' : cartCount < 5 ? 'produkty' : 'produktów'}`"
          @click="cartOpen = true"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          <span class="cart-count">{{ cartCount }}</span>
        </button>
      <button
        @click="mobileMenuOpen = !mobileMenuOpen"
        class="glass edge rounded-full w-11 h-11 grid place-items-center"
        :aria-expanded="mobileMenuOpen"
        aria-controls="mobile-menu"
        :aria-label="mobileMenuOpen ? 'Zamknij menu' : 'Otwórz menu'"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="!mobileMenuOpen" stroke-linecap="round" stroke-width="2" d="M4 7h16M4 12h16M4 17h10" />
          <path v-else stroke-linecap="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      </div>
    </div>

    <transition name="drop">
      <div v-show="mobileMenuOpen" id="mobile-menu" class="lg:hidden px-4 pb-4">
        <div class="glass edge rounded-3xl p-3 space-y-1">
          <router-link
            v-for="link in navLinks"
            :key="link.path"
            :to="link.path"
            class="block px-4 py-3 rounded-2xl text-lg"
            :class="isActive(link.path) ? 'bg-iris/25 text-paper' : 'text-mute'"
          >
            {{ link.name }}
          </router-link>
          <div class="border-t border-line/60 mt-2 pt-3 flex flex-col gap-2">
            <template v-if="user">
              <router-link to="/dashboard" class="px-4 py-3 text-mute">Panel</router-link>
              <button @click="handleLogout" class="px-4 py-3 text-left text-mute">Wyloguj</button>
            </template>
            <router-link v-else to="/login" class="px-4 py-3 text-mute">Zaloguj</router-link>
            <router-link to="/booking" class="btn btn-v w-full">Zarezerwuj sesję</router-link>
          </div>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuth } from '../composables/useAuth'
import Logo from './Logo.vue'
import { useCart } from '../composables/useCart'

const { user, logout } = useAuth()
const router = useRouter()
const route = useRoute()
const toast = useToast()
const mobileMenuOpen = ref(false)
const scrolled = ref(false)
const { count: cartCount, open: cartOpen } = useCart()

const navLinks = [
  { name: 'Portfolio', path: '/portfolio' },
  { name: 'O mnie', path: '/about' },
  { name: 'Cennik', path: '/services' },
  { name: 'Sklep', path: '/shop' },
  { name: 'Kontakt', path: '/contact' },
]

const isActive = (path) => route.path.startsWith(path)

const handleLogout = async () => {
  mobileMenuOpen.value = false
  try {
    await logout()
    router.push('/')
  } catch {
    toast.error('Nie udało się wylogować. Odśwież stronę i spróbuj ponownie.')
  }
}

const onScroll = () => {
  scrolled.value = window.scrollY > 24
}

watch(() => route.path, () => {
  mobileMenuOpen.value = false
})

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<style scoped>
.nav {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 50;
  transition: background-color 0.3s, backdrop-filter 0.3s;
}
.nav.solid {
  background: rgba(0, 0, 38, 0.72);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 1px 0 rgba(72, 56, 109, 0.6);
}
.cart-btn {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--paper);
  transition: background-color 0.3s, transform 0.3s var(--ease-out);
  animation: cart-in 0.5s var(--ease-out);
}
.cart-btn:hover {
  background: rgba(126, 42, 214, 0.45);
  transform: scale(1.06);
}
.cart-count {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 12px rgba(126, 42, 214, 0.9);
}
@keyframes cart-in {
  from { transform: scale(0.4); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .cart-btn { animation: none; }
}
.nav-inner {
  max-width: 1440px;
  margin: 0 auto;
  height: 80px; /* matches the old navbar so other pages keep their spacing */
  padding: 0 clamp(16px, 4.4vw, 64px);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pill {
  gap: 4px;
  padding: 6px;
  border-radius: 999px;
  background: rgba(3, 3, 44, 0.7);
}
.pill-link {
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 14px;
  color: var(--mute);
  transition: color 0.2s, background-color 0.2s;
}
.pill-link:hover {
  color: var(--paper);
  background: rgba(126, 42, 214, 0.16);
}
.nav :deep(.logo .mark) {
  transition: transform 0.6s var(--ease-out), box-shadow 0.4s;
}
.nav a:hover :deep(.logo .mark) {
  transform: rotate(90deg);
  box-shadow: 0 0 28px rgba(251, 176, 255, 0.95);
}
.pill-link.on {
  color: var(--paper);
  background: rgba(126, 42, 214, 0.28);
  box-shadow: inset 0 0 0 1px rgba(192, 126, 255, 0.4);
}
.drop-enter-active,
.drop-leave-active {
  transition: opacity 0.2s, transform 0.25s var(--ease-out);
}
.drop-enter-from,
.drop-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
