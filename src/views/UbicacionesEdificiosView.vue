<template>
    <div class="container py-5">
        <h1 class="mb-4 fw-bold" :style="{ color: colorPrimario }">
            <i class="bi bi-geo-alt-fill me-2"></i>Gestión de Ubicaciones y Edificios
        </h1>
        <p class="lead text-muted">Administración de las sedes físicas y edificios de la organización.</p>

        <div class="d-flex justify-content-end mb-3">
            <button class="btn btn-lg fw-semibold" :style="{ backgroundColor: colorPrimario, color: colorClaro }" data-bs-toggle="modal"
                data-bs-target="#ubicacionModal" @click="openCreateModal">
                <i class="bi bi-plus-circle-fill me-2"></i>Registrar Nueva Ubicación
            </button>
        </div>

        <div v-if="loading" class="alert alert-info border-0 shadow-sm">
            <i class="bi bi-arrow-clockwise spin me-2"></i>Cargando listado de ubicaciones...
        </div>
        <div v-if="error" class="alert alert-danger border-0 shadow-sm">
            <i class="bi bi-exclamation-triangle-fill me-2"></i>Error al cargar ubicaciones: {{ error }}
        </div>

        <div v-if="!loading && !error && ubicaciones.length" class="card border-0 shadow-lg mb-4">
            <div class="table-responsive">
                <table class="table table-striped table-hover mb-0">
                    <thead :style="{ backgroundColor: colorPrimario, color: colorClaro }">
                        <tr>
                            <th scope="col" style="width: 15%;">ID</th>
                            <th scope="col" style="width: 65%;">Nombre de la Ubicación</th>
                            <th scope="col" style="width: 20%;" class="text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="ubicacion in paginatedUbicaciones" :key="ubicacion.Id">
                            <th scope="row">{{ ubicacion.Id }}</th>
                            <td>{{ ubicacion.ubicacion }}</td>
                            <td>
                                <div class="d-flex justify-content-center">
                                    <button @click="openEditModal(ubicacion.Id)" class="btn btn-sm me-2 shadow-sm"
                                        :style="{ backgroundColor: colorAdvertencia, color: colorOscuro }"
                                        data-bs-toggle="modal" data-bs-target="#ubicacionModal">
                                        <i class="bi bi-pencil-square me-1"></i>Editar
                                    </button>
                                    <button @click="deleteUbicacion(ubicacion.Id)" class="btn btn-sm shadow-sm text-white"
                                        :style="{ backgroundColor: colorPeligro }">
                                        <i class="bi bi-trash-fill me-1"></i>Eliminar
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div v-if="totalPages > 1" class="d-flex justify-content-between align-items-center p-3 border-top bg-white">
                <small class="text-muted">
                    Mostrando {{ (currentPage - 1) * itemsPerPage + 1 }} - {{ Math.min(currentPage * itemsPerPage, totalRecords) }} de {{ totalRecords }} registros.
                </small>
                <nav>
                    <ul class="pagination pagination-sm mb-0">
                        <li class="page-item" :class="{ disabled: currentPage === 1 }">
                            <a class="page-link shadow-none" href="#" @click.prevent="currentPage--"> Anterior </a>
                        </li>
                        <template v-for="(page, index) in displayedPages" :key="index">
                            <li v-if="page === '...'" class="page-item disabled">
                                <span class="page-link border-0">...</span>
                            </li>
                            <li v-else class="page-item" :class="{ active: currentPage === page }">
                                <a class="page-link shadow-none" href="#" @click.prevent="currentPage = page"
                                    :style="currentPage === page ? { backgroundColor: colorAdvertencia, borderColor: colorAdvertencia, color: colorOscuro } : { color: colorOscuro }">
                                    {{ page }}
                                </a>
                            </li>
                        </template>
                        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                            <a class="page-link shadow-none" href="#" @click.prevent="currentPage++"> Siguiente </a>
                        </li>
                    </ul>
                </nav>
            </div>
        </div>

        <router-link to="/dashboard" class="btn btn-secondary mt-5">
            <i class="bi bi-arrow-left me-2"></i>Volver al Panel de Control
        </router-link>

        <UbicacionFormModal :editing-id="currentEditingId" @created-updated="fetchUbicaciones"
            ref="ubicacionModalRef" />
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../services/api.js';
import UbicacionFormModal from '../components/UbicacionFormModal.vue';
import Swal from 'sweetalert2';

const colorPrimario = '#4C0000';
const colorAdvertencia = '#FF8F00';
const colorPeligro = '#F44336';
const colorClaro = '#FFFFFF';
const colorOscuro = '#000000';

const ubicaciones = ref([]);
const loading = ref(true);
const error = ref(null);
const currentPage = ref(1);
const itemsPerPage = 10;

const totalRecords = computed(() => ubicaciones.value.length);
const totalPages = computed(() => Math.ceil(totalRecords.value / itemsPerPage));

const paginatedUbicaciones = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage;
    return ubicaciones.value.slice(start, start + itemsPerPage);
});

const displayedPages = computed(() => {
    const total = totalPages.value;
    const current = currentPage.value;
    const range = [];
    if (total <= 7) {
        for (let i = 1; i <= total; i++) range.push(i);
    } else {
        range.push(1);
        if (current > 4) range.push('...');
        let start = Math.max(2, current - 2);
        let end = Math.min(total - 1, current + 2);
        if (current <= 4) end = 5;
        if (current > total - 4) start = total - 4;
        for (let i = start; i <= end; i++) range.push(i);
        if (current < total - 3) range.push('...');
        range.push(total);
    }
    return range;
});

const currentEditingId = ref(null);
const ubicacionModalRef = ref(null);
const API_URL_PATH = '/api/ubicaciones-edificios';

const fetchUbicaciones = async () => {
    loading.value = true;
    error.value = null;
    try {
        const response = await api.get(API_URL_PATH);
        ubicaciones.value = response.data.data || response.data;
    } catch (err) {
        error.value = 'No se pudo conectar con el servidor.';
    } finally {
        loading.value = false;
    }
};

const openCreateModal = () => {
    currentEditingId.value = null;
    if (ubicacionModalRef.value) ubicacionModalRef.value.resetMessages();
};

const openEditModal = (id) => {
    currentEditingId.value = id;
};

const deleteUbicacion = async (id) => {
    const result = await Swal.fire({
        title: '¿Eliminar Ubicación?',
        text: "Esta acción no se puede deshacer.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: colorPrimario,
        confirmButtonText: 'Sí, Eliminar'
    });

    if (result.isConfirmed) {
        try {
            await api.delete(`${API_URL_PATH}/${id}`);
            fetchUbicaciones();
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Ubicación eliminada.', showConfirmButton: false, timer: 2000 });
        } catch (err) {
            Swal.fire('Error', 'No se pudo eliminar la ubicación. Verifique que no esté en uso.', 'error');
        }
    }
};

onMounted(fetchUbicaciones);
</script>

<style scoped>
.container { max-width: 900px; }
.card { background-color: #ffffff; z-index: 1; position: relative; }
.pagination .page-link {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 35px;
    min-width: 35px;
    padding: 0 10px;
    border-radius: 4px !important;
    margin: 0 2px;
}
.spin { animation: spin 1s linear infinite; }
@keyframes spin { 100% { transform: rotate(360deg); } }
.mt-5 { margin-bottom: 4rem; }
</style>