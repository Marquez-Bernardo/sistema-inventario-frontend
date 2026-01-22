<template>
  <nav class="navbar navbar-expand-lg navbar-dark d-print-none sticky-top" style="background-color: #4c0000;">
    <div class="container-fluid container-xl">
      <router-link to="/dashboard" class="navbar-brand d-flex align-items-center gap-2">
        <img src="/src/assets/upqroo_logo.png" alt="Logo" class="logo-img" height="40">
        <span class="fw-bold text-white">Inventario</span>
      </router-link>

      <button 
        class="navbar-toggler" 
        type="button" 
        @click="toggleMenu"
        aria-controls="navbarNav" 
        :aria-expanded="isMenuOpen" 
        aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div :class="['collapse navbar-collapse', { 'show': isMenuOpen }]" id="navbarNav">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3">
          <li class="nav-item" v-for="link in navigationLinks" :key="link.path">
            <router-link 
              :to="link.path" 
              class="nav-link text-white custom-link" 
              @click="closeMenu"
            >
              {{ link.name }}
            </router-link>
          </li>
        </ul>
        
        <div class="d-flex nav-actions">
          <button @click="logout" class="btn btn-warning fw-bold w-100 w-lg-auto text-white">
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/services/api';

const router = useRouter();
const isMenuOpen = ref(false);

// Estructura de links para limpiar el template
const navigationLinks = [
  { name: 'Usuarios', path: '/usuarios' },
  { name: 'Puestos', path: '/puestos' },
  { name: 'Empleados', path: '/empleados' },
  { name: 'Áreas', path: '/areas' },
  { name: 'Clasificadores', path: '/clasificador-interno' },
  { name: 'Fuentes', path: '/fuentes-financiamiento' },
  { name: 'Gasto', path: '/clasificacion-objeto-gasto' },
  { name: 'Activos', path: '/activos' },
];

const toggleMenu = () => isMenuOpen.value = !isMenuOpen.value;
const closeMenu = () => isMenuOpen.value = false;

async function logout() {
  try {
    await api.post('/api/auth/logout');
    localStorage.removeItem('usuario');
    router.push({ name: 'Login' });
  } catch (error) {
    console.error("Error al cerrar sesión", error);
  }
}
</script>

<style scoped>
/* Estilizamos el link activo para mantener tu diseño de borde naranja */
.custom-link {
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.custom-link:hover {
  color: #ffa500 !important;
}

.router-link-active {
  border-bottom: 3px solid #ffa500 !important;
  font-weight: bold;
}

/* Ajustes para el botón de logout (Color Oro UPQROO) */
.btn-warning {
  background-color: #ffa500 !important;
  border-color: #ffa500 !important;
}

/* En móviles, añadimos un poco de padding al menú desplegado */
@media (max-width: 991.98px) {
  .navbar-collapse {
    padding: 1rem 0;
  }
  .nav-link {
    padding: 10px 0;
  }
  .custom-link {
    border-bottom: 1px solid rgba(255,255,255,0.1);
  }
}
</style>