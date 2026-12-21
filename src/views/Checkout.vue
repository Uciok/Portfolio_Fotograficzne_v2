<template>
  <div class="acc nova co">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <AccountHero lead="Już prawie gotowe! Uzupełnij dane i odbierz swoje presety." :back="{ to: '/shop', label: 'Sklep' }">
      <template #title>Finalizacja <span class="grad">zamówienia</span></template>
    </AccountHero>

    <section class="acc-wrap acc-body">
      <!-- Empty cart -->
      <div v-if="!cartItems.length" class="acc-panel glass edge acc-empty">
        <p class="acc-empty-title">Koszyk jest pusty</p>
        <p class="text-mute">Dodaj presety ze sklepu, aby przejść do płatności.</p>
        <div class="acc-actions-row">
          <router-link to="/shop" class="btn btn-v">Przejdź do sklepu</router-link>
        </div>
      </div>

      <form v-else class="layout" novalidate @submit.prevent="handlePayment">
        <div class="steps">
          <!-- 1. Twoje dane -->
          <div class="acc-panel glass edge step" v-reveal>
            <h2 class="step-title"><span class="idx-dot">1</span>Twoje dane</h2>

            <div class="fields">
              <div class="field">
                <label for="co-name" class="label">Imię i nazwisko<span class="req" aria-hidden="true">*</span></label>
                <input
                  id="co-name"
                  ref="nameEl"
                  v-model="formData.fullName"
                  maxlength="100"
                  class="input"
                  type="text"
                  autocomplete="name"
                  placeholder="Jan Kowalski"
                  required
                  :aria-invalid="!!errors.fullName"
                  :aria-describedby="errors.fullName ? 'co-name-err' : null"
                  @input="errors.fullName && validateField('fullName')"
                />
                <p v-if="errors.fullName" id="co-name-err" class="field-error">{{ errors.fullName }}</p>
              </div>

              <div class="row2">
                <div class="field">
                  <label for="co-email" class="label">Email<span class="req" aria-hidden="true">*</span></label>
                  <input
                    id="co-email"
                    ref="emailEl"
                    v-model="formData.email"
                    maxlength="254"
                    class="input"
                    type="email"
                    autocomplete="email"
                    placeholder="jan@example.com"
                    required
                    :aria-invalid="!!errors.email"
                    :aria-describedby="errors.email ? 'co-email-err' : null"
                    @input="errors.email && validateField('email')"
                  />
                  <p v-if="errors.email" id="co-email-err" class="field-error">{{ errors.email }}</p>
                </div>

                <div class="field">
                  <label for="co-phone" class="label">Telefon<span class="opt">opcjonalnie</span></label>
                  <input
                    id="co-phone"
                    v-model="formData.phone"
                    maxlength="30"
                    class="input"
                    type="tel"
                    autocomplete="tel"
                    placeholder="+48 123 456 789"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- 2. Metoda płatności -->
          <div class="acc-panel glass edge step" v-reveal style="--d: 100ms">
            <h2 class="step-title"><span class="idx-dot">2</span>Metoda płatności</h2>
            <div class="method">
              <span class="method-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M2.5 10h19" /><path d="M6.5 15h4" />
                </svg>
              </span>
              <div>
                <p class="method-name">Stripe Checkout</p>
                <p class="text-mute method-sub">Karta, BLIK, przelewy - wszystko w jednym</p>
              </div>
            </div>
            <ul class="pay-chips" aria-label="Dostępne metody płatności">
              <li>Karta</li>
              <li>BLIK</li>
              <li>Przelewy24</li>
            </ul>
          </div>

          <!-- Zgody -->
          <div class="acc-panel glass edge step" v-reveal style="--d: 200ms">
            <label class="check">
              <input
                ref="termsEl"
                v-model="formData.termsAccepted"
                type="checkbox"
                :aria-invalid="!!errors.termsAccepted"
                :aria-describedby="errors.termsAccepted ? 'co-terms-err' : null"
                @change="validateField('termsAccepted')"
              />
              <span class="box" aria-hidden="true"></span>
              <span>
                Akceptuję <router-link to="/terms" class="ln">regulamin</router-link>
                oraz <router-link to="/privacy" class="ln">politykę prywatności</router-link>
                <span class="req" aria-hidden="true">*</span>
              </span>
            </label>
            <p v-if="errors.termsAccepted" id="co-terms-err" class="field-error">{{ errors.termsAccepted }}</p>
          </div>
        </div>

        <!-- Podsumowanie -->
        <aside class="acc-panel glass edge summary" v-reveal style="--d: 150ms" aria-labelledby="co-sum-title">
          <h2 id="co-sum-title" class="step-title">Podsumowanie</h2>

          <ul class="items" role="list">
            <li v-for="item in cartItems" :key="item.id" class="item">
              <img :src="item.image" alt="" class="thumb" loading="lazy" decoding="async" />
              <div class="item-main">
                <p class="item-name">{{ item.title }}</p>
                <p class="item-price">{{ formatPrice(item.price) }}</p>
              </div>
              <button
                type="button"
                class="remove"
                :aria-label="`Usuń ${item.title} z koszyka`"
                :disabled="loading"
                @click="remove(item.id)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d="M6 6l12 12" /><path d="M18 6L6 18" />
                </svg>
              </button>
            </li>
          </ul>

          <dl class="totals">
            <div class="tot-row text-mute">
              <dt>Produkty ({{ cartItems.length }})</dt>
              <dd>{{ formatPrice(subtotal) }}</dd>
            </div>
            <div class="tot-row grand">
              <dt>Razem:</dt>
              <dd class="display">{{ formatPrice(total) }}</dd>
            </div>
          </dl>

          <p v-if="submitError" class="acc-alert" role="alert">{{ submitError }}</p>

          <button type="submit" class="btn btn-v w-full pay" :disabled="loading" :aria-busy="loading">
            <span v-if="loading" class="acc-spin" aria-hidden="true"></span>
            <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            {{ loading ? 'Przetwarzanie...' : 'Zapłać i pobierz' }}
          </button>

          <p class="secure text-mute">Płatność zabezpieczona przez Stripe. Natychmiastowy dostęp do plików.</p>
        </aside>
      </form>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useAuth } from '../composables/useAuth'
import { useCart } from '../composables/useCart'
import { useStripe } from '../composables/useStripe'
import { products } from '../data/products'
import AccountHero from '../components/AccountHero.vue'

const { user } = useAuth()
const { items, remove } = useCart()
const { createCheckoutSession } = useStripe()

// Only the cart's ids are trusted; titles and prices come from the product
// list, as the server charges those (functions/catalog.js).
const cartItems = computed(() =>
  [...new Set(items.value.map((i) => i && i.id))]
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean),
)

const subtotal = computed(() => cartItems.value.reduce((sum, item) => sum + item.price, 0))
const total = computed(() => subtotal.value)
const formatPrice = (v) => `${v.toLocaleString('pl-PL')} zł`

// Formularz
const formData = reactive({
  fullName: '',
  email: user.value?.email || '',
  phone: '',
  termsAccepted: false,
})
watch(user, (u) => {
  if (u?.email && !formData.email) formData.email = u.email
})

const errors = reactive({})
const loading = ref(false)
const submitError = ref('')

// Walidacja
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const validateField = (field) => {
  switch (field) {
    case 'fullName':
      if (!formData.fullName.trim()) errors.fullName = 'Imię i nazwisko jest wymagane'
      else delete errors.fullName
      break
    case 'email':
      if (!formData.email.trim()) errors.email = 'Email jest wymagany'
      else if (!emailRegex.test(formData.email.trim())) errors.email = 'Nieprawidłowy format email'
      else delete errors.email
      break
    case 'termsAccepted':
      if (!formData.termsAccepted) errors.termsAccepted = 'Musisz zaakceptować regulamin'
      else delete errors.termsAccepted
      break
  }
}

const nameEl = ref(null)
const emailEl = ref(null)
const termsEl = ref(null)
const order = [
  ['fullName', nameEl],
  ['email', emailEl],
  ['termsAccepted', termsEl],
]

// Obsługa płatności
const handlePayment = async () => {
  order.forEach(([f]) => validateField(f))
  const firstBad = order.find(([f]) => errors[f])
  if (firstBad) {
    await nextTick()
    firstBad[1].value?.focus()
    return
  }

  submitError.value = ''
  loading.value = true
  try {
    // Redirect do Stripe Checkout; the page unloads on success
    await createCheckoutSession(cartItems.value, formData.email.trim())
  } catch (error) {
    submitError.value = error.message || 'Wystąpił błąd podczas przekierowania do płatności'
    loading.value = false
  }
}
</script>

<style scoped>
.layout {
  display: grid;
  gap: 24px;
  align-items: start;
}
@media (min-width: 1024px) {
  .layout {
    grid-template-columns: minmax(0, 1.6fr) minmax(340px, 1fr);
    gap: 32px;
  }
}
.steps {
  display: grid;
  gap: 24px;
}

/* Panels fade up in order */
.step,
.summary {
  --d: 0ms;
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.7s var(--d), transform 0.8s var(--ease-out) var(--d);
}
.step.revealed,
.summary.revealed {
  opacity: 1;
  transform: none;
}

.step-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 22px;
}
.idx-dot {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 14px;
  font-weight: 700;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 14px rgba(126, 42, 214, 0.6);
}
.fields {
  display: grid;
  gap: 22px;
}
.row2 {
  display: grid;
  gap: 22px;
  align-items: start;
}
@media (min-width: 640px) {
  .row2 { grid-template-columns: 1fr 1fr; }
}

/* Payment method */
.method {
  display: flex;
  align-items: center;
  gap: 16px;
}
.method-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  color: var(--lilac);
  border: 1px solid rgba(192, 126, 255, 0.35);
  background: rgba(126, 42, 214, 0.15);
}
.method-name {
  font-weight: 600;
  font-size: 18px;
}
.method-sub {
  font-size: 14px;
}
.pay-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
}
.pay-chips li {
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  color: var(--paper);
  border: 1px solid rgba(192, 126, 255, 0.3);
  background: rgba(255, 255, 255, 0.04);
}

/* Terms checkbox */
.check {
  position: relative;
  display: flex;
  gap: 12px;
  align-items: flex-start;
  color: var(--mute);
  font-size: 15px;
  line-height: 1.55;
  cursor: pointer;
}
.check input {
  position: absolute;
  opacity: 0;
  width: 22px;
  height: 22px;
}
.box {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  margin-top: 1px;
  border-radius: 7px;
  border: 1px solid rgba(192, 126, 255, 0.55);
  display: grid;
  place-items: center;
  transition: background-color 0.2s, box-shadow 0.2s;
}
.check input:checked + .box {
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  border-color: transparent;
  box-shadow: 0 0 12px rgba(126, 42, 214, 0.7);
}
.check input:checked + .box::after {
  content: "";
  width: 10px;
  height: 6px;
  border-left: 2px solid #fff;
  border-bottom: 2px solid #fff;
  transform: translateY(-1px) rotate(-45deg);
}
.check input:focus-visible + .box {
  outline: 2px solid var(--focus);
  outline-offset: 3px;
}
.check input[aria-invalid="true"] + .box {
  border-color: #ff6b8b;
}
.check .req {
  color: var(--lilac);
}
.ln {
  color: var(--lilac);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.ln:hover {
  color: var(--paper);
}
.step .field-error {
  margin-top: 10px;
}

/* Summary */
@media (min-width: 1024px) {
  .summary {
    position: sticky;
    top: 120px;
  }
}
.items {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.item {
  display: flex;
  align-items: center;
  gap: 14px;
}
.thumb {
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 14px;
  border: 1px solid rgba(72, 56, 109, 0.6);
}
.item-main {
  flex: 1;
  min-width: 0;
}
.item-name {
  font-weight: 600;
  font-size: 15px;
  overflow-wrap: anywhere;
}
.item-price {
  color: var(--lilac);
  font-weight: 600;
  margin-top: 2px;
}
.remove {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 50%;
  color: var(--mute);
  border: 1px solid transparent;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}
.remove:hover {
  color: var(--paper);
  border-color: rgba(255, 107, 139, 0.45);
  background: rgba(255, 107, 139, 0.1);
}
.remove:disabled {
  opacity: 0.4;
  pointer-events: none;
}

.totals {
  display: grid;
  gap: 10px;
  margin: 24px 0;
  padding-top: 20px;
  border-top: 1px solid rgba(72, 56, 109, 0.6);
}
.tot-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.tot-row dd {
  margin: 0;
}
.grand {
  font-weight: 600;
  font-size: 18px;
}
.grand dd {
  font-size: clamp(26px, 2.6vw, 34px);
  color: var(--lilac);
}
.summary .acc-alert {
  margin-bottom: 16px;
}
.pay {
  gap: 10px;
}
.secure {
  margin-top: 14px;
  font-size: 13px;
  text-align: center;
}

@media (prefers-reduced-motion: reduce) {
  .step,
  .summary {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
