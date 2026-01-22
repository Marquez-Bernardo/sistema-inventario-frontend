<template>
  <div class="container py-5">
    <h1 class="mb-4 fw-bold" :style="{ color: colorPrimario }">
        <i class="bi bi-tags-fill me-2"></i>Gestión de Clasificador Interno
    </h1>
    <p class="lead text-muted">Administración de clasificaciones internas vinculadas a COG y partidas presupuestarias.</p>

    <div class="d-flex justify-content-end mb-3">
      <button class="btn btn-lg fw-semibold" :style="{ backgroundColor: colorPrimario, color: colorClaro }" 
        data-bs-toggle="modal"
        data-bs-target="#clasificadorInternoModal"
        @click="openCreateModal">
        <i class="bi bi-plus-circle-fill me-2"></i>Registrar Nueva Clasificación
      </button>
    </div>

    <div v-if="loading" class="alert alert-info border-0 shadow-sm">
        <i class="bi bi-arrow-clockwise spin me-2"></i>Cargando datos...
    </div>
    <div v-if="error" class="alert alert-danger border-0 shadow-sm">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>Error: {{ error }}
    </div>

    <div v-if="!loading && !error && clasificaciones.length" class="card border-0 shadow-lg mb-4">
        <div class="table-responsive">
            <table class="table table-striped table-hover mb-0">
                <thead :style="{ backgroundColor: colorPrimario, color: colorClaro }">
                    <tr>
                        <th scope="col" style="width: 8%;">ID</th>
                        <th scope="col" style="width: 12%;">COG</th>
                        <th scope="col" style="width: 30%;">Nombre de la Clasificación</th>
                        <th scope="col" style="width: 30%;">Partida Relacionada</th>
                        <th scope="col" style="width: 20%;" class="text-center">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="item in clasificaciones" :key="item.Id">
                        <th scope="row">{{ item.Id }}</th>
                        <td>
                            <span class="badge bg-dark text-white fw-mono" style="font-family: monospace;">
                                {{ item.cog }}
                            </span>
                        </td>
                        <td>{{ item.clasificacion }}</td>
                        <td>
                            <span class="badge bg-light text-dark border shadow-sm">
                                <i class="bi bi-journal-bookmark me-1"></i>
                                {{ item.nombre_partida || 'Sin asignar' }}
                            </span>
                        </td>
                        <td>
                            <div class="d-flex justify-content-center">
                                <button @click="openEditModal(item.Id)" class="btn btn-sm me-2 btn-edit shadow-sm" title="Editar"
                                    data-bs-toggle="modal" data-bs-target="#clasificadorInternoModal">
                                    <i class="bi bi-pencil-square me-1"></i>Editar
                                </button>
                                <button @click="deleteClasificacion(item.Id)" class="btn btn-sm btn-delete shadow-sm" title="Eliminar">
                                    <i class="bi bi-trash-fill me-1"></i>Borrar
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
                        <a class="page-link shadow-none" href="#" @click.prevent="changePage(currentPage - 1)"> Anterior </a>
                    </li>
                    <template v-for="(page, index) in displayedPages" :key="index">
                        <li v-if="page === '...'" class="page-item disabled">
                            <span class="page-link border-0">...</span>
                        </li>
                        <li v-else class="page-item" :class="{ active: currentPage === page }">
                            <a class="page-link shadow-none" href="#" @click.prevent="changePage(page)"
                                :style="currentPage === page ? { backgroundColor: '#FF8F00', borderColor: '#FF8F00', color: '#000' } : { color: '#000' }">
                                {{ page }}
                            </a>
                        </li>
                    </template>
                    <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                        <a class="page-link shadow-none" href="#" @click.prevent="changePage(currentPage + 1)"> Siguiente </a>
                    </li>
                </ul>
            </nav>
        </div>
    </div>

    <div v-if="!loading && !error && !clasificaciones.length" class="text-center py-5">
        <i class="bi bi-inbox text-muted display-1"></i>
        <p class="mt-3 text-muted">No se encontraron registros.</p>
    </div>

    <router-link to="/dashboard" class="btn btn-secondary mt-5">
        <i class="bi bi-arrow-left me-2"></i>Volver al Dashboard
    </router-link>

    <ClasificadorInternoFormModal 
        :editing-clasificador-interno-id="currentEditingId"
        @clasificacion-created-updated="handleClasificacionCreatedUpdated" 
        ref="clasificadorInternoModalRef" 
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../services/api.js';
import ClasificadorInternoFormModal from '../components/ClasificadorInternoFormModal.vue';
import Swal from 'sweetalert2';

// Estética Institucional
const colorPrimario = '#4C0000';
const colorClaro = '#FFFFFF';

const clasificaciones = ref([]);
const loading = ref(true);
const error = ref(null);

// Paginación
const currentPage = ref(1);
const totalRecords = ref(0);
const itemsPerPage = 10;
const totalPages = computed(() => Math.ceil(totalRecords.value / itemsPerPage));

const currentEditingId = ref(null);
const clasificadorInternoModalRef = ref(null);
const API_URL_PATH = '/api/clasificador-interno';

/**
 * Obtiene los datos del servidor (incluye cog y nombre_partida)
 */
const fetchClasificaciones = async () => {
    loading.value = true;
    error.value = null;
    try {
        const response = await api.get(API_URL_PATH, {
            params: { page: currentPage.value, limit: itemsPerPage }
        });
        // Accedemos a response.data.data según la estructura del controlador
        clasificaciones.value = response.data.data || [];
        totalRecords.value = response.data.total || 0;
    } catch (err) {
        error.value = 'Error al conectar con el servidor.';
        console.error(err);
    } finally {
        loading.value = false;
    }
};

/**
 * Lógica para mostrar números de página (con puntos suspensivos)
 */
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

const changePage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
        fetchClasificaciones();
    }
};

const handleClasificacionCreatedUpdated = () => {
    currentPage.value = 1;
    fetchClasificaciones();
};

const openCreateModal = () => {
    currentEditingId.value = null;
    if (clasificadorInternoModalRef.value) {
        clasificadorInternoModalRef.value.resetMessages();
    }
};

const openEditModal = (id) => { 
    currentEditingId.value = id; 
};

const deleteClasificacion = async (id) => {
    const result = await Swal.fire({
        title: '¿Desea eliminar este registro?',
        text: 'Esta acción es irreversible y podría afectar otros módulos.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: colorPrimario,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
        try {
            await api.delete(`${API_URL_PATH}/${id}`);
            fetchClasificaciones();
            Swal.fire({ 
                toast: true, 
                position: 'top-end', 
                icon: 'success', 
                title: 'Eliminado correctamente', 
                showConfirmButton: false, 
                timer: 2000 
            });
        } catch (err) {
            const msg = err.response?.data?.mensaje || 'Error al eliminar.';
            Swal.fire('Error', msg, 'error');
        }
    }
};

onMounted(fetchClasificaciones);
</script>

<style scoped>
.container { max-width: 1100px; }
.card { background-color: #ffffff; }

.pagination .page-link {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 32px;
    min-width: 32px;
    padding: 0 8px;
    border-radius: 4px !important;
    margin: 0 2px;
    font-size: 0.85rem;
}

.btn-edit { background-color: #FF8F00; color: #000; font-weight: 500; }
.btn-edit:hover { background-color: #e68200; }

.btn-delete { background-color: #D32F2F; color: #fff; font-weight: 500; }
.btn-delete:hover { background-color: #b71c1c; }

.badge { font-size: 0.8rem; padding: 0.5em 0.8em; }
.spin { animation: spin 1s linear infinite; }
@keyframes spin { 100% { transform: rotate(360deg); } }

.mt-5 { margin-bottom: 3rem; }
</style>