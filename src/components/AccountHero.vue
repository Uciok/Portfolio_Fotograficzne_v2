<template>
  <section class="acc-wrap acc-hero">
    <router-link v-if="back" :to="back.to" class="acc-back">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 12H5" /><path d="M11 18l-6-6 6-6" />
      </svg>
      {{ back.label }}
    </router-link>
    <div class="row">
      <div class="text">
        <h1 class="display title" v-reveal>
          <span class="reveal-line"><span><slot name="title">{{ title }}</slot></span></span>
        </h1>
        <p v-if="lead || $slots.lead" class="lead text-mute"><slot name="lead">{{ lead }}</slot></p>
      </div>
      <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
    </div>
  </section>
</template>

<script setup>
// Page header shared by the account pages: back link, one-line title, lead, actions
defineProps({
  title: { type: String, default: '' },
  lead: { type: String, default: '' },
  back: { type: Object, default: () => ({ to: '/dashboard', label: 'Panel klienta' }) },
})
</script>

<style scoped>
.acc-hero {
  padding-top: 128px;
  z-index: 1;
}
.acc-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  font-size: 14px;
  color: var(--mute);
  transition: color 0.25s, gap 0.3s var(--ease-out);
}
.acc-back:hover {
  color: var(--paper);
  gap: 12px;
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}
.text {
  min-width: 0;
}
.title {
  font-size: clamp(34px, 5.4vw, 80px);
  overflow-wrap: anywhere;
}
/* room for diacritics above capitals (Ż, Ó), which the reveal mask would clip */
.title .reveal-line {
  padding-top: 0.14em;
  margin-top: -0.14em;
}
.lead {
  margin-top: 14px;
  font-size: 17px;
  max-width: 60ch;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
