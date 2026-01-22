<template>
  <div class="container-fluid px-4 py-5">
    <h1 class="mb-4 fw-bold" :style="{ color: colorPrimario }">
        <i class="bi bi-box-seam-fill me-2"></i>Gestión de Clasificación por Objeto del Gasto
    </h1>
    <p class="lead text-muted">Administración de la estructura de Gasto (Conceptos y Partidas), incluyendo parámetros contables, depreciación y vida útil.</p>

    <ul class="nav nav-tabs mb-4" id="objetoGastoTabs" role="tablist">
        <li class="nav-item" role="presentation">
            <button class="nav-link fw-semibold" :class="{ 'active': activeTab === 'conceptos' }" 
                @click="activeTab = 'conceptos'"
                id="conceptos-tab" data-bs-toggle="tab" data-bs-target="#conceptos-pane" type="button" role="tab" :style="activeTab === 'conceptos' ? activeTabStyle : inactiveTabStyle">
                Conceptos de Gasto ({{ conceptos.length }})
            </button>
        </li>
        <li class="nav-item" role="presentation">
            <button class="nav-link fw-semibold" :class="{ 'active': activeTab === 'partidas' }" 
                @click="activeTab = 'partidas'"
                id="partidas-tab" data-bs-toggle="tab" data-bs-target="#partidas-pane" type="button" role="tab" :style="activeTab === 'partidas' ? activeTabStyle : inactiveTabStyle">
                Partidas Presupuestales ({{ partidas.length }})
            </button>
        </li>
    </ul>

    <div class="tab-content" id="objetoGastoTabsContent">
        
        <div class="tab-pane fade" :class="{ 'show active': activeTab === 'conceptos' }" id="conceptos-pane" role="tabpanel" tabindex="0">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h3 class="h5 text-muted mb-0">Administración de Conceptos</h3>
                <button class="btn btn-lg fw-semibold" :style="{ backgroundColor: colorPrimario, color: colorClaro }" data-bs-toggle="modal" data-bs-target="#conceptoModal" @click="openCreateConceptoModal">
                    <i class="bi bi-plus-circle-fill me-2"></i>Registrar Nuevo Concepto
                </button>
            </div>

            <div v-if="loadingConceptos" class="alert alert-info border-0 shadow-sm">
                <i class="bi bi-arrow-clockwise spin me-2"></i>Cargando conceptos...
            </div>

            <div v-if="!loadingConceptos && !errorConceptos && conceptos.length" class="card border-0 shadow-lg">
              <div class="table-responsive">
                <table class="table table-striped table-hover mb-0 align-middle">
                    <thead :style="{ backgroundColor: colorPrimario, color: colorClaro }">
                        <tr>
                            <th scope="col" style="width: 80px;">ID</th>
                            <th scope="col">Concepto de Gasto</th>
                            <th scope="col">Cuenta</th>
                            <th scope="col">Cve. Partida Genérica</th>
                            <th scope="col" class="text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="concepto in paginatedConceptos" :key="concepto.Id">
                            <th scope="row">{{ concepto.Id }}</th>
                            <td>{{ concepto.concepto }}</td>
                            <td><span class="badge bg-light text-dark border">{{ concepto.cuenta || 'N/A' }}</span></td>
                            <td>{{ concepto.cve_partida_generica || 'N/A' }}</td>
                            <td>
                                <div class="d-flex justify-content-center">
                                    <button @click="openEditConceptoModal(concepto.Id)" class="btn btn-sm me-2" :style="{ backgroundColor: colorAdvertencia, color: colorOscuro }" data-bs-toggle="modal" data-bs-target="#conceptoModal">
                                        <i class="bi bi-pencil-square"></i>
                                    </button>
                                    <button @click="deleteConcepto(concepto.Id)" class="btn btn-sm" :style="{ backgroundColor: colorPeligro, color: colorClaro }">
                                        <i class="bi bi-trash-fill"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
              </div>
              <div class="card-footer bg-white d-flex justify-content-between align-items-center py-3">
                  <div class="text-muted small">
                      Mostrando {{ conceptos.length > 0 ? (currentPageConceptos - 1) * itemsPerPage + 1 : 0 }} - {{ Math.min(currentPageConceptos * itemsPerPage, conceptos.length) }} de {{ conceptos.length }} registros.
                  </div>
                  <nav>
                      <ul class="pagination pagination-sm mb-0">
                          <li class="page-item" :class="{ disabled: currentPageConceptos === 1 }">
                              <button class="page-link" @click="currentPageConceptos--">Anterior</button>
                          </li>
                          <li v-for="page in totalPagesConceptos" :key="page" class="page-item" :class="{ active: currentPageConceptos === page }">
                              <button class="page-link" @click="currentPageConceptos = page">{{ page }}</button>
                          </li>
                          <li class="page-item" :class="{ disabled: currentPageConceptos === totalPagesConceptos }">
                              <button class="page-link" @click="currentPageConceptos++">Siguiente</button>
                          </li>
                      </ul>
                  </nav>
              </div>
            </div>
        </div>

        <div class="tab-pane fade" :class="{ 'show active': activeTab === 'partidas' }" id="partidas-pane" role="tabpanel" tabindex="0">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h3 class="h5 text-muted mb-0">Administración de Partidas</h3>
                <button class="btn btn-lg fw-semibold" :style="{ backgroundColor: colorPrimario, color: colorClaro }" data-bs-toggle="modal" data-bs-target="#partidaModal" @click="openCreatePartidaModal" :disabled="conceptos.length === 0">
                    <i class="bi bi-plus-circle-fill me-2"></i>Nueva Partida
                </button>
            </div>

            <div v-if="!loadingPartidas && !errorPartidas && partidas.length" class="card border-0 shadow-lg">
              <div class="table-responsive">
                <table class="table table-striped table-hover mb-0 align-middle" style="font-size: 0.9rem;">
                    <thead :style="{ backgroundColor: colorPrimario, color: colorClaro }">
                        <tr>
                            <th scope="col">ID</th>
                            <th scope="col">Partida Presupuestal</th>
                            <th scope="col">Cuenta</th>
                            <th scope="col">Cve. Genérica</th>
                            <th scope="col">Cuenta Contable</th>
                            <th scope="col">Concepto Asociado</th>
                            <th scope="col" class="text-end">Deprec. (%)</th>
                            <th scope="col" class="text-end">Vida Útil</th>
                            <th scope="col" class="text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="partida in paginatedPartidas" :key="partida.Id">
                            <th scope="row">{{ partida.Id }}</th>
                            <td class="fw-bold">{{ partida.partida }}</td>
                            <td><code>{{ partida.cuenta || '-' }}</code></td>
                            <td>{{ partida.cve_partida_genérica || '-' }}</td>
                            <td><code>{{ partida.cuenta_contable || '-' }}</code></td>
                            <td><small class="text-muted">{{ partida.concepto_nombre }}</small></td>
                            <td class="text-end fw-bold text-primary">{{ partida.depreciacion ? parseFloat(partida.depreciacion).toFixed(2) : '0.00' }}%</td>
                            <td class="text-end">{{ partida.vida_util }} años</td>
                            <td>
                                <div class="d-flex justify-content-center">
                                    <button @click="openEditPartidaModal(partida.Id)" class="btn btn-sm me-2" :style="{ backgroundColor: colorAdvertencia, color: colorOscuro }" data-bs-toggle="modal" data-bs-target="#partidaModal">
                                        <i class="bi bi-pencil-square"></i>
                                    </button>
                                    <button @click="deletePartida(partida.Id)" class="btn btn-sm" :style="{ backgroundColor: colorPeligro, color: colorClaro }">
                                        <i class="bi bi-trash-fill"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
              </div>
              <div class="card-footer bg-white d-flex justify-content-between align-items-center py-3">
                  <div class="text-muted small">
                      Mostrando {{ partidas.length > 0 ? (currentPagePartidas - 1) * itemsPerPage + 1 : 0 }} - {{ Math.min(currentPagePartidas * itemsPerPage, partidas.length) }} de {{ partidas.length }} registros.
                  </div>
                  <nav>
                      <ul class="pagination pagination-sm mb-0">
                          <li class="page-item" :class="{ disabled: currentPagePartidas === 1 }">
                              <button class="page-link" @click="currentPagePartidas--">Anterior</button>
                          </li>
                          <li v-for="page in totalPagesPartidas" :key="page" class="page-item" :class="{ active: currentPagePartidas === page }">
                              <button class="page-link" @click="currentPagePartidas = page">{{ page }}</button>
                          </li>
                          <li class="page-item" :class="{ disabled: currentPagePartidas === totalPagesPartidas }">
                              <button class="page-link" @click="currentPagePartidas++">Siguiente</button>
                          </li>
                      </ul>
                  </nav>
              </div>
            </div>
        </div>
    </div>

    <router-link to="/dashboard" class="btn btn-secondary mt-5">
        <i class="bi bi-arrow-left me-2"></i>Volver al Panel de Control
    </router-link>
    
    <ConceptoFormModal :editing-concepto-id="currentEditingConceptoId" @concepto-created-updated="handleConceptoCreatedUpdated" ref="conceptoModalRef" />
    <PartidaFormModal :editing-partida-id="currentEditingPartidaId" :conceptos="conceptos" @partida-created-updated="handlePartidaCreatedUpdated" ref="partidaModalRef" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../services/api';
import ConceptoFormModal from '../components/ConceptoFormModal.vue'; 
import PartidaFormModal from '../components/PartidaFormModal.vue'; 
import Swal from 'sweetalert2';

// Colores institucionales
const colorPrimario = '#4C0000'; 
const colorAdvertencia = '#FF8F00'; 
const colorPeligro = '#F44336'; 
const colorClaro = '#FFFFFF'; 
const colorOscuro = '#000000'; 

const activeTab = ref('conceptos');

// Paginación
const itemsPerPage = 10;
const currentPageConceptos = ref(1);
const currentPagePartidas = ref(1);

const totalPagesConceptos = computed(() => Math.ceil(conceptos.value.length / itemsPerPage));
const paginatedConceptos = computed(() => {
    const start = (currentPageConceptos.value - 1) * itemsPerPage;
    return conceptos.value.slice(start, start + itemsPerPage);
});

const totalPagesPartidas = computed(() => Math.ceil(partidas.value.length / itemsPerPage));
const paginatedPartidas = computed(() => {
    const start = (currentPagePartidas.value - 1) * itemsPerPage;
    return partidas.value.slice(start, start + itemsPerPage);
});

const activeTabStyle = computed(() => ({ backgroundColor: colorPrimario, color: colorClaro, borderColor: colorPrimario }));
const inactiveTabStyle = computed(() => ({ color: colorPrimario, backgroundColor: colorClaro, borderColor: '#dee2e6' }));

const conceptos = ref([]);
const partidas = ref([]);
const loadingConceptos = ref(true);
const errorConceptos = ref(null);
const loadingPartidas = ref(true);
const errorPartidas = ref(null);

const API_CONCEPTOS_PATH = '/api/objeto-gasto/conceptos';
const API_PARTIDAS_PATH = '/api/objeto-gasto/partidas';

const currentEditingConceptoId = ref(null); 
const conceptoModalRef = ref(null); 
const currentEditingPartidaId = ref(null); 
const partidaModalRef = ref(null); 

const fetchConceptos = async () => {
    loadingConceptos.value = true;
    try {
        const response = await api.get(API_CONCEPTOS_PATH);
        conceptos.value = response.data;
        currentPageConceptos.value = 1;
    } catch (err) {
        errorConceptos.value = 'Error al cargar conceptos.';
    } finally {
        loadingConceptos.value = false;
    }
};

const fetchPartidas = async () => {
    loadingPartidas.value = true;
    try {
        const response = await api.get(API_PARTIDAS_PATH);
        partidas.value = response.data;
        currentPagePartidas.value = 1;
    } catch (err) {
        errorPartidas.value = 'Error al cargar partidas.';
    } finally {
        loadingPartidas.value = false;
    }
};

const openCreateConceptoModal = () => { currentEditingConceptoId.value = null; if (conceptoModalRef.value) conceptoModalRef.value.resetMessages(); };
const openEditConceptoModal = (id) => { currentEditingConceptoId.value = id; };
const openCreatePartidaModal = () => { currentEditingPartidaId.value = null; if (partidaModalRef.value) partidaModalRef.value.resetMessages(); };
const openEditPartidaModal = (id) => { currentEditingPartidaId.value = id; };

const deleteConcepto = async (id) => {
    const result = await Swal.fire({ title: '⚠️ Confirmar', text: `¿Eliminar Concepto ID ${id}?`, icon: 'warning', showCancelButton: true, confirmButtonColor: colorPrimario, cancelButtonColor: colorPeligro, confirmButtonText: 'Eliminar' });
    if (result.isConfirmed) {
        try {
            await api.delete(`${API_CONCEPTOS_PATH}/${id}`);
            handleConceptoCreatedUpdated();
        } catch (err) {
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar el concepto. Verifique que no tenga partidas asociadas.' });
        }
    }
};

const deletePartida = async (id) => {
    const result = await Swal.fire({ title: '⚠️ Confirmar', text: `¿Eliminar Partida ID ${id}?`, icon: 'warning', showCancelButton: true, confirmButtonColor: colorPrimario, cancelButtonColor: colorPeligro, confirmButtonText: 'Eliminar' });
    if (result.isConfirmed) {
        try {
            await api.delete(`${API_PARTIDAS_PATH}/${id}`);
            handlePartidaCreatedUpdated();
        } catch (err) {
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar la partida.' });
        }
    }
};

const handleConceptoCreatedUpdated = () => { fetchConceptos(); fetchPartidas(); };
const handlePartidaCreatedUpdated = () => { fetchPartidas(); };

onMounted(() => { fetchConceptos(); fetchPartidas(); });
</script>

<style scoped>
.table thead th { font-weight: 600; vertical-align: middle; white-space: nowrap; }
.table tbody tr:hover { background-color: #f8f9fa; }
.spin { animation: spin 1s linear infinite; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

.card-footer { border-top: 1px solid #edf2f7; }
.pagination .page-link {
    color: #4a5568;
    background-color: #f8f9fa;
    border: 1px solid #e2e8f0;
    padding: 0.4rem 0.75rem;
    cursor: pointer;
}
.pagination .page-item.active .page-link {
    background-color: #FF8F00 !important; 
    border-color: #FF8F00 !important;
    color: white !important;
    font-weight: bold;
}
.pagination .page-item.disabled .page-link {
    background-color: #edf2f7;
    color: #a0aec0;
    cursor: not-allowed;
}
code { color: #d63384; word-wrap: break-word; }
</style>