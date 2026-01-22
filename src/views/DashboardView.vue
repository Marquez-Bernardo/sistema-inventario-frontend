<template>
  <div class="container py-5">
    <h1 class="display-4 fw-bold mb-4" :style="{ color: colorPrimario }">📊 Panel de Control (Dashboard)</h1>

    <p v-if="usuario" class="lead mb-5" :style="{ color: colorTextoOscuro }">
      Bienvenido, <span class="fw-semibold">{{ usuario.nombre }}</span> (Rol: <span class="fw-semibold text-primary">{{
        usuario.rol }}</span>)
    </p>

    <div class="row g-4 mb-5">
      <div class="col-12 col-sm-6 col-md-4 col-lg-4">
        <DashboardCard title="Usuarios" :count="userCount" bgColor="card-color-1" iconBgColor="bg-black bg-opacity-25"
          link="/usuarios" icon-path="/src/assets/usuarios.png" />
      </div>
      <div class="col-12 col-sm-6 col-md-4 col-lg-4">
        <DashboardCard title="Puestos" :count="puestoCount" bgColor="card-color-2" iconBgColor="bg-black bg-opacity-25"
          link="/puestos" icon-path="/src/assets/puestos.png" />
      </div>
      <div class="col-12 col-sm-6 col-md-4 col-lg-4">
        <DashboardCard title="Empleados" :count="employeeCount" bgColor="card-color-3"
          iconBgColor="bg-black bg-opacity-25" link="/empleados" icon-path="/src/assets/empleados.png" />
      </div>

      <div class="col-12 col-sm-6 col-md-4 col-lg-4">
        <DashboardCard title="Áreas" :count="areaCount" bgColor="card-color-3" iconBgColor="bg-black bg-opacity-25"
          link="/areas" icon-path="/src/assets/areas.png" />
      </div>
      <div class="col-12 col-sm-6 col-md-4 col-lg-4">
        <DashboardCard title="Clasificador Interno" :count="clasificadorInternoCount" bgColor="card-color-2"
          iconBgColor="bg-black bg-opacity-25" link="/clasificador-interno"
          icon-path="/src/assets/clasificadorInterno.png" />
      </div>
      <div class="col-12 col-sm-6 col-md-4 col-lg-4">
        <DashboardCard title="Fuentes de Financiamiento" :count="fuenteFinanciamientoCount" bgColor="card-color-1"
          iconBgColor="bg-black bg-opacity-25" link="/fuentes-financiamiento"
          icon-path="/src/assets/fuentesFinanciamiento.png" />
      </div>
      <div class="col-12 col-sm-6 col-md-4 col-lg-4">
        <DashboardCard title="Objeto del Gasto" :count="objetoGastoCount" bgColor="card-color-1"
          iconBgColor="bg-black bg-opacity-25" link="/clasificacion-objeto-gasto"
          icon-path="/src/assets/objetoGasto.png" />
      </div>
      <div class="col-12 col-sm-6 col-md-4 col-lg-4">
        <DashboardCard title="Activos Registrados" :count="activosCount" bgColor="card-color-2"
          iconBgColor="bg-black bg-opacity-25" link="/activos" icon-path="/src/assets/activos.png" />
      </div>
      <div class="col-12 col-sm-6 col-md-4 col-lg-4">
        <DashboardCard title="Ubicaciones / Edificios" :count="ubicacionCount" bgColor="card-color-3"
          iconBgColor="bg-black bg-opacity-25" link="/ubicaciones-edificios" icon-path="/src/assets/ubicaciones.png" />
      </div>
    </div>

    <div class="d-flex justify-content-center mt-5">
      <button @click="handleLogout" class="btn btn-logout-custom shadow">
        <i class="bi bi-box-arrow-right me-2"></i> Cerrar Sesión
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DashboardCard from '../components/DashboardCard.vue';
// CAMBIO CLAVE: Importamos la instancia segura 'api'
import api from '@/services/api';
// Eliminamos la importación de axios y la constante API_BASE (ya están en 'api')
// import axios from 'axios';
// const API_BASE = import.meta.env.VITE_API_BASE_URL;

const router = useRouter();

// --- Definición de Colores para consistencia (Se mantienen) ---
const colorPrimario = '#4C0000';
const colorSecundario = '#8A0000';
const colorTextoOscuro = '#000000';
const colorAmber = '#FF8F00';
const colorNaranjaFuerte = '#ff6400';
const colorDanger = '#F44336';


const usuario = ref(null);
const userCount = ref('...');
const puestoCount = ref('...');
const employeeCount = ref('...');
const areaCount = ref('...');
const fuenteFinanciamientoCount = ref('...');
const clasificadorInternoCount = ref('...');
const objetoGastoCount = ref('...');
const activosCount = ref('...');
const ubicacionCount = ref('...');

// Las URLs se construyen automáticamente con la baseURL de la instancia 'api'
// y ya no se requiere la constante API_BASE ni concatenar la URL completa aquí.

const fetchUserCount = async () => {
  try {
    // CAMBIO: Usamos 'api.get' y solo la ruta relativa
    const response = await api.get('/api/users/count');
    userCount.value = response.data.count;
  } catch (error) {
    console.error("Error fetching user count:", error);
    userCount.value = 'N/A';
  }
};

const fetchEmployeeCount = async () => {
  try {
    const response = await api.get('/api/employees/count');
    employeeCount.value = response.data.count;
  } catch (error) {
    console.error("Error fetching employee count:", error);
    employeeCount.value = 'N/A';
  }
};

const fetchPuestoCount = async () => {
  try {
    const response = await api.get('/api/puestos/count');
    puestoCount.value = response.data.count;
  } catch (error) {
    console.error("Error fetching puesto count:", error);
    puestoCount.value = 'N/A';
  }
};

const fetchAreaCount = async () => {
  try {
    const response = await api.get('/api/areas/count');
    areaCount.value = response.data.count;
  } catch (error) {
    console.error("Error fetching area count:", error);
    areaCount.value = 'N/A';
  }
};

const fetchFuenteFinanciamientoCount = async () => {
  try {
    const response = await api.get('/api/fuentes-financiamiento/count');
    fuenteFinanciamientoCount.value = response.data.count;
  } catch (error) {
    console.error("Error fetching fuente financiamiento count:", error);
    fuenteFinanciamientoCount.value = 'N/A';
  }
};

const fetchClasificadorInternoCount = async () => {
  try {
    const response = await api.get('/api/clasificador-interno/count');
    clasificadorInternoCount.value = response.data.count;
  } catch (error) {
    console.error("Error fetching clasificador interno count:", error);
    clasificadorInternoCount.value = 'N/A';
  }
};

const fetchObjetoGastoCount = async () => {
  try {
    const response = await api.get('/api/objeto-gasto/count');
    objetoGastoCount.value = response.data.count; // Contiene Conceptos + Partidas
  } catch (error) {
    console.error("Error fetching objeto gasto count:", error);
    objetoGastoCount.value = 'N/A';
  }
};

const fetchActivosCount = async () => {
  try {
    const response = await api.get('/api/activos/count');
    activosCount.value = response.data.count;
  } catch (error) {
    console.error("Error fetching activos count:", error);
    activosCount.value = 'N/A';
  }
};

const fetchUbicacionCount = async () => {
  try {
    const response = await api.get('/api/ubicaciones-edificios/count');
    ubicacionCount.value = response.data.count;
  } catch (error) {
    console.error("Error fetching ubicacion count:", error);
    ubicacionCount.value = 'N/A';
  }
};

onMounted(() => {
  // Carga de datos de usuario desde localStorage
  const userData = localStorage.getItem('usuario');
  if (userData) {
    usuario.value = JSON.parse(userData);
  }
  // Llamadas a las APIs para obtener conteos
  fetchUserCount();
  fetchEmployeeCount();
  fetchPuestoCount();
  fetchAreaCount();
  fetchFuenteFinanciamientoCount();
  fetchClasificadorInternoCount();
  fetchObjetoGastoCount();
  fetchActivosCount();
  fetchUbicacionCount();
});

const handleLogout = async () => {
  try {
    // Al cerrar sesión, también notificamos al backend para que limpie las cookies
    await api.post('/api/auth/logout');
  } catch (error) {
    console.warn("Advertencia: El logout falló en el backend (ej. token expirado), pero continuaremos cerrando la sesión local.");
  } finally {
    // Siempre eliminamos la sesión local y redirigimos
    localStorage.removeItem('usuario');
    router.push({ name: 'Login' });
  }
};
</script>


<style scoped>
.dashboard-container {
  padding: 20px;
  background-color: #FFFFFF;
  color: #000000;
}

h1 {
  /* color está en el template. Usamos el primario para la línea */
  border-bottom: 2px solid #4C0000;
  /* Borde más grueso para destacar */
  padding-bottom: 10px;
  margin-bottom: 20px;
}

p {
  color: #000000;
}

/* --- Degradados de Color para las Tarjetas --- */

/* 1. Rojo Institucional Oscuro (#4c0000) */
.card-color-1 {
  /* Degradado de #4C0000 a #8A0000 (Rojo más claro de la paleta) */
  background: linear-gradient(135deg, #4c0000 0%, #8A0000 100%);
  color: #ffffff;
}

/* 2. Naranja Ámbar (#ff8f00) */
.card-color-2 {
  /* Degradado de #FF8F00 a #ff8033 (Naranja más fuerte de la paleta) */
  background: linear-gradient(135deg, #ff8f00 0%, #ff8033 100%);
  color: #ffffff;
}

/* 3. Naranja Intenso (#ff6400) */
.card-color-3 {
  /* Degradado de #ff6400 a #ff8033 */
  background: linear-gradient(135deg, #ff6400 0%, #ff8033 100%);
  color: #ffffff;
}

/* 🟢 Estilo del botón de Cerrar Sesión (Acción crítica/destructiva) */
.btn-logout-custom {
  background-color: #F44336;
  /* Rojo Vivo */
  color: #FFFFFF;
  border: 1px solid #F44336;
  padding: 10px 20px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 0.5rem;
  transition: background-color 0.3s, border-color 0.3s, transform 0.1s;
}

.btn-logout-custom:hover {
  background-color: #4C0000;
  /* Rojo Institucional para el hover */
  border-color: #4C0000;
  transform: translateY(-1px);
}
</style>