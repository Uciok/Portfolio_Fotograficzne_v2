<template>
  <div class="bk nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <!-- Hero -->
    <section class="wrap hero">
      <p class="status hud"><i></i>Zaliczka 30% po potwierdzeniu terminu</p>
      <h1 class="display bk-title" v-reveal>
        <span class="reveal-line"><span>Rezerwacja</span></span>
        <span class="reveal-line"><span class="grad">terminu</span></span>
      </h1>
      <p class="lead text-mute" v-reveal>
        Zarezerwuj swoją sesję w kilku prostych krokach. Terminy wypełniają się szybko!
      </p>
    </section>

    <section class="wrap flow">
      <!-- Done -->
      <div v-if="done" class="done glass edge" role="status">
        <svg class="tick" width="80" height="80" viewBox="0 0 72 72" aria-hidden="true">
          <circle cx="36" cy="36" r="34" />
          <path d="M22 37l10 10 19-21" />
        </svg>
        <h2 class="display done-title">Rezerwacja potwierdzona!</h2>
        <p class="done-lead">Dziękuję za rezerwację! Twoje zgłoszenie zostało zapisane.</p>
        <p class="text-mute done-text">
          Skontaktuję się z Tobą w ciągu 24h na adres <b class="text-paper">{{ done.email }}</b>, aby omówić szczegóły
          sesji. Po potwierdzeniu terminu prześlę dane do wpłaty zaliczki ({{ done.deposit }} zł), która ostatecznie
          rezerwuje termin.
        </p>
        <div class="flex flex-wrap justify-center gap-3">
          <router-link to="/" class="btn btn-v">Wróć do strony głównej</router-link>
          <button type="button" class="btn btn-g edge" @click="resetBooking">Nowa rezerwacja</button>
        </div>
      </div>

      <template v-else>
        <!-- Stepper -->
        <nav class="stepper-row" aria-label="Kroki rezerwacji">
          <ol ref="stepperEl" class="stepper glass edge" :style="{ '--p': step / (steps.length - 1) }">
            <span class="track" aria-hidden="true" :style="trackStyle"><span class="fill"></span></span>
            <li v-for="(s, i) in steps" :key="s" class="st" :class="{ on: i === step, ok: i < step }">
              <button
                type="button"
                class="st-btn"
                :disabled="i > step"
                :aria-current="i === step ? 'step' : null"
                :aria-label="`Krok ${i + 1}: ${s}${i < step ? ', gotowe' : ''}`"
                @click="goTo(i)"
              >
                <span class="dot">
                  <svg v-if="i < step" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6.5l2.2 2.2L9.5 3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  <template v-else>{{ i + 1 }}</template>
                </span>
                <span class="st-label">{{ s }}</span>
              </button>
            </li>
          </ol>
        </nav>

        <div ref="stage" class="stage">
          <Transition :name="dir > 0 ? 'fwd' : 'back'" mode="out-in">
            <!-- 1. Session type -->
            <div v-if="step === 0" key="0" class="pane">
              <h2 ref="heading" tabindex="-1" class="display pane-title">Wybierz typ sesji</h2>
              <div class="types" role="radiogroup" aria-label="Typ sesji">
                <button
                  v-for="t in types"
                  :key="t.key"
                  type="button"
                  role="radio"
                  class="type edge"
                  :aria-checked="booking.sessionType === t.key"
                  @click="selectSessionType(t.key)"
                >
                  <img :src="t.image" alt="" loading="lazy" />
                  <span class="type-shade" aria-hidden="true"></span>
                  <span class="type-body">
                    <span class="type-name display">{{ t.name }}</span>
                    <span class="type-desc">{{ t.desc }}</span>
                    <span class="type-tags">
                      <span v-for="f in t.features" :key="f">{{ f }}</span>
                    </span>
                  </span>
                </button>
              </div>
            </div>

            <!-- 2. Package -->
            <div v-else-if="step === 1" key="1" class="pane">
              <h2 ref="heading" tabindex="-1" class="display pane-title">Wybierz pakiet</h2>
              <div class="pkgs" role="radiogroup" aria-label="Pakiet">
                <button
                  v-for="pkg in availablePackages"
                  :key="pkg.id"
                  type="button"
                  role="radio"
                  class="pkg edge"
                  :class="{ hot: pkg.hot }"
                  :aria-checked="booking.package?.id === pkg.id"
                  @click="selectPackage(pkg)"
                >
                  <span class="pkg-top">
                    <span class="pkg-name">{{ pkg.name }}</span>
                    <span class="pkg-tag">{{ pkg.tag }}</span>
                  </span>
                  <span class="pkg-price">{{ pkg.price }} <small>zł</small></span>
                  <span class="pkg-sum">{{ pkg.summary }}</span>
                  <span class="pkg-list">
                    <span v-for="f in pkg.features.filter((x) => x.ok !== false)" :key="f.text">{{ f.text }}</span>
                  </span>
                  <span class="pkg-pick" aria-hidden="true">
                    {{ booking.package?.id === pkg.id ? 'Wybrany' : 'Wybierz' }}
                  </span>
                </button>
              </div>
            </div>

            <!-- 3. Date and time -->
            <div v-else-if="step === 2" key="2" class="pane">
              <h2 ref="heading" tabindex="-1" class="display pane-title">Wybierz datę i godzinę</h2>

              <div v-if="quickDateSuggestions.length" class="quick">
                <p class="hud quick-label">Najbliższe wolne terminy</p>
                <div class="quick-list">
                  <button
                    v-for="d in quickDateSuggestions"
                    :key="d.toISOString()"
                    type="button"
                    class="chip"
                    :aria-pressed="isDateSelected(d)"
                    @click="selectQuickDate(d)"
                  >
                    {{ shortDate(d) }}
                  </button>
                </div>
              </div>

              <div class="when">
                <div class="cal glass edge">
                  <div class="cal-head">
                    <button type="button" class="icon" aria-label="Poprzedni miesiąc" :disabled="isCurrentMonth" @click="changeMonth(-1)">
                      <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M11 4L6 9l5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </button>
                    <p class="cal-month" aria-live="polite">{{ currentMonthName }} {{ currentYear }}</p>
                    <button type="button" class="icon" aria-label="Następny miesiąc" @click="changeMonth(1)">
                      <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M7 4l5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </button>
                  </div>
                  <div class="cal-grid">
                    <span v-for="d in weekdays" :key="d" class="wd hud" aria-hidden="true">{{ d }}</span>
                    <template v-for="(date, idx) in calendarDays" :key="date ? toDateStr(date) : 'e' + idx">
                      <span v-if="!date" class="day empty" aria-hidden="true"></span>
                      <button
                        v-else
                        type="button"
                        class="day"
                        :class="{ sel: isDateSelected(date), today: isToday(date) }"
                        :disabled="!isDateAvailable(date)"
                        :aria-pressed="isDateSelected(date)"
                        :aria-label="formatDate(date) + (isDateAvailable(date) ? '' : ', niedostępny')"
                        @click="selectDate(date)"
                      >
                        {{ date.getDate() }}
                      </button>
                    </template>
                  </div>
                  <ul class="legend" aria-hidden="true">
                    <li><i class="lg-sel"></i>Data wybrana</li>
                    <li><i class="lg-free"></i>Termin dostępny</li>
                    <li><i class="lg-off"></i>Termin zajęty</li>
                  </ul>
                </div>

                <div class="times glass edge">
                  <p class="times-title">{{ booking.date ? formatDate(booking.date) : 'Wybierz godzinę' }}</p>
                  <p v-if="!booking.date" class="text-mute">Najpierw wybierz datę z kalendarza.</p>
                  <div v-else class="time-grid" role="radiogroup" aria-label="Godzina">
                    <button
                      v-for="time in availableTimes"
                      :key="time"
                      type="button"
                      role="radio"
                      class="time"
                      :aria-checked="booking.time === time"
                      :disabled="!isTimeAvailable(time)"
                      @click="selectTime(time)"
                    >
                      {{ time }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 4. Details -->
            <div v-else-if="step === 3" key="3" class="pane">
              <h2 ref="heading" tabindex="-1" class="display pane-title">Twoje dane</h2>
              <div class="form glass edge">
                <div class="row2">
                  <div class="field">
                    <label for="bk-name" class="label">Imię i nazwisko<span class="req" aria-hidden="true">*</span></label>
                    <input id="bk-name" ref="f_name" v-model="booking.name" class="input" type="text" autocomplete="name" placeholder="Jan Kowalski"
                      :aria-invalid="!!errors.name" :aria-describedby="errors.name ? 'bk-name-err' : null"
                      @blur="onBlur('name', $event)" @input="errors.name && validateField('name')" />
                    <p v-if="errors.name" id="bk-name-err" class="field-error">{{ errors.name }}</p>
                  </div>
                  <div class="field">
                    <label for="bk-email" class="label">Email<span class="req" aria-hidden="true">*</span></label>
                    <input id="bk-email" ref="f_email" v-model="booking.email" class="input" type="email" autocomplete="email" placeholder="jan@example.com"
                      :aria-invalid="!!errors.email" :aria-describedby="errors.email ? 'bk-email-err' : null"
                      @blur="onBlur('email', $event)" @input="errors.email && validateField('email')" />
                    <p v-if="errors.email" id="bk-email-err" class="field-error">{{ errors.email }}</p>
                  </div>
                  <div class="field">
                    <label for="bk-phone" class="label">Telefon<span class="req" aria-hidden="true">*</span></label>
                    <input id="bk-phone" ref="f_phone" v-model="booking.phone" class="input" type="tel" autocomplete="tel" placeholder="+48 123 456 789"
                      :aria-invalid="!!errors.phone" :aria-describedby="errors.phone ? 'bk-phone-err' : null"
                      @blur="onBlur('phone', $event)" @input="errors.phone && validateField('phone')" />
                    <p v-if="errors.phone" id="bk-phone-err" class="field-error">{{ errors.phone }}</p>
                  </div>
                  <div v-if="booking.sessionType === 'motoryzacja'" class="field">
                    <label for="bk-car" class="label">Marka i model auta<span class="req" aria-hidden="true">*</span></label>
                    <input id="bk-car" ref="f_carModel" v-model="booking.carModel" class="input" type="text" placeholder="BMW M3 2020"
                      :aria-invalid="!!errors.carModel" :aria-describedby="errors.carModel ? 'bk-car-err' : null"
                      @blur="onBlur('carModel', $event)" @input="errors.carModel && validateField('carModel')" />
                    <p v-if="errors.carModel" id="bk-car-err" class="field-error">{{ errors.carModel }}</p>
                  </div>
                </div>
                <div class="field">
                  <label for="bk-location" class="label">Lokalizacja sesji<span class="req" aria-hidden="true">*</span></label>
                  <input id="bk-location" ref="f_location" v-model="booking.location" class="input" type="text" placeholder="np. Warszawa, Stare Miasto"
                    :aria-invalid="!!errors.location" :aria-describedby="errors.location ? 'bk-location-err' : null"
                    @blur="onBlur('location', $event)" @input="errors.location && validateField('location')" />
                  <p v-if="errors.location" id="bk-location-err" class="field-error">{{ errors.location }}</p>
                </div>
                <div class="field">
                  <label for="bk-notes" class="label">Dodatkowe informacje<span class="opt">opcjonalnie</span></label>
                  <textarea id="bk-notes" v-model="booking.notes" class="input" rows="4"
                    placeholder="Opisz swoją wizję sesji, preferencje dotyczące stylu, itp."></textarea>
                </div>
                <div class="field">
                  <label class="check">
                    <input ref="f_agreedToTerms" v-model="booking.agreedToTerms" type="checkbox"
                      :aria-invalid="!!errors.agreedToTerms" :aria-describedby="errors.agreedToTerms ? 'bk-terms-err' : null"
                      @change="validateField('agreedToTerms')" />
                    <span class="box" aria-hidden="true"></span>
                    <span>
                      Akceptuję <router-link to="/terms" class="ln">regulamin</router-link> i
                      <router-link to="/privacy" class="ln">politykę prywatności</router-link>. Zgadzam się na przetwarzanie moich danych osobowych.
                    </span>
                  </label>
                  <p v-if="errors.agreedToTerms" id="bk-terms-err" class="field-error">{{ errors.agreedToTerms }}</p>
                </div>
              </div>
            </div>

            <!-- 5. Summary -->
            <div v-else key="4" class="pane">
              <h2 ref="heading" tabindex="-1" class="display pane-title">Podsumowanie rezerwacji</h2>
              <div class="sum">
                <dl class="sum-list glass edge">
                  <div class="sum-row">
                    <dt class="hud">Pakiet</dt>
                    <dd>
                      <b>{{ typeName }} {{ booking.package?.name }}</b>
                      <span class="text-mute">{{ booking.package?.summary }}</span>
                    </dd>
                    <button type="button" class="edit" @click="goTo(1)">Zmień</button>
                  </div>
                  <div class="sum-row">
                    <dt class="hud">Termin</dt>
                    <dd><b>{{ formatDate(booking.date) }}</b><span class="text-mute">godz. {{ booking.time }}</span></dd>
                    <button type="button" class="edit" @click="goTo(2)">Zmień</button>
                  </div>
                  <div class="sum-row">
                    <dt class="hud">Twoje dane</dt>
                    <dd>
                      <b>{{ booking.name }}</b>
                      <span class="text-mute">{{ booking.email }}, {{ booking.phone }}</span>
                      <span v-if="booking.carModel" class="text-mute">Auto: {{ booking.carModel }}</span>
                      <span class="text-mute">Lokalizacja: {{ booking.location }}</span>
                    </dd>
                    <button type="button" class="edit" @click="goTo(3)">Zmień</button>
                  </div>
                </dl>

                <div class="pay glass edge">
                  <p class="hud pay-label">Płatność</p>
                  <div class="pay-row"><span class="text-mute">Cena pakietu</span><span>{{ booking.package?.price }} zł</span></div>
                  <div class="pay-row"><span class="text-mute">Zaliczka (30%)</span><span>{{ calculateDeposit() }} zł</span></div>
                  <div class="pay-total"><span>Zaliczka</span><strong>{{ calculateDeposit() }} zł</strong></div>
                  <p class="text-mute pay-note">
                    Zaliczka płatna przelewem po potwierdzeniu terminu. Dane do wpłaty otrzymasz w wiadomości zwrotnej.
                    Pozostała kwota ({{ booking.package?.price - calculateDeposit() }} zł) płatna po sesji.
                  </p>
                </div>
              </div>
            </div>
          </Transition>

          <p v-if="submitError" class="alert" role="alert">{{ submitError }}</p>

          <!-- Navigation -->
          <div class="nav-row">
            <button v-if="step > 0" type="button" class="btn btn-g edge" @click="prevStep">Wstecz</button>
            <span v-else></span>
            <button v-if="step < 4" type="button" class="btn btn-v" :disabled="!canProceed" @click="nextStep">Dalej</button>
            <button v-else type="button" class="btn btn-v" :disabled="isSubmitting" @click="submitBooking">
              <span v-if="isSubmitting" class="spin" aria-hidden="true"></span>
              {{ isSubmitting ? 'Zapisywanie...' : 'Potwierdź rezerwację' }}
            </button>
          </div>
        </div>
      </template>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { db, auth } from '../firebase/config'
import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore'
import { packages } from '../data/packages'
import { byId } from '../data/work'
import { portraits } from '../data/portraits'
import { useAuth } from '../composables/useAuth'

const route = useRoute()
const { user } = useAuth()

const steps = ['Typ sesji', 'Pakiet', 'Data i czas', 'Dane', 'Podsumowanie']

// Stored values stay 'motoryzacja' / 'portret' (existing bookings use them)
const types = [
  {
    key: 'motoryzacja',
    name: 'Motoryzacja',
    desc: 'Sesje fotograficzne samochodów. Dynamika, detale, charakterystyka.',
    features: ['Sesje outdoor', 'Ujęcia dynamiczne', 'Video opcjonalne'],
    image: byId('dsc02291').src,
    pkgKey: 'moto',
  },
  {
    key: 'portret',
    name: 'Portret',
    desc: 'Sesje portretowe i lifestylowe. Studio lub plener.',
    features: ['Studio lub plener', 'Profesjonalny retusz', 'Zmiana stylizacji'],
    image: portraits[0].src,
    pkgKey: 'portrait',
  },
]

const emptyBooking = () => ({
  sessionType: null,
  package: null,
  date: null,
  time: null,
  name: '',
  email: user.value?.email || '',
  phone: '',
  carModel: '',
  location: '',
  notes: '',
  agreedToTerms: false,
})
const booking = reactive(emptyBooking())
const errors = reactive({})
const step = ref(0)
const dir = ref(1)
const isSubmitting = ref(false)
const submitError = ref(null)
const done = ref(null)

const typeName = computed(() => types.find((t) => t.key === booking.sessionType)?.name || '')

const availableTimes = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00']
// 'YYYY-MM-DD' -> taken times
const bookedSlots = ref({})

const availablePackages = computed(() => {
  const t = types.find((x) => x.key === booking.sessionType)
  return t ? packages[t.pkgKey] : []
})

// ===== Booked slots =====
const fetchBookedSlots = async () => {
  try {
    const snapshot = await getDocs(collection(db, 'bookings'))
    const slots = {}
    snapshot.forEach((doc) => {
      const data = doc.data()
      if (data.date && data.time) {
        if (!slots[data.date]) slots[data.date] = []
        slots[data.date].push(data.time)
      }
    })
    bookedSlots.value = slots
  } catch {
    // Don't block the form; a clash is caught again before saving
  }
}

// ===== Calendar =====
const now = new Date()
const currentMonth = ref(now.getMonth())
const currentYear = ref(now.getFullYear())
const months = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień']
const weekdays = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd']
const currentMonthName = computed(() => months[currentMonth.value])
const isCurrentMonth = computed(() => currentMonth.value === now.getMonth() && currentYear.value === now.getFullYear())

const calendarDays = computed(() => {
  const first = new Date(currentYear.value, currentMonth.value, 1)
  const last = new Date(currentYear.value, currentMonth.value + 1, 0)
  const days = []
  const startDay = first.getDay() === 0 ? 6 : first.getDay() - 1
  for (let i = 0; i < startDay; i++) days.push(null)
  for (let i = 1; i <= last.getDate(); i++) days.push(new Date(currentYear.value, currentMonth.value, i))
  return days
})

const changeMonth = (d) => {
  currentMonth.value += d
  if (currentMonth.value > 11) {
    currentMonth.value = 0
    currentYear.value++
  } else if (currentMonth.value < 0) {
    currentMonth.value = 11
    currentYear.value--
  }
}

// Local YYYY-MM-DD (toISOString would shift the day across time zones)
const toDateStr = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const isToday = (date) => date.toDateString() === new Date().toDateString()

const isDateAvailable = (date) => {
  if (!date) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (date < today) return false
  if (date.getDay() === 0) return false // Sundays off
  const taken = bookedSlots.value[toDateStr(date)] || []
  return taken.length < availableTimes.length
}
const isDateSelected = (date) => !!date && !!booking.date && date.toDateString() === booking.date.toDateString()

const isTimeAvailable = (time) => {
  if (!booking.date) return false
  const taken = bookedSlots.value[toDateStr(booking.date)] || []
  return !taken.includes(time)
}

const selectDate = (date) => {
  if (!isDateAvailable(date)) return
  booking.date = date
  if (booking.time && !isTimeAvailable(booking.time)) booking.time = null
}
const selectQuickDate = (date) => {
  currentMonth.value = date.getMonth()
  currentYear.value = date.getFullYear()
  selectDate(date)
}
const selectTime = (time) => {
  if (isTimeAvailable(time)) booking.time = time
}

const quickDateSuggestions = computed(() => {
  const out = []
  const today = new Date()
  for (let i = 1; out.length < 3 && i <= 30; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() + i)
    d.setHours(0, 0, 0, 0)
    if (isDateAvailable(d)) out.push(d)
  }
  return out
})

const monthsGen = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']
const dayNames = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota']
const formatDate = (date) =>
  date ? `${dayNames[date.getDay()]}, ${date.getDate()} ${monthsGen[date.getMonth()]} ${date.getFullYear()}` : ''
const shortDate = (date) => `${dayNames[date.getDay()].slice(0, 3)}, ${date.getDate()} ${monthsGen[date.getMonth()]}`

const calculateDeposit = () => Math.round(booking.package?.price * 0.3) || 0

// ===== Validation =====
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phoneRegex = /^(\+48[\s-]?)?\d{3}[\s-]?\d{3}[\s-]?\d{3}$/

const validateField = (field) => {
  const v = booking
  switch (field) {
    case 'name':
      if (!v.name.trim()) errors.name = 'Imię i nazwisko jest wymagane'
      else if (v.name.trim().length < 3) errors.name = 'Podaj pełne imię i nazwisko'
      else delete errors.name
      break
    case 'email':
      if (!v.email.trim()) errors.email = 'Adres email jest wymagany'
      else if (!emailRegex.test(v.email.trim())) errors.email = 'Podaj poprawny adres email'
      else delete errors.email
      break
    case 'phone':
      if (!v.phone.trim()) errors.phone = 'Numer telefonu jest wymagany'
      else if (!phoneRegex.test(v.phone.trim())) errors.phone = 'Podaj poprawny numer telefonu (9 cyfr, np. +48 123 456 789)'
      else delete errors.phone
      break
    case 'carModel':
      if (v.sessionType === 'motoryzacja' && !v.carModel.trim()) errors.carModel = 'Podaj markę i model auta'
      else delete errors.carModel
      break
    case 'location':
      if (!v.location.trim()) errors.location = 'Lokalizacja sesji jest wymagana'
      else delete errors.location
      break
    case 'agreedToTerms':
      if (!v.agreedToTerms) errors.agreedToTerms = 'Musisz zaakceptować regulamin i politykę prywatności'
      else delete errors.agreedToTerms
      break
  }
}
// Leaving a field for the "Dalej" button: let the button validate instead,
// so an error appearing doesn't move it away mid-click.
const onBlur = (field, e) => {
  if (e.relatedTarget?.classList?.contains('btn-v')) return
  validateField(field)
}

// Template refs for focusing the first invalid field
const f_name = ref(null)
const f_email = ref(null)
const f_phone = ref(null)
const f_carModel = ref(null)
const f_location = ref(null)
const f_agreedToTerms = ref(null)
const fieldRefs = { name: f_name, email: f_email, phone: f_phone, carModel: f_carModel, location: f_location, agreedToTerms: f_agreedToTerms }
const detailFields = Object.keys(fieldRefs)

const validateDetails = () => {
  detailFields.forEach(validateField)
  const bad = detailFields.find((f) => errors[f])
  if (bad) nextTick(() => fieldRefs[bad].value?.focus())
  return !bad
}

// ===== Steps =====
const canProceed = computed(() => {
  if (step.value === 0) return !!booking.sessionType
  if (step.value === 1) return !!booking.package
  if (step.value === 2) return !!booking.date && !!booking.time
  return true
})

// The progress line runs from the first to the last dot (labels are wider
// than the dots, so the dots aren't at the very edges)
const stepperEl = ref(null)
const trackStyle = ref({})
const placeTrack = () => {
  const ol = stepperEl.value
  if (!ol) return
  const dots = ol.querySelectorAll('.dot')
  const box = ol.getBoundingClientRect()
  const a = dots[0].getBoundingClientRect()
  const b = dots[dots.length - 1].getBoundingClientRect()
  trackStyle.value = {
    left: `${a.left + a.width / 2 - box.left}px`,
    width: `${b.left + b.width / 2 - (a.left + a.width / 2)}px`,
    top: `${a.top + a.height / 2 - box.top - 1}px`,
  }
}
let ro
watch(stepperEl, (el) => {
  ro?.disconnect()
  if (!el) return
  ro = new ResizeObserver(placeTrack)
  ro.observe(el)
  nextTick(placeTrack)
})
// Label visibility changes with the step on phones
watch(() => step.value, () => nextTick(placeTrack))
onBeforeUnmount(() => ro?.disconnect())

const stage = ref(null)
const heading = ref(null)
const show = async (i) => {
  dir.value = i > step.value ? 1 : -1
  step.value = i
  // Bring the step into view and move focus to its heading
  const top = stage.value.getBoundingClientRect().top + window.scrollY - 190
  if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' })
  await nextTick()
  setTimeout(() => heading.value?.focus({ preventScroll: true }), 380)
}

const goTo = (i) => {
  if (i < step.value) {
    submitError.value = null
    show(i)
  }
}
const nextStep = () => {
  if (step.value === 3 && !validateDetails()) return
  if (canProceed.value && step.value < steps.length - 1) {
    submitError.value = null
    show(step.value + 1)
  }
}
const prevStep = () => {
  if (step.value > 0) {
    submitError.value = null
    show(step.value - 1)
  }
}

let autoAdvance
const selectSessionType = (type) => {
  if (booking.sessionType !== type) booking.package = null
  booking.sessionType = type
  clearTimeout(autoAdvance)
  autoAdvance = setTimeout(nextStep, 320)
}
const selectPackage = (pkg) => {
  booking.package = pkg
  clearTimeout(autoAdvance)
  autoAdvance = setTimeout(nextStep, 320)
}

// ===== Save =====
const submitBooking = async () => {
  if (!validateDetails()) {
    show(3)
    return
  }
  isSubmitting.value = true
  submitError.value = null
  try {
    // Check the slot wasn't taken in the meantime
    await fetchBookedSlots()
    if (!isTimeAvailable(booking.time)) {
      booking.time = null
      await show(2)
      submitError.value = 'Ten termin został właśnie zarezerwowany przez kogoś innego. Wybierz inną godzinę.'
      return
    }
    await addDoc(collection(db, 'bookings'), {
      sessionType: booking.sessionType,
      packageId: booking.package.id,
      packageName: booking.package.name,
      packagePrice: booking.package.price,
      deposit: calculateDeposit(),
      date: toDateStr(booking.date),
      dateFormatted: formatDate(booking.date),
      time: booking.time,
      name: booking.name.trim(),
      email: booking.email.trim(),
      phone: booking.phone.trim(),
      carModel: booking.carModel.trim() || null,
      location: booking.location.trim(),
      notes: booking.notes.trim() || null,
      userId: auth.currentUser ? auth.currentUser.uid : null,
      status: 'pending',
      createdAt: serverTimestamp(),
    })
    done.value = { email: booking.email.trim(), deposit: calculateDeposit() }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch {
    submitError.value = 'Nie udało się zapisać rezerwacji. Spróbuj ponownie za chwilę.'
  } finally {
    isSubmitting.value = false
  }
}

const resetBooking = () => {
  Object.assign(booking, emptyBooking())
  Object.keys(errors).forEach((k) => delete errors[k])
  submitError.value = null
  done.value = null
  step.value = 0
  fetchBookedSlots()
}

// Fill the email once the signed-in user is known
watch(user, (u) => {
  if (u?.email && !booking.email) booking.email = u.email
})

onMounted(() => {
  fetchBookedSlots()
  // /booking?pakiet=moto-standard (from the package cards) skips to the date
  const id = route.query.pakiet
  for (const t of types) {
    const pkg = packages[t.pkgKey].find((p) => p.id === id)
    if (pkg) {
      booking.sessionType = t.key
      booking.package = pkg
      step.value = 2
    }
  }
})
</script>

<style scoped>
.bk {
  position: relative;
  z-index: 1; /* sits above the old global body::before glow */
  background: var(--night);
  padding-bottom: 150px;
  overflow-x: clip; /* clip, not hidden, so the sticky stepper still sticks */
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
.bk-title {
  font-size: clamp(36px, 8.4vw, 124px);
}
@media (min-width: 1024px) {
  .bk-title .reveal-line:nth-child(2) { padding-left: clamp(40px, 12vw, 200px); }
}
.lead {
  max-width: 460px;
  margin: 28px 0 0 auto;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.8s 0.3s, transform 0.8s var(--ease-out) 0.3s;
}
.lead.revealed {
  opacity: 1;
  transform: none;
}

.flow {
  padding-top: clamp(56px, 7vw, 96px);
}

/* Stepper */
.stepper-row {
  position: sticky;
  top: 92px;
  z-index: 20;
  margin-bottom: 40px;
}
.stepper {
  --p: 0;
  --pad: clamp(14px, 3vw, 28px);
  position: relative;
  display: flex;
  justify-content: space-between;
  margin: 0;
  padding: 14px var(--pad);
  list-style: none;
  border-radius: 999px;
  box-shadow: 0 18px 50px -20px rgba(0, 0, 0, 0.8);
}
.track {
  position: absolute;
  height: 2px;
  background: rgba(72, 56, 109, 0.8);
  border-radius: 2px;
}
.fill {
  position: absolute;
  inset: 0;
  transform-origin: left;
  transform: scaleX(var(--p));
  background: linear-gradient(90deg, var(--lilac2), var(--lilac));
  box-shadow: 0 0 12px rgba(192, 126, 255, 0.8);
  transition: transform 0.6s var(--ease-out);
}
.st {
  position: relative;
  z-index: 1;
}
.st-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.st-btn:disabled {
  cursor: default;
}
.dot {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 14px;
  color: var(--mute);
  background: #0c0a34;
  border: 1px solid rgba(72, 56, 109, 0.9);
  transition: background-color 0.4s, color 0.4s, box-shadow 0.4s, transform 0.4s var(--ease-out);
}
.st.ok .dot {
  color: #fff;
  border-color: transparent;
  background: var(--violet);
}
.st.on .dot {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 0 5px rgba(126, 42, 214, 0.25), 0 0 20px rgba(192, 126, 255, 0.7);
  transform: scale(1.08);
}
.st.ok .st-btn:hover .dot {
  box-shadow: 0 0 16px rgba(192, 126, 255, 0.7);
}
.st-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--mute);
  white-space: nowrap;
}
.st.on .st-label,
.st.ok .st-label {
  color: var(--paper);
}
@media (max-width: 700px) {
  .stepper { border-radius: 28px; }
  .st-label { display: none; }
  .st.on .st-label { display: block; }
}

/* Steps */
.stage {
  position: relative;
}
.pane-title {
  font-size: clamp(28px, 4vw, 52px);
  margin-bottom: 28px;
  outline: none;
}
.fwd-enter-active, .fwd-leave-active, .back-enter-active, .back-leave-active {
  transition: opacity 0.25s, transform 0.35s var(--ease-out);
}
.fwd-enter-from, .back-leave-to { opacity: 0; transform: translateX(36px); }
.fwd-leave-to, .back-enter-from { opacity: 0; transform: translateX(-36px); }

/* 1. Types */
.types {
  display: grid;
  gap: 18px;
}
@media (min-width: 760px) {
  .types { grid-template-columns: 1fr 1fr; }
}
.type {
  position: relative;
  display: block;
  width: 100%;
  min-height: 380px;
  border-radius: 28px;
  overflow: hidden;
  text-align: left;
  background: #0a0830;
  transition: box-shadow 0.4s, transform 0.4s var(--ease-out);
}
.type img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 1.2s var(--ease-out);
}
.type:hover img {
  transform: scale(1.05);
}
.type:hover {
  transform: translateY(-4px);
  box-shadow: 0 30px 80px -30px rgba(126, 42, 214, 0.9);
}
.type[aria-checked="true"] {
  box-shadow: 0 0 0 2px var(--lilac2), 0 30px 80px -30px rgba(126, 42, 214, 0.9);
}
.type-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 38, 0.1), rgba(0, 0, 38, 0.35) 40%, rgba(0, 0, 38, 0.92));
}
.type-body {
  position: absolute;
  left: 28px;
  right: 28px;
  bottom: 26px;
  display: grid;
  gap: 10px;
}
.type-name {
  font-size: clamp(30px, 3.4vw, 44px);
  color: #fff;
}
.type-desc {
  color: rgba(247, 252, 255, 0.82);
  max-width: 400px;
}
.type-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.type-tags span {
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(0, 0, 38, 0.45);
  color: #fff;
}

/* 2. Packages */
.pkgs {
  display: grid;
  gap: 18px;
}
@media (min-width: 900px) {
  .pkgs { grid-template-columns: repeat(3, 1fr); }
}
.pkg {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 28px;
  border-radius: 24px;
  text-align: left;
  background: linear-gradient(160deg, rgba(33, 25, 69, 0.9), rgba(10, 8, 48, 0.6));
  transition: box-shadow 0.4s, transform 0.4s var(--ease-out);
}
.pkg.hot {
  background: linear-gradient(160deg, rgba(70, 36, 130, 0.85), rgba(20, 12, 70, 0.7));
}
.pkg:hover {
  transform: translateY(-4px);
  box-shadow: 0 30px 80px -30px rgba(126, 42, 214, 0.9);
}
.pkg[aria-checked="true"] {
  box-shadow: 0 0 0 2px var(--lilac2), 0 30px 80px -30px rgba(126, 42, 214, 0.9);
}
.pkg-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.pkg-name {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 22px;
}
.pkg-tag {
  font-size: 12px;
  color: var(--lilac);
  border: 1px solid rgba(251, 176, 255, 0.35);
  border-radius: 999px;
  padding: 3px 10px;
  white-space: nowrap;
}
.pkg-price {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  font-size: 48px;
  line-height: 1.1;
  margin-top: 8px;
}
.pkg-price small {
  font-size: 18px;
  color: var(--mute);
}
.pkg-sum {
  color: var(--mute);
}
.pkg-list {
  display: grid;
  margin: 14px 0 18px;
  color: var(--mute);
  font-size: 15px;
}
.pkg-list span {
  padding: 8px 0;
  border-top: 1px solid rgba(72, 56, 109, 0.6);
}
.pkg-pick {
  margin-top: auto;
  text-align: center;
  padding: 12px;
  border-radius: 999px;
  font-weight: 600;
  border: 1px solid rgba(192, 126, 255, 0.4);
  transition: background-color 0.3s, color 0.3s;
}
.pkg[aria-checked="true"] .pkg-pick {
  border-color: transparent;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  color: #fff;
}

/* 3. Date and time */
.quick {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
  margin-bottom: 20px;
}
.quick-label {
  color: var(--lilac2);
}
.quick-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.chip {
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid rgba(72, 56, 109, 0.9);
  font-size: 14px;
  font-weight: 600;
  color: var(--paper);
  transition: border-color 0.25s, background-color 0.25s, box-shadow 0.25s;
}
.chip:hover {
  border-color: rgba(192, 126, 255, 0.6);
}
.chip[aria-pressed="true"] {
  border-color: transparent;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 16px rgba(126, 42, 214, 0.6);
}
.when {
  display: grid;
  gap: 18px;
}
@media (min-width: 960px) {
  .when { grid-template-columns: 1.3fr 1fr; align-items: start; }
}
.cal,
.times {
  border-radius: 28px;
  padding: clamp(16px, 2.6vw, 28px);
}
.cal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.cal-month {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 18px;
}
.icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.14);
  transition: background-color 0.3s, opacity 0.3s;
}
.icon:hover:not(:disabled) {
  background: rgba(126, 42, 214, 0.45);
}
.icon:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}
.wd {
  text-align: center;
  padding: 6px 0;
}
.day {
  height: clamp(40px, 4.6vw, 54px);
  border-radius: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--paper);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid transparent;
  transition: background-color 0.2s, border-color 0.2s, box-shadow 0.2s, transform 0.2s;
}
.day:hover:not(:disabled) {
  border-color: rgba(192, 126, 255, 0.6);
  transform: translateY(-1px);
}
.day.today {
  border-color: rgba(92, 255, 176, 0.5);
}
.day.sel {
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 18px rgba(126, 42, 214, 0.7);
  color: #fff;
}
.day:disabled {
  background: transparent;
  color: rgba(169, 166, 201, 0.3);
  cursor: not-allowed;
}
.day.empty {
  background: none;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
  font-size: 13px;
  color: var(--mute);
}
.legend li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.legend i {
  width: 12px;
  height: 12px;
  border-radius: 4px;
}
.lg-sel { background: var(--violet); }
.lg-free { background: rgba(255, 255, 255, 0.12); }
.lg-off { border: 1px solid rgba(169, 166, 201, 0.3); }
.times-title {
  font-weight: 600;
  margin-bottom: 14px;
}
.time-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
  gap: 8px;
}
.time {
  padding: 12px 0;
  border-radius: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  border: 1px solid rgba(72, 56, 109, 0.9);
  transition: border-color 0.2s, background-color 0.2s, box-shadow 0.2s;
}
.time:hover:not(:disabled) {
  border-color: rgba(192, 126, 255, 0.6);
}
.time[aria-checked="true"] {
  border-color: transparent;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 16px rgba(126, 42, 214, 0.6);
}
.time:disabled {
  color: rgba(169, 166, 201, 0.35);
  text-decoration: line-through;
  cursor: not-allowed;
}

/* 4. Details */
.form {
  display: grid;
  gap: 22px;
  border-radius: 32px;
  padding: clamp(20px, 4vw, 40px);
}
.row2 {
  display: grid;
  gap: 22px;
  align-items: start;
}
@media (min-width: 680px) {
  .row2 { grid-template-columns: 1fr 1fr; }
}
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
.ln {
  color: var(--lilac);
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* 5. Summary */
.sum {
  display: grid;
  gap: 18px;
}
@media (min-width: 960px) {
  .sum { grid-template-columns: 1.4fr 1fr; align-items: start; }
}
.sum-list {
  margin: 0;
  border-radius: 28px;
  padding: 8px clamp(18px, 3vw, 30px);
}
.sum-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 6px 16px;
  padding: 20px 0;
  border-bottom: 1px solid rgba(72, 56, 109, 0.6);
}
.sum-row:last-child {
  border-bottom: 0;
}
.sum-row dt {
  grid-column: 1 / -1;
  color: var(--lilac2);
}
.sum-row dd {
  margin: 0;
  display: grid;
  gap: 2px;
}
.sum-row dd b {
  font-weight: 600;
  font-size: 18px;
}
.edit {
  align-self: start;
  font-size: 14px;
  font-weight: 600;
  color: var(--lilac);
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid rgba(251, 176, 255, 0.35);
  transition: background-color 0.3s, color 0.3s;
}
.edit:hover {
  background: rgba(126, 42, 214, 0.35);
  color: #fff;
}
.pay {
  border-radius: 28px;
  padding: clamp(20px, 3vw, 30px);
  background: radial-gradient(500px 240px at 100% 0%, rgba(126, 42, 214, 0.3), transparent 70%), var(--glass);
}
.pay-label {
  color: var(--lilac2);
  margin-bottom: 12px;
}
.pay-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-variant-numeric: tabular-nums;
}
.pay-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: 10px;
  padding-top: 14px;
  border-top: 1px solid rgba(72, 56, 109, 0.6);
}
.pay-total strong {
  font-variation-settings: "wdth" 125;
  font-weight: 600;
  font-size: 36px;
}
.pay-note {
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.6;
}

/* Navigation */
.alert {
  margin-top: 22px;
  padding: 14px 18px;
  border-radius: 16px;
  border: 1px solid rgba(255, 107, 139, 0.4);
  background: rgba(255, 107, 139, 0.1);
  color: #ffb3c3;
}
.nav-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 32px;
}
.nav-row .btn {
  min-width: 140px;
  gap: 10px;
}
.nav-row .btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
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

/* Done */
.done {
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 14px;
  max-width: 760px;
  margin: 0 auto;
  border-radius: 36px;
  padding: clamp(32px, 6vw, 64px);
}
.done-title {
  font-size: clamp(30px, 4vw, 52px);
}
.done-lead {
  font-size: 18px;
}
.done-text {
  max-width: 560px;
  margin-bottom: 14px;
  line-height: 1.6;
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

@media (prefers-reduced-motion: reduce) {
  .lead { opacity: 1; transform: none; }
  .tick circle, .tick path { stroke-dashoffset: 0; animation: none; }
  .fwd-enter-active, .fwd-leave-active, .back-enter-active, .back-leave-active { transition: none; }
}
</style>
