<template>
  <div class="tabs glass edge" role="tablist" :aria-label="label" :style="{ '--i': index, '--n': options.length }">
    <span class="pill" aria-hidden="true"></span>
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
// aria-labelledby=`${idPrefix}-${key}`.
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, required: true },
  options: { type: Array, required: true }, // [{ key, label, count? }]
  label: { type: String, required: true },
  panelId: { type: String, required: true },
  idPrefix: { type: String, default: 'tab' },
})
const emit = defineEmits(['update:modelValue'])

const els = ref([])
const index = computed(() => Math.max(0, props.options.findIndex((o) => o.key === props.modelValue)))

const move = (i) => {
  const n = props.options.length
  const next = (i + n) % n
  emit('update:modelValue', props.options[next].key)
  els.value[next]?.focus()
}
</script>

<style scoped>
.tabs {
  --i: 0;
  --n: 2;
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n), 1fr);
  padding: 5px;
  border-radius: 999px;
  pointer-events: auto;
  box-shadow: 0 18px 50px -20px rgba(0, 0, 0, 0.8);
}
.pill {
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 5px;
  width: calc((100% - 10px) / var(--n));
  border-radius: 999px;
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  box-shadow: 0 0 22px rgba(126, 42, 214, 0.7);
  transform: translateX(calc(var(--i) * 100%));
  transition: transform 0.5s var(--ease-out);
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
