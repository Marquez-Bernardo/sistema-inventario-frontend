<template>
  <div class="container py-5">
    <h1 class="mb-4 fw-bold" :style="{ color: colorPrimario }">
        <i class="bi bi-building-fill-gear me-2"></i>Gestión de Puestos
    </h1>
    <p class="lead text-muted">Administración y mantenimiento de los puestos disponibles en la organización.</p>

    <div class="d-flex justify-content-end mb-3">
      <button class="btn btn-lg fw-semibold" 
        :style="{ backgroundColor: colorPrimario, color: colorClaro }" 
        data-bs-toggle="modal" 
        data-bs-target="#puestoModal" 
        @click="openCreateModal">
        <i class="bi bi-plus-circle-fill me-2"></i>Registrar Nuevo Puesto
      </button>
    </div>

    <div v-if="loading" class="alert alert-info border-0 shadow-sm">
        <i class="bi bi-arrow-clockwise spin me-2"></i>Cargando puestos...
    </div>
    <div v-if="error" class="alert alert-danger border-0 shadow-sm">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>Error al cargar puestos: {{ error }}
    </div>

    <div v-if="!loading && !error && puestos.length" class="card border-0 shadow-lg mb-4">
      <div class="table-responsive">
        <table class="table table-striped table-hover mb-0">
          <thead :style="{ backgroundColor: colorPrimario, color: colorClaro }">
            <tr>
              <th scope="col" style="width: 15%;">ID</th>
              <th scope="col" style="width: 65%;">Nombre del Puesto</th>
              <th scope="col" style="width: 20%;" class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="puesto in puestos" :key="puesto.Id">
              <th scope="row">{{ puesto.Id }}</th>
              <td>{{ puesto.nombre_puesto }}</td>
              <td>
                <div class="d-flex justify-content-center">
                  <button @click="openEditModal(puesto.Id)" class="btn btn-sm me-2" title="Editar Registro"
                    :style="{ backgroundColor: colorAdvertencia, color: colorOscuro }"
                    data-bs-toggle="modal" data-bs-target="#puestoModal">
                    <i class="bi bi-pencil-square me-1"></i>Editar
                  </button>

                  <button @click="deletePuesto(puesto.Id)" class="btn btn-sm" title="Eliminar Puesto"
                    :style="{ backgroundColor: colorPeligro, color: colorClaro }">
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
                      <a class="page-link shadow-none" href="#" @click.prevent="changePage(currentPage - 1)"> Anterior </a>
                  </li>

                  <template v-for="(page, index) in displayedPages" :key="index">
                      <li v-if="page === '...'" class="page-item disabled">
                          <span class="page-link border-0">...</span>
                      </li>
                      <li v-else class="page-item" :class="{ active: currentPage === page }">
                          <a class="page-link shadow-none" href="#" @click.prevent="changePage(page)"
                              :style="currentPage === page ? { backgroundColor: colorAdvertencia, borderColor: colorAdvertencia, color: colorOscuro } : { color: colorOscuro }">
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

    <div v-if="!loading && !error && puestos.length === 0" class="alert alert-warning mt-4 border-0 shadow-sm">
        <i class="bi bi-info-circle me-2"></i>No se encontraron puestos registrados.
    </div>

    <router-link to="/dashboard" class="btn btn-secondary mt-5">
        <i class="bi bi-arrow-left me-2"></i>Volver al Panel de Control
    </router-link>

    <PuestoFormModal :editing-puesto-id="currentEditingId" @puesto-created-updated="handlePuestoCreatedUpdated"
      ref="puestoModalRef" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../services/api.js'; 
import PuestoFormModal from '../components/PuestoFormModal.vue';
import Swal from 'sweetalert2';

// --- Paleta de Colores ---
const colorPrimario = '#4C0000';
const colorAdvertencia = '#FF8F00';
const colorPeligro = '#F44336';
const colorClaro = '#FFFFFF';
const colorOscuro = '#000000';

const puestos = ref([]);
const loading = ref(true);
const error = ref(null);

// --- ESTADO DE PAGINACIÓN ---
const currentPage = ref(1);
const totalRecords = ref(0);
const itemsPerPage = 10;

const totalPages = computed(() => Math.ceil(totalRecords.value / itemsPerPage));

// Lógica de puntos suspensivos unificada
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

        for (let i = start; i <= end; i++) {
            range.push(i);
        }

        if (current < total - 3) range.push('...');
        range.push(total);
    }
    return range;
});

const currentEditingId = ref(null);
const puestoModalRef = ref(null);

const fetchPuestos = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await api.get('/api/puestos', {
        params: {
            page: currentPage.value,
            limit: itemsPerPage
        }
    });
    puestos.value = response.data.data; 
    totalRecords.value = response.data.total;
  } catch (err) {
    console.error("Error fetching puestos:", err);
    error.value = 'No se pudo conectar con el servidor.';
  } finally {
    loading.value = false;
  }
};

const changePage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
        fetchPuestos();
    }
};

const openCreateModal = () => {
  currentEditingId.value = null;
  if (puestoModalRef.value) puestoModalRef.value.resetMessages();
};

const openEditModal = (id) => { currentEditingId.value = id; };
const handlePuestoCreatedUpdated = () => { fetchPuestos(); };

const deletePuesto = async (id) => {
  const result = await Swal.fire({ 
    title: '⚠️ Confirmar Eliminación',
    text: `¿Está seguro de eliminar el puesto?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: colorPrimario,
    confirmButtonText: 'Sí, Eliminar'
  });

  if (result.isConfirmed) {
    try {
      await api.delete(`/api/puestos/${id}`);
      fetchPuestos();
    } catch (err) { }
  }
};

onMounted(fetchPuestos);
</script>

<style scoped>
.container { max-width: 900px; }
.card { background-color: #ffffff; z-index: 1; position: relative; }

/* Estilo unificado de botones de página (Cuadrados) */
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

/* Separación para evitar que el botón de volver choque con el footer */
.mt-5 { margin-bottom: 3rem; }
</style>