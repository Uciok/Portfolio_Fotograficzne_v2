<template>
  <span class="logo">
    <span class="mark" aria-hidden="true"></span>
    <span>UCIO MEDIA</span>
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-variation-settings: "wdth" 125;
  font-weight: 700;
  letter-spacing: 0.04em;
  font-size: 1.1em;
  white-space: nowrap;
}
/* A lens: conic violet ring with a dark glass center */
.mark {
  position: relative;
  width: 1.45em;
  height: 1.45em;
  border-radius: 0.45em;
  background: conic-gradient(from 200deg, var(--violet), var(--lilac), var(--lilac2), var(--violet));
  box-shadow: 0 0 18px rgba(192, 126, 255, 0.7);
  flex-shrink: 0;
}
.mark::after {
  content: "";
  position: absolute;
  inset: 26%;
  border-radius: 50%;
  background: var(--night);
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.85);
}
</style>
