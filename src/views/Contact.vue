<template>
  <div class="ct nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <!-- Hero -->
    <section class="wrap hero">
      <p class="status hud"><i></i>Odpowiadam w ciągu 24 godzin</p>
      <h1 class="display ct-title" v-reveal>
        <span class="reveal-line"><span>Kontakt</span></span>
      </h1>
      <p class="lead text-mute" v-reveal>Masz pytania? Skontaktuj się ze mną!</p>
    </section>

    <section class="wrap body">
      <!-- Form -->
      <div class="panel glass edge" v-reveal>
        <Transition name="swap" mode="out-in">
          <div v-if="sent" key="sent" class="sent" role="status">
            <svg class="tick" width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
              <circle cx="36" cy="36" r="34" />
              <path d="M22 37l10 10 19-21" />
            </svg>
            <h2 class="sent-title">Wiadomość wysłana!</h2>
            <p class="text-mute">Odezwę się wkrótce.</p>
            <button type="button" class="btn btn-g edge" @click="sent = false">Napisz kolejną</button>
          </div>

          <form v-else key="form" novalidate @submit.prevent="submitForm">
            <h2 class="panel-title">Wyślij wiadomość</h2>

            <fieldset class="field">
              <legend class="label">Temat</legend>
              <div class="choices">
                <label v-for="s in subjects" :key="s.value" class="choice">
                  <input v-model="form.subject" type="radio" name="subject" :value="s.value" />
                  <span>{{ s.label }}</span>
                </label>
              </div>
            </fieldset>

            <div class="row2">
              <div class="field">
                <label for="ct-name" class="label">Imię i nazwisko<span class="req" aria-hidden="true">*</span></label>
                <input
                  id="ct-name"
                  ref="nameEl"
                  v-model="form.name"
                  maxlength="100"
                  class="input"
                  type="text"
                  autocomplete="name"
                  placeholder="Jan Kowalski"
                  required
                  :aria-invalid="!!errors.name"
                  :aria-describedby="errors.name ? 'ct-name-err' : null"
                  @blur="onBlur('name', $event)"
                  @input="errors.name && validateField('name')"
                />
                <p v-if="errors.name" id="ct-name-err" class="field-error">{{ errors.name }}</p>
              </div>

              <div class="field">
                <label for="ct-email" class="label">Email<span class="req" aria-hidden="true">*</span></label>
                <input
                  id="ct-email"
                  ref="emailEl"
                  v-model="form.email"
                  maxlength="254"
                  class="input"
                  type="email"
                  autocomplete="email"
                  placeholder="jan@example.com"
                  required
                  :aria-invalid="!!errors.email"
                  :aria-describedby="errors.email ? 'ct-email-err' : null"
                  @blur="onBlur('email', $event)"
                  @input="errors.email && validateField('email')"
                />
                <p v-if="errors.email" id="ct-email-err" class="field-error">{{ errors.email }}</p>
              </div>
            </div>

            <div class="field">
              <label for="ct-phone" class="label">Telefon<span class="opt">opcjonalnie</span></label>
              <input
                id="ct-phone"
                ref="phoneEl"
                v-model="form.phone"
                maxlength="30"
                class="input"
                type="tel"
                autocomplete="tel"
                placeholder="+48 123 456 789"
                :aria-invalid="!!errors.phone"
                :aria-describedby="errors.phone ? 'ct-phone-err' : null"
                @blur="onBlur('phone', $event)"
                @input="errors.phone && validateField('phone')"
              />
              <p v-if="errors.phone" id="ct-phone-err" class="field-error">{{ errors.phone }}</p>
            </div>

            <div class="field">
              <label for="ct-message" class="label">Wiadomość<span class="req" aria-hidden="true">*</span></label>
              <textarea
                id="ct-message"
                ref="messageEl"
                v-model="form.message"
                maxlength="5000"
                class="input"
                rows="6"
                placeholder="Opisz czego potrzebujesz..."
                required
                :aria-invalid="!!errors.message"
                :aria-describedby="errors.message ? 'ct-message-err' : null"
                @blur="onBlur('message', $event)"
                @input="errors.message && validateField('message')"
              ></textarea>
              <p v-if="errors.message" id="ct-message-err" class="field-error">{{ errors.message }}</p>
            </div>

            <p v-if="submitError" class="alert" role="alert">{{ submitError }}</p>

            <button type="submit" class="btn btn-v w-full submit" :disabled="isSubmitting">
              <span v-if="isSubmitting" class="spin" aria-hidden="true"></span>
              {{ isSubmitting ? 'Wysyłanie...' : 'Wyślij wiadomość' }}
            </button>
          </form>
        </Transition>
      </div>

      <!-- Details -->
      <aside class="side">
        <h2 class="side-title hud" v-reveal>Dane kontaktowe</h2>
        <ul class="info">
          <li class="info-row" v-reveal style="--d: 0ms">
            <span class="info-label hud">Email</span>
            <div class="info-val">
              <a href="mailto:uciomedia@gmail.com" class="info-link">uciomedia@gmail.com</a>
              <button type="button" class="copy" :aria-label="copied ? 'Skopiowano adres' : 'Skopiuj adres email'" @click="copyEmail">
                {{ copied ? 'Skopiowano' : 'Kopiuj' }}
              </button>
            </div>
          </li>
          <li class="info-row" v-reveal style="--d: 90ms">
            <span class="info-label hud">Telefon</span>
            <a href="tel:+48512345678" class="info-link">+48 512 345 678</a>
          </li>
          <li class="info-row" v-reveal style="--d: 180ms">
            <span class="info-label hud">Lokalizacja</span>
            <span class="info-plain">Warszawa, Lublin, Polska</span>
          </li>
        </ul>

        <h2 class="side-title hud social-title" v-reveal>Znajdź mnie w social media</h2>
        <ul class="social">
          <li v-for="(s, i) in socials" :key="s.href" v-reveal :style="{ '--d': i * 90 + 'ms' }">
            <a :href="s.href" target="_blank" rel="noopener noreferrer" class="social-link">
              <span>
                <b>{{ s.name }}</b>
                <small class="text-mute">{{ s.handle }}</small>
              </span>
              <em aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M4 10L10 4M5 4h5v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
              </em>
            </a>
          </li>
        </ul>
      </aside>
    </section>
  </div>
</template>

<script setup>
import { nextTick, reactive, ref } from 'vue'
import { functions } from '../firebase/config'
import { httpsCallable } from 'firebase/functions'

const subjects = [
  { value: 'general', label: 'Pytanie ogólne' },
  { value: 'motoryzacja', label: 'Sesja motoryzacyjna' },
  { value: 'portret', label: 'Sesja portretowa' },
  { value: 'inne', label: 'Inne' },
]

const socials = [
  { name: 'Instagram, motoryzacja', handle: '@uciomedia', href: 'https://www.instagram.com/uciomedia/' },
  { name: 'Instagram, portrety i lifestyle', handle: '@portretyucia', href: 'https://www.instagram.com/portretyucia/' },
  { name: 'Facebook', handle: 'Ucio Media', href: 'https://www.facebook.com/profile.php?id=100091895816365' },
]

const empty = () => ({ name: '', email: '', phone: '', subject: 'general', message: '' })
const form = reactive(empty())
const errors = reactive({})
const isSubmitting = ref(false)
const submitError = ref('')
const sent = ref(false)

const nameEl = ref(null)
const emailEl = ref(null)
const phoneEl = ref(null)
const messageEl = ref(null)
const fieldEls = { name: nameEl, email: emailEl, phone: phoneEl, message: messageEl }

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phoneRegex = /^(\+48[\s-]?)?\d{3}[\s-]?\d{3}[\s-]?\d{3}$/

const validateField = (field) => {
  switch (field) {
    case 'name':
      if (!form.name.trim()) errors.name = 'Imię i nazwisko jest wymagane'
      else if (form.name.trim().length < 3) errors.name = 'Podaj pełne imię i nazwisko'
      else delete errors.name
      break
    case 'email':
      if (!form.email.trim()) errors.email = 'Adres email jest wymagany'
      else if (!emailRegex.test(form.email.trim())) errors.email = 'Podaj poprawny adres email'
      else delete errors.email
      break
    case 'phone':
      // Phone is optional: only check it when something was typed
      if (form.phone.trim() && !phoneRegex.test(form.phone.trim())) {
        errors.phone = 'Podaj poprawny numer telefonu (9 cyfr, np. +48 123 456 789)'
      } else delete errors.phone
      break
    case 'message':
      if (!form.message.trim()) errors.message = 'Wiadomość jest wymagana'
      else if (form.message.trim().length < 10) errors.message = 'Wiadomość powinna mieć co najmniej 10 znaków'
      else delete errors.message
      break
  }
}

// Check a field when leaving it, except when moving straight to the submit
// button: an error appearing there would push the button away mid-click.
const onBlur = (field, e) => {
  if (e.relatedTarget?.type === 'submit') return
  validateField(field)
}

const order = ['name', 'email', 'phone', 'message']

const submitForm = async () => {
  submitError.value = ''
  order.forEach(validateField)
  const firstBad = order.find((f) => errors[f])
  if (firstBad) {
    await nextTick()
    fieldEls[firstBad].value?.focus()
    return
  }

  isSubmitting.value = true
  try {
    // Validated, rate-limited and saved by the sendMessage function
    await httpsCallable(functions, 'sendMessage')({
      name: form.name,
      email: form.email,
      phone: form.phone,
      subject: form.subject,
      message: form.message,
    })
    Object.assign(form, empty())
    sent.value = true
  } catch (err) {
    const known = ['functions/invalid-argument', 'functions/resource-exhausted', 'functions/failed-precondition']
    submitError.value = known.includes(err.code)
      ? err.message
      : 'Nie udało się wysłać wiadomości. Spróbuj ponownie lub napisz bezpośrednio na uciomedia@gmail.com.'
  } finally {
    isSubmitting.value = false
  }
}

const copied = ref(false)
const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText('uciomedia@gmail.com')
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    window.location.href = 'mailto:uciomedia@gmail.com'
  }
}
</script>

<style scoped>
.ct {
  position: relative;
  z-index: 1; /* sits above the old global body::before glow */
  background: var(--night);
  padding-bottom: 150px;
  overflow-x: clip;
}
.wrap {
  position: relative;
  max-width: 1312px;
  margin: 0 auto;
  padding: 0 16px;
}
@media (min-width: 768px) {
  .wrap { padding: 0 32px; }
}
@media (min-width: 1376px) {
  .wrap { padding: 0; }
}

.status {
  display: flex;
  align-items: center;
  gap: 10px;
}
.status i {
  position: relative;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--focus);
  box-shadow: 0 0 12px var(--focus);
}
.status i::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px solid var(--focus);
  animation: ping 2.4s var(--ease-out) infinite;
}
@keyframes ping {
  0% { transform: scale(1); opacity: 0.9; }
  70%, 100% { transform: scale(3); opacity: 0; }
}

/* Hero */
.hero {
  padding-top: 144px;
  z-index: 1;
}
.hero .status {
  margin-bottom: 26px;
}
.ct-title {
  font-size: clamp(48px, 11vw, 160px);
}
.lead {
  margin-top: 18px;
  font-size: 18px;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.8s 0.3s, transform 0.8s var(--ease-out) 0.3s;
}
.lead.revealed {
  opacity: 1;
  transform: none;
}

/* Layout */
.body {
  display: grid;
  gap: 48px 64px;
  align-items: start;
  padding-top: clamp(48px, 6vw, 80px);
}
@media (min-width: 1024px) {
  .body { grid-template-columns: 1.35fr 1fr; }
}

/* Form panel */
.panel {
  border-radius: 32px;
  padding: clamp(22px, 4vw, 44px);
  background: radial-gradient(600px 280px at 0% 0%, rgba(126, 42, 214, 0.28), transparent 70%), var(--glass);
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 0.8s 0.15s, transform 0.9s var(--ease-out) 0.15s;
}
.panel.revealed {
  opacity: 1;
  transform: none;
}
.panel form {
  display: grid;
  gap: 22px;
}
.panel-title {
  font-size: 22px;
  font-weight: 600;
}
.row2 {
  display: grid;
  gap: 22px;
  align-items: start; /* an error under one field must not stretch its neighbour */
}
@media (min-width: 640px) {
  .row2 { grid-template-columns: 1fr 1fr; }
}
.alert {
  padding: 14px 18px;
  border-radius: 16px;
  border: 1px solid rgba(255, 107, 139, 0.4);
  background: rgba(255, 107, 139, 0.1);
  color: #ffb3c3;
}
.submit {
  margin-top: 4px;
  gap: 10px;
}
.submit:disabled {
  opacity: 0.6;
  cursor: progress;
}
.spin {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Sent */
.sent {
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 12px;
  padding: clamp(32px, 6vw, 72px) 0;
}
.sent .btn {
  margin-top: 14px;
}
.sent-title {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  text-transform: uppercase;
  font-size: clamp(26px, 3vw, 36px);
  margin-top: 8px;
}
.tick circle {
  fill: none;
  stroke: var(--focus);
  stroke-width: 2;
  stroke-dasharray: 214;
  stroke-dashoffset: 214;
  animation: draw 0.8s var(--ease-out) forwards;
}
.tick path {
  fill: none;
  stroke: var(--focus);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 50;
  stroke-dashoffset: 50;
  animation: draw 0.5s var(--ease-out) 0.6s forwards;
}
.tick {
  filter: drop-shadow(0 0 14px rgba(92, 255, 176, 0.45));
}
@keyframes draw {
  to { stroke-dashoffset: 0; }
}
.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.3s, transform 0.4s var(--ease-out);
}
.swap-enter-from {
  opacity: 0;
  transform: translateY(14px);
}
.swap-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Details */
.side-title {
  color: var(--lilac2);
  margin-bottom: 14px;
  opacity: 0;
  transition: opacity 0.6s 0.2s;
}
.side-title.revealed {
  opacity: 1;
}
.social-title {
  margin-top: 48px;
}
.info,
.social {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid rgba(72, 56, 109, 0.6);
}
.info-row,
.social li {
  --d: 0ms;
  border-bottom: 1px solid rgba(72, 56, 109, 0.6);
  opacity: 0;
  transform: translateX(20px);
  transition: opacity 0.6s var(--d), transform 0.7s var(--ease-out) var(--d);
}
.info-row.revealed,
.social li.revealed {
  opacity: 1;
  transform: none;
}
.info-row {
  display: grid;
  gap: 6px;
  padding: 20px 0;
}
.info-label {
  color: var(--mute);
}
.info-val {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.info-link,
.info-plain {
  font-size: clamp(18px, 1.8vw, 22px);
  font-weight: 600;
  color: var(--paper);
  overflow-wrap: anywhere;
}
.info-link {
  background: linear-gradient(90deg, var(--lilac), var(--lilac2)) 0 100% / 0 1px no-repeat;
  transition: background-size 0.4s var(--ease-out), color 0.3s;
}
.info-link:hover {
  color: var(--lilac);
  background-size: 100% 1px;
}
.copy {
  flex-shrink: 0;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(251, 176, 255, 0.35);
  font-size: 13px;
  font-weight: 600;
  color: var(--lilac);
  transition: background-color 0.3s, color 0.3s;
}
.copy:hover {
  background: rgba(126, 42, 214, 0.35);
  color: #fff;
}
.social-link {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 18px 4px;
  transition: padding-left 0.3s var(--ease-out);
}
.social-link b {
  display: block;
  font-weight: 600;
  color: var(--paper);
  transition: color 0.3s;
}
.social-link small {
  font-size: 14px;
}
.social-link em {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 1px solid rgba(251, 176, 255, 0.35);
  color: var(--lilac);
  transition: transform 0.4s var(--ease-out), background-color 0.3s, color 0.3s;
}
.social-link:hover {
  padding-left: 12px;
}
.social-link:hover b {
  color: var(--lilac);
}
.social-link:hover em {
  transform: rotate(45deg);
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  border-color: transparent;
  color: #fff;
}

@media (prefers-reduced-motion: reduce) {
  .lead, .panel, .info-row, .social li, .side-title { opacity: 1; transform: none; }
  .tick circle, .tick path { stroke-dashoffset: 0; animation: none; }
}
</style>
