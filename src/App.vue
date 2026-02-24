<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Navbar from './components/Navbar.vue';
import Footer from './components/Footer.vue';
const route = useRoute();

// Computada para determinar si estamos en la ruta de Login
const isLoginPage = computed(() => {
  // Compara el nombre de la ruta actual con el nombre de la ruta de login
  return route.name === 'Login';
});
</script>

<template>
  <Navbar v-if="!isLoginPage" />
  <main :class="{ 'flex-grow-1': !isLoginPage }">
    <router-view />
  </main>
  <Footer v-if="!isLoginPage" />
</template>

<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
/* Estilos globales opcionales para un layout de página completa */
#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
main {
  flex-grow: 1;
}
</style>