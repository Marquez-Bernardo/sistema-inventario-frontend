<template>
    <div class="container py-5">
        <h2 class="mb-4"><i class="bi bi-clock-history me-2"></i>Historial del Activo: {{ tagActivo }}</h2>
        
        <div v-if="loading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status"></div>
            <p class="mt-2">Cargando historial...</p>
        </div>

        <div v-else-if="error" class="alert alert-warning">
            {{ error }}
        </div>

        <div v-else class="card shadow-sm">
            <div class="table-responsive">
                <table class="table table-hover mb-0">
                    <thead class="table-light">
                        <tr>
                            <th>Responsable Anterior (Resguardante Anterior)</th>
                            <th>Área Destino</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(registro, index) in historial" :key="index">
                            <td>{{ registro.responsable_nombre }}</td>
                            <td>{{ registro.nombre_area || 'N/A' }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <button @click="$router.back()" class="btn btn-secondary mt-4">
            <i class="bi bi-arrow-left me-2"></i>Regresar
        </button>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import api from '../services/api.js';

const route = useRoute();
const tagActivo = ref(route.query.tag); // Obtenemos el tag desde la URL
const historial = ref([]);
const loading = ref(true);
const error = ref(null);

const fetchHistorial = async () => {
    try {
        // Ajusta la URL según cómo configuraste tus rutas en Express
        const response = await api.get(`/api/reportes/historial/${encodeURIComponent(tagActivo.value)}`);
        historial.value = response.data;
    } catch (err) {
        error.value = err.response?.data?.mensaje || 'Error al cargar el historial.';
    } finally {
        loading.value = false;
    }
};

onMounted(fetchHistorial);
</script>