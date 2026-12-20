<template>
  <div id="app-shell" class="relative min-h-screen overflow-x-clip">
    <Navbar />
    <main>
      <router-view />
    </main>
    <Footer />
    <CartDrawer />
  </div>
</template>

<script setup>
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'
import CartDrawer from './components/CartDrawer.vue'
</script>
