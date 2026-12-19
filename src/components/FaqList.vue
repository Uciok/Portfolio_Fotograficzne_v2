<template>
  <div class="faq">
    <div
      v-for="(item, i) in items"
      :key="item.question"
      class="faq-item"
      :data-open="openIndex === i"
      v-reveal
      :style="{ '--d': i * 60 + 'ms' }"
    >
      <h3>
        <button
          :id="`${uid}-q${i}`"
          type="button"
          class="faq-q"
          :aria-expanded="openIndex === i"
          :aria-controls="`${uid}-a${i}`"
          @click="openIndex = openIndex === i ? null : i"
        >
          <span>{{ item.question }}</span>
          <span class="plus" aria-hidden="true"></span>
        </button>
      </h3>
      <div :id="`${uid}-a${i}`" class="faq-a" role="region" :aria-labelledby="`${uid}-q${i}`">
        <div class="faq-a-in">
          <p>{{ item.answer }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Accordion of questions; one answer open at a time. Answers keep their
// line breaks (\n), so lists can be written as "• item" lines.
// Open state is a data attribute, not a class: v-reveal adds `revealed` to
// the class list, and a :class binding would overwrite it on every change.
import { ref, useId } from 'vue'

defineProps({
  items: { type: Array, required: true }, // [{ question, answer }]
})

const uid = `faq-${useId()}`
const openIndex = ref(null)
</script>

<style scoped>
.faq {
  border-top: 1px solid rgba(72, 56, 109, 0.6);
}
.faq-item {
  --d: 0ms;
  border-bottom: 1px solid rgba(72, 56, 109, 0.6);
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 0.6s var(--d), transform 0.7s var(--ease-out) var(--d), background-color 0.3s;
}
.faq-item.revealed {
  opacity: 1;
  transform: none;
}
.faq-item h3 {
  margin: 0;
}
.faq-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  padding: 24px 4px;
  text-align: left;
  font-size: clamp(17px, 1.6vw, 20px);
  font-weight: 600;
  color: var(--paper);
  transition: color 0.3s, padding-left 0.3s var(--ease-out);
}
.faq-q:hover {
  color: var(--lilac);
  padding-left: 10px;
}
/* Plus that turns into a minus */
.plus {
  position: relative;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(251, 176, 255, 0.35);
  transition: background-color 0.3s, border-color 0.3s, transform 0.4s var(--ease-out);
}
.plus::before,
.plus::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 12px;
  height: 1.5px;
  background: var(--lilac);
  translate: -50% -50%;
  transition: transform 0.4s var(--ease-out), background-color 0.3s;
}
.plus::after {
  transform: rotate(90deg);
}
[data-open="true"] .plus {
  background: linear-gradient(180deg, var(--violet-hi), var(--violet));
  border-color: transparent;
  transform: rotate(180deg);
}
[data-open="true"] .plus::before,
[data-open="true"] .plus::after {
  background: #fff;
}
[data-open="true"] .plus::after {
  transform: rotate(0deg);
}
/* Height animates from 0 to auto via grid rows */
.faq-a {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.45s var(--ease-out);
}
[data-open="true"] .faq-a {
  grid-template-rows: 1fr;
}
.faq-a-in {
  overflow: hidden;
}
.faq-a p {
  margin: 0;
  padding: 0 60px 26px 4px;
  color: var(--mute);
  line-height: 1.7;
  white-space: pre-line;
  max-width: 720px;
}
[data-open="true"] .faq-a-in {
  visibility: visible;
}
.faq-item[data-open="false"] .faq-a-in {
  visibility: hidden;
  transition: visibility 0s 0.45s;
}

@media (prefers-reduced-motion: reduce) {
  .faq-item { opacity: 1; transform: none; }
  .faq-a, .plus, .plus::before, .plus::after { transition: none; }
}
</style>
