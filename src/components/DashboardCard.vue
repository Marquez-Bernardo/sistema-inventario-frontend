// src/components/DashboardCard.vue

<template>
  <router-link :to="link" :class="`card text-white ${bgColor} shadow-lg h-100 border-0 link-light`">
    <div class="card-body">
      <div class="d-flex align-items-center">
        <div :class="`p-3 me-3 rounded-circle ${iconBgColor}`">
          <template v-if="isImagePath(iconPath)">
            <img :src="iconPath" alt="Icono de la tarjeta" class="card-icon-img">
          </template>
          <template v-else-if="iconPath">
            <i :class="iconPath" style="font-size: 24px;"></i>
          </template>
          <template v-else>
            <svg class="text-white" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
              <path
                d="M4 11a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-1zm5 0a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1z" />
              <path
                d="M2.5 0A2.5 2.5 0 0 0 0 2.5v11A2.5 2.5 0 0 0 2.5 16h11A2.5 2.5 0 0 0 16 13.5v-11A2.5 2.5 0 0 0 13.5 0h-11zM11 2a1 1 0 0 1 1 1v1h2v2h-1v6h1v2h-2.5v-2H11v-1H5v1H2.5V13H4v-1H2v-2h1V5H2V3h2V2h1V1h6v1z" />
            </svg>
          </template>
        </div>
        <div>
          <h3 class="card-title display-4 mb-0">{{ count }}</h3>
          <p class="card-text fs-5">{{ title }}</p>
        </div>
      </div>
      <p class="mt-3 mb-0 text-sm opacity-75">Gestión y Visualización de {{ title }}</p>
    </div>
  </router-link>
</template>

<script setup>
import { defineProps } from 'vue';

// Variables que definen las clases CSS para los colores por defecto
const INSTITUCIONAL_BG = 'bg-institucional';
const ICONO_BG = 'bg-contraste-naranja';

const props = defineProps({
  title: { type: String, required: true },
  count: { type: [Number, String], default: 0 },
  // Valores por defecto ajustados a la paleta formal
  bgColor: { type: String, default: INSTITUCIONAL_BG },
  iconBgColor: { type: String, default: ICONO_BG },
  link: { type: String, required: true },
  iconPath: { type: String, default: '' } // Puede ser una clase o una ruta
});

// Función de ayuda para determinar si el prop es una ruta de imagen
const isImagePath = (path) => {
  return /\.(png|jpe?g|svg|webp|gif)$/i.test(path);
};
</script>

<style scoped>
/* 3. Definición de colores institucionales para valores por defecto */

/* Fondo de Tarjeta (Rojo Institucional: #4C0000) */
.bg-institucional {
  background-color: #4C0000 !important;
}

/* Fondo de Icono (Naranja de Contraste: #FF8F00, para buena visibilidad) */
.bg-contraste-naranja {
  background-color: #FF8F00 !important;
}

/* Estilos existentes */
.card {
  cursor: pointer;
  text-decoration: none;
}

.card:hover {
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.25) !important;
}

/* Estilos para el icono basado en CLASE (Font Awesome) */
.card i {
  color: #ffffff;
}

/* Nuevo estilo para la IMAGEN dentro del círculo */
.card-icon-img {
  width: 100px;
  height: 100px;
  /* filter: invert(1); */
}
</style>