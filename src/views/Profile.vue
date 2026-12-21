<template>
  <div class="acc nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <AccountHero lead="Zarządzaj swoimi danymi">
      <template #title>Mój <span class="grad">profil</span></template>
    </AccountHero>

    <section class="acc-wrap acc-body layout">
      <!-- Form -->
      <form class="acc-panel glass edge form" novalidate @submit.prevent="save">
        <div class="who">
          <span class="avatar display" aria-hidden="true">{{ initial }}</span>
          <span class="who-text">
            <span class="who-name">{{ savedName || 'Uzupełnij swoje imię' }}</span>
            <span class="who-mail">{{ user?.email }}</span>
          </span>
        </div>

        <div class="field">
          <label for="pf-name" class="label">Imię i nazwisko</label>
          <input id="pf-name" v-model="displayName" maxlength="100" class="input" type="text" autocomplete="name" placeholder="Jan Kowalski" :disabled="loadingData" />
        </div>

        <div class="field">
          <label for="pf-email" class="label">Email</label>
          <input id="pf-email" class="input" type="email" :value="user?.email" readonly aria-describedby="pf-email-hint" />
          <p id="pf-email-hint" class="hint">Email nie może być zmieniony</p>
        </div>

        <div class="field">
          <label for="pf-phone" class="label">Telefon <span class="opt">opcjonalnie</span></label>
          <input
            id="pf-phone"
            ref="phoneEl"
            v-model="phone"
            maxlength="30"
            class="input"
            type="tel"
            autocomplete="tel"
            placeholder="+48 123 456 789"
            :disabled="loadingData"
            :aria-invalid="phoneError ? 'true' : 'false'"
            :aria-describedby="phoneError ? 'pf-phone-err' : undefined"
          />
          <p v-if="phoneError" id="pf-phone-err" class="field-error">{{ phoneError }}</p>
        </div>

        <p v-if="saveError" class="acc-alert" role="alert">{{ saveError }}</p>

        <div class="form-actions">
          <button type="submit" class="btn btn-v" :disabled="saving || loadingData || !dirty">
            <span v-if="saving" class="acc-spin" aria-hidden="true"></span>
            {{ saving ? 'Zapisywanie...' : 'Zapisz zmiany' }}
          </button>
          <Transition name="fade">
            <span v-if="justSaved" class="saved" role="status">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
              Zapisano
            </span>
          </Transition>
        </div>
      </form>

      <!-- Account -->
      <aside class="side">
        <div class="acc-panel glass edge info">
          <h2 class="side-title">Informacje o koncie</h2>
          <dl>
            <div><dt>Status konta</dt><dd><span class="acc-pill">Aktywne</span></dd></div>
            <div><dt>Data rejestracji</dt><dd>{{ createdAt }}</dd></div>
          </dl>
        </div>

        <div class="acc-panel glass edge info">
          <h2 class="side-title">Bezpieczeństwo</h2>
          <p class="text-mute side-text">
            {{ resetSent ? `Wysłałem link do zmiany hasła na ${user?.email}. Sprawdź też folder spam.` : 'Wyślę Ci link do ustawienia nowego hasła.' }}
          </p>
          <div class="acc-actions-row">
            <button type="button" class="btn btn-g edge" :disabled="resetBusy || resetSent" @click="sendReset">
              <span v-if="resetBusy" class="acc-spin" aria-hidden="true"></span>
              {{ resetSent ? 'Link wysłany' : 'Zmień hasło' }}
            </button>
            <button type="button" class="btn btn-g edge" :disabled="leaving" @click="handleLogout">Wyloguj się</button>
          </div>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth, db } from '../firebase/config'
import { useAuth } from '../composables/useAuth'
import AccountHero from '../components/AccountHero.vue'

const router = useRouter()
const toast = useToast()
const { user, logout } = useAuth()

const displayName = ref('')
const phone = ref('')
const savedName = ref('')
const savedPhone = ref('')
const loadingData = ref(true)
const saving = ref(false)
const justSaved = ref(false)
const saveError = ref('')
const phoneError = ref('')
const phoneEl = ref(null)
const resetBusy = ref(false)
const resetSent = ref(false)
const leaving = ref(false)

const initial = computed(() => (savedName.value || user.value?.email || '?').trim().charAt(0).toUpperCase())
const dirty = computed(() => displayName.value.trim() !== savedName.value || phone.value.trim() !== savedPhone.value)
const createdAt = computed(() => {
  const t = user.value?.metadata?.creationTime
  return t ? new Date(t).toLocaleDateString('pl-PL', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Nieznana'
})

watch(phone, () => (phoneError.value = ''))
watch([displayName, phone], () => (justSaved.value = false))

const loadUserData = async () => {
  try {
    const snap = await getDoc(doc(db, 'users', user.value.uid))
    if (snap.exists()) {
      const data = snap.data()
      savedName.value = displayName.value = data.displayName || ''
      savedPhone.value = phone.value = data.phone || ''
    }
  } catch {
    saveError.value = 'Nie udało się wczytać Twoich danych. Odśwież stronę.'
  } finally {
    loadingData.value = false
  }
}

const save = async () => {
  saveError.value = ''
  const tel = phone.value.trim()
  if (tel && !/^\+?[\d\s-]{7,20}$/.test(tel)) {
    phoneError.value = 'Podaj poprawny numer telefonu'
    phoneEl.value?.focus()
    return
  }
  saving.value = true
  try {
    await setDoc(
      doc(db, 'users', user.value.uid),
      { displayName: displayName.value.trim(), phone: tel, email: user.value.email, updatedAt: serverTimestamp() },
      { merge: true },
    )
    savedName.value = displayName.value = displayName.value.trim()
    savedPhone.value = phone.value = tel
    justSaved.value = true
  } catch {
    saveError.value = 'Nie udało się zaktualizować profilu. Spróbuj ponownie.'
  } finally {
    saving.value = false
  }
}

const sendReset = async () => {
  resetBusy.value = true
  try {
    await sendPasswordResetEmail(auth, user.value.email)
    resetSent.value = true
  } catch {
    toast.error('Nie udało się wysłać linku. Spróbuj ponownie za chwilę.')
  } finally {
    resetBusy.value = false
  }
}

const handleLogout = async () => {
  leaving.value = true
  try {
    await logout()
    router.push('/')
  } catch {
    leaving.value = false
  }
}

// The router guard waits for the session, so the user is known here
onMounted(() => user.value && loadUserData())
</script>

<style scoped>
.layout {
  display: grid;
  gap: 24px;
  align-items: start;
}
@media (min-width: 1024px) {
  .layout { grid-template-columns: 1.4fr 1fr; gap: 32px; }
}

.form {
  display: grid;
  gap: 22px;
}
.who {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 6px;
  min-width: 0;
}
.avatar {
  flex: none;
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  font-size: 30px;
  background: linear-gradient(160deg, var(--violet-hi), var(--violet));
  box-shadow: 0 10px 40px -10px rgba(126, 42, 214, 0.9);
}
.who-text {
  display: grid;
  gap: 4px;
  min-width: 0;
}
.who-name {
  font-size: 22px;
  font-weight: 600;
}
.who-mail {
  color: var(--mute);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.input[readonly] {
  color: var(--mute);
  cursor: default;
  border-style: dashed;
}
.input[readonly]:hover,
.input[readonly]:focus {
  border-color: rgba(72, 56, 109, 0.9);
  box-shadow: none;
}
.input:disabled {
  opacity: 0.6;
}
.hint {
  font-size: 13px;
  color: var(--mute);
}
.form-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-top: 4px;
}
.saved {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #8ff0c0;
  font-weight: 600;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.side {
  display: grid;
  gap: 24px;
}
.info {
  padding: clamp(22px, 3vw, 32px);
}
.side-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 16px;
}
.side-text {
  margin-bottom: 18px;
}
.info dl {
  display: grid;
}
.info dl div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 14px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.info dt {
  color: var(--mute);
}
.info dd {
  font-weight: 500;
  text-align: right;
}
</style>
