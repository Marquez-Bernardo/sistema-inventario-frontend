<template>
  <footer class="footer py-3 d-print-none" :style="{ backgroundColor: rojoInstitucional }">
    <div class="container text-center">
      <span :style="{ color: '#FFFFFF' }">
        Sistema de Gestión de Activos Fijos &copy; {{ new Date().getFullYear() }}.
      </span>
    </div>
  </footer>
</template>

<script setup>
const rojoInstitucional = '#4C0000';
</script>

<style scoped>
.footer {
  width: 100%;
  margin-top: 3rem;
}
</style>