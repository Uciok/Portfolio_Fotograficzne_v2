<template>
  <footer class="footer nova">
    <div class="glowline" aria-hidden="true"></div>
    <div class="mx-auto max-w-[1312px] px-4 md:px-8 xl:px-0">
      <div class="grid gap-10 py-16 md:py-20 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Logo class="text-[19px] mb-4" />
          <p class="text-mute text-[15px] max-w-[300px]">
            Fotografia motoryzacyjna i portretowa. Lublin i Warszawa.
          </p>
        </div>
        <div>
          <h2 class="f-head">Strona</h2>
          <router-link to="/portfolio" class="f-link">Portfolio</router-link>
          <router-link to="/about" class="f-link">O mnie</router-link>
          <router-link to="/services" class="f-link">Cennik</router-link>
          <router-link to="/shop" class="f-link">Sklep z presetami</router-link>
        </div>
        <div>
          <h2 class="f-head">Klient</h2>
          <router-link to="/booking" class="f-link">Rezerwacja</router-link>
          <router-link to="/galleries" class="f-link">Moje galerie</router-link>
          <router-link to="/my-purchases" class="f-link">Moje zakupy</router-link>
        </div>
        <div>
          <h2 class="f-head">Kontakt</h2>
          <a href="mailto:uciomedia@gmail.com" class="f-link break-all">uciomedia@gmail.com</a>
          <a href="https://www.instagram.com/uciomedia/" target="_blank" rel="noopener noreferrer" class="f-link">Instagram</a>
          <a href="https://www.facebook.com/profile.php?id=100091895816365" target="_blank" rel="noopener noreferrer" class="f-link">Facebook</a>
        </div>
      </div>

      <div class="fbig display" aria-hidden="true">Ucio Media</div>

      <div class="flex flex-col sm:flex-row justify-between gap-3 text-mute text-[13px] py-6 pb-10 border-t border-line/50">
        <span>© {{ year }} Ucio Media</span>
        <span class="flex gap-6">
          <router-link to="/privacy" class="hover:text-paper">Polityka prywatności</router-link>
          <router-link to="/terms" class="hover:text-paper">Regulamin</router-link>
        </span>
      </div>
    </div>
  </footer>
</template>

<script setup>
import Logo from './Logo.vue'
const year = new Date().getFullYear()
</script>

<style scoped>
.footer {
  position: relative;
  z-index: 1;
  background: var(--night);
}
.footer::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 50% 40% at 50% 0%, rgba(126, 42, 214, 0.35), transparent 70%);
  pointer-events: none;
}
.glowline {
  position: absolute;
  left: 50%;
  top: 0;
  transform: translateX(-50%);
  width: min(760px, 80vw);
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--lilac), transparent);
  box-shadow: 0 0 40px 10px rgba(192, 126, 255, 0.45);
}
.f-head {
  font-family: inherit;
  font-variation-settings: "wdth" 100;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.4;
  color: var(--mute);
  margin-bottom: 14px;
}
.f-link {
  display: block;
  font-size: 15px;
  margin-bottom: 8px;
  transition: color 0.2s;
}
.f-link {
  width: fit-content;
  background: linear-gradient(90deg, var(--lilac), var(--lilac2)) no-repeat 0 100% / 0 1px;
  transition: color 0.2s, background-size 0.35s var(--ease-out);
}
.f-link:hover {
  color: var(--lilac);
  background-size: 100% 1px;
}
.fbig {
  font-size: clamp(56px, 12.4vw, 178px);
  color: transparent;
  background: linear-gradient(90deg, transparent 0 40%, rgba(251, 176, 255, 0.85) 50%, transparent 60% 100%) no-repeat;
  background-size: 300% 100%;
  background-position: 100% 0;
  -webkit-background-clip: text;
  background-clip: text;
  transition: background-position 1.4s var(--ease-out), -webkit-text-stroke-color 0.6s;
  -webkit-text-stroke: 1px rgba(192, 126, 255, 0.4);
  text-align: center;
  line-height: 0.8;
  padding-bottom: 20px;
  white-space: nowrap;
  overflow: hidden;
}
.fbig:hover {
  background-position: 0 0;
  -webkit-text-stroke-color: rgba(251, 176, 255, 0.8);
}
</style>
