<template>
  <div ref="root" class="tabs glass edge" role="tablist" :aria-label="label" :style="{ '--n': options.length }">
    <span class="pill" aria-hidden="true" :style="pillStyle"></span>
    <button
      v-for="(o, i) in options"
      :id="`${idPrefix}-${o.key}`"
      :key="o.key"
      ref="els"
      type="button"
      role="tab"
      class="tab"
      :aria-selected="modelValue === o.key"
      :tabindex="modelValue === o.key ? 0 : -1"
      :aria-controls="panelId"
      @click="emit('update:modelValue', o.key)"
      @keydown.right.prevent="move(i + 1)"
      @keydown.left.prevent="move(i - 1)"
    >
      {{ o.label }} <span v-if="o.count" class="count">{{ o.count }}</span>
    </button>
  </div>
</template>

<script setup>
// Pill-style tab switcher (v-model = selected key). Arrow keys move between
// tabs; the panel it controls should have id=panelId and
// aria-labelledby=`${idPrefix}-${key}`. The highlight is measured from the
// selected tab, so it fits any label width, also when the row scrolls.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, required: true },
  options: { type: Array, required: true }, // [{ key, label, count? }]
  label: { type: String, required: true },
  panelId: { type: String, required: true },
  idPrefix: { type: String, default: 'tab' },
})
const emit = defineEmits(['update:modelValue'])

const root = ref(null)
const els = ref([])
const index = computed(() => Math.max(0, props.options.findIndex((o) => o.key === props.modelValue)))

const pillStyle = ref({ opacity: 0 })
const place = () => {
  const el = els.value[index.value]
  if (!el) return
  pillStyle.value = { width: `${el.offsetWidth}px`, transform: `translateX(${el.offsetLeft}px)` }
  // Keep the selected tab visible when the row scrolls sideways
  const r = root.value
  if (r && r.scrollWidth > r.clientWidth) {
    r.scrollTo({ left: el.offsetLeft - (r.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' })
  }
}
watch(index, () => nextTick(place))
watch(() => props.options.map((o) => o.label + (o.count ?? '')).join(), () => nextTick(place))

let ro
onMounted(() => {
  place()
  ro = new ResizeObserver(place)
  ro.observe(root.value)
  document.fonts?.ready.then(place)
})
onBeforeUnmount(() => ro?.disconnect())

const move = (i) => {
  const n = props.options.length
  const next = (i + n) % n
  emit('update:modelValue', props.options[next].key)
  els.value[next]?.focus()
}
</script>

<style scoped>
.tabs {
  --n: 2;
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n), auto);
  padding: 5px;
  border-radius: 999px;
  pointer-events: auto;
  box-shadow: 0 18px 50px -20px rgba(0, 0, 0, 0.8);
}
.pill {
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 0;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 22px rgba(126, 42, 214, 0.7);
  transition: transform 0.5s var(--ease-out), width 0.5s var(--ease-out), opacity 0.3s;
}
.tab {
  position: relative;
  padding: 11px 22px;
  border-radius: 999px;
  font-weight: 600;
  color: var(--mute);
  transition: color 0.3s;
  white-space: nowrap;
}
.tab[aria-selected="true"] {
  color: #fff;
}
.tab:hover {
  color: var(--paper);
}
.count {
  margin-left: 4px;
  font-size: 12px;
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}
@media (prefers-reduced-motion: reduce) {
  .pill { transition: none; }
}
</style>
