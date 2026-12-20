<template>
  <div class="acc nova">
    <div class="ambient" aria-hidden="true">
      <div class="grid-bg"></div><div class="spot spot-l"></div><div class="spot spot-r"></div><div class="beam"></div>
    </div>

    <AccountHero
      :title="gallery?.title || (loading ? 'Galeria' : 'Galeria niedostępna')"
      :back="{ to: '/galleries', label: 'Moje galerie' }"
    >
      <template v-if="gallery" #lead>
        <span class="lead-meta">{{ photoCount }}<template v-if="gallery.createdAt">, {{ formatDate(gallery.createdAt) }}</template></span>
        <span v-if="gallery.description" class="lead-desc">{{ gallery.description }}</span>
      </template>
      <template v-if="photos.length" #actions>
        <button type="button" class="btn btn-v" :disabled="zipping" @click="downloadAll">
          <span v-if="zipping" class="acc-spin" aria-hidden="true"></span>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 4v12" /><path d="M6 10l6 6 6-6" /><path d="M4 20h16" />
          </svg>
          <span>{{ zipping ? `Pakowanie ${zipDone}/${photos.length}` : `Pobierz wszystkie (${photos.length})` }}</span>
        </button>
      </template>
    </AccountHero>

    <section class="acc-wrap acc-body" aria-live="polite">
      <div v-if="loading" class="masonry" aria-label="Wczytywanie zdjęć">
        <div v-for="n in 6" :key="n" class="acc-skel sk" :style="{ aspectRatio: n % 3 ? '4 / 3' : '3 / 4' }"></div>
      </div>

      <div v-else-if="error" class="acc-panel glass edge acc-empty">
        <p class="acc-empty-title">{{ error }}</p>
        <p class="text-mute">Sprawdź, czy jesteś zalogowany na właściwe konto, albo napisz do mnie.</p>
        <div class="acc-actions-row">
          <router-link to="/galleries" class="btn btn-v">Moje galerie</router-link>
          <router-link to="/contact" class="btn btn-g edge">Skontaktuj się</router-link>
        </div>
      </div>

      <div v-else-if="!photos.length" class="acc-panel glass edge acc-empty">
        <p class="acc-empty-title">Zdjęcia są jeszcze w obróbce</p>
        <p class="text-mute">Pojawią się tutaj, gdy tylko będą gotowe.</p>
      </div>

      <ul v-else class="masonry" role="list">
        <li v-for="(p, i) in photos" :key="p.id" class="tile">
          <button type="button" class="open" :aria-label="`Powiększ zdjęcie ${i + 1}: ${p.label}`" @click="open = i">
            <img :src="p.src" alt="" loading="lazy" decoding="async" />
          </button>
          <button
            type="button"
            class="dl"
            :aria-label="`Pobierz ${p.label}`"
            :disabled="saving === p.id"
            @click="downloadOne(p)"
          >
            <span v-if="saving === p.id" class="acc-spin" aria-hidden="true"></span>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 4v12" /><path d="M6 10l6 6 6-6" /><path d="M4 20h16" />
            </svg>
          </button>
        </li>
      </ul>
    </section>

    <Lightbox v-model:index="open" :items="photos" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from '../composables/useAuth'
import AccountHero from '../components/AccountHero.vue'
import Lightbox from '../components/Lightbox.vue'

const route = useRoute()
const toast = useToast()
const { user } = useAuth()

const gallery = ref(null)
const loading = ref(true)
const error = ref('')
const open = ref(null)
const saving = ref(null)
const zipping = ref(false)
const zipDone = ref(0)

// Shape the stored photos for the grid and the Lightbox
const photos = computed(() =>
  (gallery.value?.photos || [])
    .filter((p) => p?.url)
    .map((p, i) => ({
      id: p.id || `p${i}`,
      src: p.url,
      filename: p.filename || `zdjecie-${i + 1}.jpg`,
      title: gallery.value.title,
      label: p.filename || `Zdjęcie ${i + 1}`,
    })),
)

const plural = (n, one, few, many) => {
  if (n === 1) return one
  const d = n % 10
  const t = n % 100
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many
}
const photoCount = computed(() => `${photos.value.length} ${plural(photos.value.length, 'zdjęcie', 'zdjęcia', 'zdjęć')}`)
const formatDate = (ts) =>
  ts?.toDate ? ts.toDate().toLocaleDateString('pl-PL', { year: 'numeric', month: 'long', day: 'numeric' }) : ''

const fetchGallery = async () => {
  loading.value = true
  error.value = ''
  try {
    const snap = await getDoc(doc(db, 'galleries', route.params.id))
    if (!snap.exists()) {
      error.value = 'Galeria nie została znaleziona.'
    } else if (snap.data().clientId !== user.value.uid) {
      error.value = 'Nie masz dostępu do tej galerii.'
    } else {
      gallery.value = { id: snap.id, ...snap.data() }
    }
  } catch {
    error.value = 'Nie udało się pobrać galerii.'
  } finally {
    loading.value = false
  }
}

const saveBlob = (blob, name) => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

// A cross-origin <a download> just opens the image, so fetch it and save the blob
const downloadOne = async (p) => {
  saving.value = p.id
  try {
    const res = await fetch(p.src)
    if (!res.ok) throw new Error(res.status)
    saveBlob(await res.blob(), p.filename)
  } catch {
    window.open(p.src, '_blank', 'noopener') // fallback: open it so it can be saved by hand
  } finally {
    saving.value = null
  }
}

const downloadAll = async () => {
  zipping.value = true
  zipDone.value = 0
  let failed = 0
  try {
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    const folder = zip.folder(gallery.value.title || 'galeria')
    await Promise.all(
      photos.value.map(async (p) => {
        try {
          const res = await fetch(p.src)
          if (!res.ok) throw new Error(res.status)
          folder.file(p.filename, await res.blob())
        } catch {
          failed++
        } finally {
          zipDone.value++
        }
      }),
    )
    if (failed === photos.value.length) throw new Error('none')
    // JPGs are already compressed, so storing them is just as small and much faster
    saveBlob(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), `${gallery.value.title || 'galeria'}.zip`)
    if (failed) toast.warning(`Nie udało się dodać ${failed} z ${photos.value.length} zdjęć. Pobierz je pojedynczo.`)
  } catch {
    toast.error('Nie udało się pobrać zdjęć. Spróbuj ponownie.')
  } finally {
    zipping.value = false
  }
}

// The router guard waits for the session, so the user is known here
onMounted(() => user.value && fetchGallery())
</script>

<style scoped>
.lead-meta {
  display: block;
  color: var(--lilac);
}
.lead-desc {
  display: block;
  margin-top: 6px;
}

.masonry {
  columns: 1;
  column-gap: clamp(12px, 1.6vw, 20px);
}
@media (min-width: 640px) {
  .masonry { columns: 2; }
}
@media (min-width: 1100px) {
  .masonry { columns: 3; }
}
.sk,
.tile {
  break-inside: avoid;
  margin-bottom: clamp(12px, 1.6vw, 20px);
}
.sk {
  border-radius: 20px;
}

.tile {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  background: var(--glass);
}
.open {
  display: block;
  width: 100%;
  cursor: zoom-in;
}
.open img {
  display: block;
  width: 100%;
  height: auto;
  transition: transform 1s var(--ease-out), filter 0.4s;
}
.tile:hover .open img {
  transform: scale(1.03);
}
.open:focus-visible {
  outline-offset: -4px;
}

.dl {
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: var(--paper);
  background: rgba(3, 3, 44, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  transition: opacity 0.3s, background 0.3s, transform 0.3s var(--ease-out);
}
.dl:hover {
  background: var(--violet);
  border-color: transparent;
}
.dl:disabled {
  cursor: progress;
}
/* on devices with a mouse, show the button on hover or keyboard focus only */
@media (hover: hover) {
  .dl {
    opacity: 0;
    transform: translateY(6px);
  }
  .tile:hover .dl,
  .dl:focus-visible,
  .dl:disabled {
    opacity: 1;
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .tile:hover .open img { transform: none; }
}
</style>
