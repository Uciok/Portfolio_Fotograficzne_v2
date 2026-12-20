<template>
  <div class="lg nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <section class="wrap body">
      <!-- Photo side -->
      <figure class="art edge" v-reveal aria-hidden="true">
        <img :src="photo.src" alt="" decoding="async" />
        <div class="art-shade"></div>
        <span class="c tl"></span><span class="c tr"></span><span class="c bl"></span><span class="c br"></span>
        <figcaption class="art-text">
          <p class="hud art-hud">Konto klienta</p>
          <ul class="perks">
            <li><b>Moje galerie</b><span>Zdjęcia z Twojej sesji do pobrania.</span></li>
            <li><b>Moje zakupy</b><span>Kupione presety zawsze pod ręką.</span></li>
          </ul>
        </figcaption>
      </figure>

      <!-- Form side -->
      <div class="panel" v-reveal>
        <!-- Already signed in -->
        <div v-if="user && !justSignedIn" class="signed">
          <h1 class="display title">Jesteś zalogowany</h1>
          <p class="text-mute">Konto: {{ user.email }}</p>
          <div class="flex flex-wrap gap-3 mt-6">
            <router-link to="/dashboard" class="btn btn-v">Przejdź do panelu</router-link>
            <router-link to="/" class="btn btn-g edge">Strona główna</router-link>
          </div>
        </div>

        <!-- Password reset -->
        <div v-else-if="mode === 'reset'">
          <h1 class="display title">Nowe hasło</h1>
          <p class="text-mute sub">Podaj email konta, a wyślę link do ustawienia nowego hasła.</p>
          <p v-if="resetSent" class="notice" role="status">
            Jeśli konto z adresem {{ resetSent }} istnieje, link już jest w drodze. Sprawdź też folder spam.
          </p>
          <form v-else class="form" novalidate @submit.prevent="handleReset">
            <div class="field">
              <label for="lg-reset-email" class="label">Email</label>
              <input id="lg-reset-email" ref="resetEl" v-model="email" class="input" type="email" autocomplete="email" placeholder="twoj@email.com" required />
            </div>
            <p v-if="formError" class="alert" role="alert">{{ formError }}</p>
            <button type="submit" class="btn btn-v w-full" :disabled="busy">
              <span v-if="busy" class="spin" aria-hidden="true"></span>
              {{ busy ? 'Wysyłanie...' : 'Wyślij link' }}
            </button>
          </form>
          <button type="button" class="link-btn back" @click="setMode('login')">Wróć do logowania</button>
        </div>

        <!-- Log in / sign up -->
        <div v-else>
          <SegmentTabs
            :model-value="mode"
            :options="[{ key: 'login', label: 'Logowanie' }, { key: 'signup', label: 'Rejestracja' }]"
            label="Logowanie lub rejestracja"
            panel-id="lg-form"
            id-prefix="lg-tab"
            class="tabs-top"
            @update:model-value="setMode"
          />

          <Transition name="swap" mode="out-in">
            <div :key="mode" id="lg-form" role="tabpanel" :aria-labelledby="`lg-tab-${mode}`">
              <h1 class="display title">{{ isLogin ? 'Witaj ponownie' : 'Załóż konto' }}</h1>
              <p class="text-mute sub">
                {{ isLogin ? 'Zaloguj się, żeby zobaczyć swoje galerie i zakupy.' : 'Konto pozwala pobierać zdjęcia z sesji i kupione presety.' }}
              </p>

              <form class="form" novalidate @submit.prevent="handleSubmit">
                <div class="field">
                  <label for="lg-email" class="label">Email</label>
                  <input
                    id="lg-email"
                    ref="emailEl"
                    v-model="email"
                    class="input"
                    type="email"
                    autocomplete="email"
                    placeholder="twoj@email.com"
                    required
                    :aria-invalid="!!emailError"
                    :aria-describedby="emailError ? 'lg-email-err' : null"
                  />
                  <p v-if="emailError" id="lg-email-err" class="field-error">{{ emailError }}</p>
                </div>

                <div class="field">
                  <div class="label-row">
                    <label for="lg-password" class="label">Hasło</label>
                    <button v-if="isLogin" type="button" class="link-btn" @click="setMode('reset')">Nie pamiętasz hasła?</button>
                  </div>
                  <div class="pw">
                    <input
                      id="lg-password"
                      ref="passwordEl"
                      v-model="password"
                      class="input"
                      :type="showPassword ? 'text' : 'password'"
                      :autocomplete="isLogin ? 'current-password' : 'new-password'"
                      placeholder="••••••••"
                      required
                      :aria-invalid="!!passwordError"
                      :aria-describedby="passwordError ? 'lg-password-err' : isLogin ? null : 'lg-password-hint'"
                    />
                    <button
                      type="button"
                      class="eye"
                      :aria-label="showPassword ? 'Ukryj hasło' : 'Pokaż hasło'"
                      :aria-pressed="showPassword"
                      @click="showPassword = !showPassword"
                    >
                      <svg v-if="!showPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/></svg>
                      <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.3 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
                    </button>
                  </div>
                  <p v-if="passwordError" id="lg-password-err" class="field-error">{{ passwordError }}</p>
                  <p v-else-if="!isLogin" id="lg-password-hint" class="hint">Co najmniej 6 znaków.</p>
                </div>

                <p v-if="formError" class="alert" role="alert">{{ formError }}</p>

                <button type="submit" class="btn btn-v w-full" :disabled="loading">
                  <span v-if="loading" class="spin" aria-hidden="true"></span>
                  {{ loading ? 'Chwileczkę...' : isLogin ? 'Zaloguj się' : 'Załóż konto' }}
                </button>
              </form>
            </div>
          </Transition>
        </div>

        <!-- Phones: the photo is hidden, the perks stay -->
        <ul v-if="!user || justSignedIn" class="perks perks-mobile" aria-label="Co daje konto">
          <li><b>Moje galerie</b><span>Zdjęcia z Twojej sesji do pobrania.</span></li>
          <li><b>Moje zakupy</b><span>Kupione presety zawsze pod ręką.</span></li>
        </ul>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth } from '../firebase/config'
import { useAuth } from '../composables/useAuth'
import { byId } from '../data/work'
import SegmentTabs from '../components/SegmentTabs.vue'

const photo = byId('dsc02430')
const toast = useToast()
const route = useRoute()
const router = useRouter()
const { user, error, loading, login, signup } = useAuth()

const mode = ref('login') // login | signup | reset
const isLogin = computed(() => mode.value === 'login')
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const emailError = ref('')
const passwordError = ref('')
const formError = ref('')
const busy = ref(false)
const resetSent = ref('')
const justSignedIn = ref(false)

const emailEl = ref(null)
const passwordEl = ref(null)
const resetEl = ref(null)

const setMode = (m) => {
  mode.value = m
  emailError.value = passwordError.value = formError.value = ''
  resetSent.value = ''
  if (m === 'reset') nextTick(() => resetEl.value?.focus())
}

// Only follow redirects inside this site (no "//evil.com" or full URLs)
const safeRedirect = () => {
  const r = route.query.redirect
  return typeof r === 'string' && r.startsWith('/') && !r.startsWith('//') ? r : '/dashboard'
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const validate = () => {
  emailError.value = !email.value.trim()
    ? 'Podaj adres email'
    : !emailRegex.test(email.value.trim())
      ? 'Podaj poprawny adres email'
      : ''
  passwordError.value = !password.value
    ? 'Podaj hasło'
    : !isLogin.value && password.value.length < 6
      ? 'Hasło musi mieć min. 6 znaków'
      : ''
  const bad = emailError.value ? emailEl : passwordError.value ? passwordEl : null
  bad?.value?.focus()
  return !bad
}

const handleSubmit = async () => {
  formError.value = ''
  if (!validate()) return
  try {
    justSignedIn.value = true
    if (isLogin.value) {
      await login(email.value.trim(), password.value)
      toast.success('Zalogowano pomyślnie!')
    } else {
      await signup(email.value.trim(), password.value)
      toast.success('Konto utworzone pomyślnie!')
    }
    router.push(safeRedirect())
  } catch {
    justSignedIn.value = false
    formError.value = error.value || 'Wystąpił błąd. Spróbuj ponownie.'
  }
}

const handleReset = async () => {
  formError.value = ''
  const value = email.value.trim()
  if (!emailRegex.test(value)) {
    formError.value = 'Podaj poprawny adres email'
    resetEl.value?.focus()
    return
  }
  busy.value = true
  try {
    await sendPasswordResetEmail(auth, value)
    resetSent.value = value
  } catch (err) {
    // Don't reveal whether an account exists; only report real problems
    if (err.code === 'auth/user-not-found') resetSent.value = value
    else if (err.code === 'auth/too-many-requests') formError.value = 'Za dużo prób. Spróbuj później'
    else if (err.code === 'auth/invalid-email') formError.value = 'Nieprawidłowy adres email'
    else formError.value = 'Nie udało się wysłać linku. Spróbuj ponownie.'
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.lg {
  position: relative;
  z-index: 1; /* sits above the old global body::before glow */
  background: var(--night);
  min-height: 100vh;
  padding-bottom: 120px;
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

.body {
  z-index: 1;
  display: grid;
  gap: 32px 64px;
  align-items: center;
  padding-top: 120px;
}
@media (min-width: 1024px) {
  .body {
    grid-template-columns: 1fr 1fr;
    min-height: calc(100vh - 80px);
    padding-top: 100px;
  }
}

/* Photo with the account perks */
.art {
  position: relative;
  margin: 0;
  border-radius: 32px;
  overflow: hidden;
  aspect-ratio: 4 / 5;
  max-height: 720px;
  width: 100%;
  background: #0a0830;
  order: 2;
}
@media (min-width: 1024px) {
  .art { order: 0; }
}
@media (max-width: 1023px) {
  .art { display: none; }
}
.art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.12);
  transition: transform 2.2s var(--ease-out);
}
.art.revealed img {
  transform: scale(1);
}
.art-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 38, 0.15), transparent 40%, rgba(0, 0, 38, 0.85));
}
.art .c {
  position: absolute;
  width: 30px;
  height: 30px;
  border: 2px solid rgba(255, 255, 255, 0.85);
  opacity: 0;
  transition: transform 0.9s var(--ease-out) 0.5s, opacity 0.5s 0.5s;
}
.art .tl { left: 20px; top: 20px; border-right: 0; border-bottom: 0; border-radius: 8px 0 0 0; transform: translate(-14px, -14px); }
.art .tr { right: 20px; top: 20px; border-left: 0; border-bottom: 0; border-radius: 0 8px 0 0; transform: translate(14px, -14px); }
.art .bl { left: 20px; bottom: 20px; border-right: 0; border-top: 0; border-radius: 0 0 0 8px; transform: translate(-14px, 14px); }
.art .br { right: 20px; bottom: 20px; border-left: 0; border-top: 0; border-radius: 0 0 8px 0; transform: translate(14px, 14px); }
.art.revealed .c {
  opacity: 1;
  transform: none;
}
.art-text {
  position: absolute;
  left: clamp(24px, 4vw, 44px);
  right: clamp(24px, 4vw, 44px);
  bottom: clamp(28px, 4vw, 48px);
}
.art-hud {
  color: var(--lilac);
  margin-bottom: 14px;
}
.perks {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
}
.perks li {
  display: grid;
  gap: 2px;
  padding-left: 16px;
  border-left: 2px solid var(--lilac2);
}
.perks b {
  font-weight: 600;
  font-size: 18px;
}
.perks span {
  color: rgba(247, 252, 255, 0.75);
}
.perks-mobile {
  margin-top: 44px;
}
.perks-mobile span {
  color: var(--mute);
}
@media (min-width: 1024px) {
  .perks-mobile { display: none; }
}

/* Form panel */
.panel {
  width: 100%;
  max-width: 520px;
  justify-self: center;
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.8s 0.15s, transform 0.9s var(--ease-out) 0.15s;
}
.panel.revealed {
  opacity: 1;
  transform: none;
}
.tabs-top {
  margin-bottom: 36px;
}
.title {
  font-size: clamp(34px, 4.2vw, 56px);
  margin-bottom: 12px;
}
.sub {
  margin-bottom: 30px;
  max-width: 420px;
}
.form {
  display: grid;
  gap: 20px;
}
.label-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.link-btn {
  font-size: 14px;
  color: var(--lilac);
  background: linear-gradient(90deg, var(--lilac), var(--lilac2)) 0 100% / 0 1px no-repeat;
  transition: background-size 0.3s var(--ease-out);
}
.link-btn:hover {
  background-size: 100% 1px;
}
.back {
  margin-top: 22px;
}
.pw {
  position: relative;
}
.pw .input {
  padding-right: 54px;
}
.eye {
  position: absolute;
  right: 8px;
  top: 50%;
  translate: 0 -50%;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--mute);
  transition: color 0.25s, background-color 0.25s;
}
.eye:hover {
  color: var(--paper);
  background: rgba(126, 42, 214, 0.3);
}
.hint {
  font-size: 13px;
  color: var(--mute);
}
.alert {
  padding: 14px 18px;
  border-radius: 16px;
  border: 1px solid rgba(255, 107, 139, 0.4);
  background: rgba(255, 107, 139, 0.1);
  color: #ffb3c3;
}
.notice {
  padding: 16px 18px;
  border-radius: 16px;
  border: 1px solid rgba(92, 255, 176, 0.35);
  background: rgba(92, 255, 176, 0.08);
  color: #b9ffdd;
}
.form .btn {
  margin-top: 6px;
  gap: 10px;
}
.form .btn:disabled {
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
.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.25s, transform 0.35s var(--ease-out);
}
.swap-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.swap-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .panel, .art .c { opacity: 1; transform: none; }
  .art img { transform: none; }
}
</style>
