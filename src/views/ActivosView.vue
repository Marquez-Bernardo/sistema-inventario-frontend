<template>
    <div class="container-fluid px-4 py-5">
        <h1 class="mb-4 fw-bold" :style="{ color: colorPrimario }">
            <i class="bi bi-cpu me-2"></i>Gestión de Activos Fijos
        </h1>
        <p class="lead text-muted">Inventario centralizado y administración de activos fijos institucionales.</p>

        <div class="d-flex justify-content-end mb-3 gap-2">
            <button class="btn btn-lg fw-semibold text-white" style="background-color: #1a237e;"
                @click="irAReporteDepreciacion">
                <i class="bi bi-graph-down-arrow me-2"></i>Reporte Depreciación
            </button>

            <button class="btn btn-lg fw-semibold text-white" style="background-color: #512da8;"
                @click="irATraspasoMasivo">
                <i class="bi bi-arrow-left-right me-2"></i>Traspaso Masivo
            </button>

            <button class="btn btn-lg fw-semibold text-white" style="background-color: #004d40;"
                @click="irAReporteGeneral">
                <i class="bi bi-file-earmark-pdf-fill me-2"></i>Reporte General
            </button>

            <button class="btn btn-lg fw-semibold" :style="{ backgroundColor: colorPrimario, color: colorClaro }"
                data-bs-toggle="modal" data-bs-target="#activoModal" @click="openCreateActivoModal">
                <i class="bi bi-plus-circle-fill me-2"></i>Registrar Nuevo Activo
            </button>
        </div>

        <div v-if="loadingActivos" class="alert alert-info border-0 shadow-sm">
            <i class="bi bi-arrow-clockwise spin me-2"></i>Cargando listado de activos...
        </div>
        <div v-if="errorActivos" class="alert alert-danger border-0 shadow-sm">
            <i class="bi bi-exclamation-triangle-fill me-2"></i>Error al cargar datos: {{ errorActivos }}
        </div>

        <div v-if="!loadingActivos && !errorActivos" class="card border-0 shadow-sm mb-4">
            <div class="table-responsive shadow-sm border rounded">
                <table class="table table-sm table-hover mb-0 align-top custom-table">
                    <thead>
                        <tr>
                            <th class="sticky-col-start">TAG</th>
                            <th>Descripción</th>
                            <th>C. Mayor</th>
                            <th>C. Registro</th>
                            <th>COG</th>
                            <th>C. CONAC</th>
                            <th>No. Serie</th>
                            <th>Marca</th>
                            <th>Modelo</th>
                            <th>Proveedor</th>
                            <th>Póliza</th>
                            <th>Factura</th>
                            <th class="text-end">Costo</th>
                            <th>Estado</th>
                            <th>Adquisición</th>
                            <th>Depreciación</th>
                            <th>Fuente</th>
                            <th>Clasificación</th>
                            <th>Partida</th>
                            <th>Área</th>
                            <th>Ubicación</th>
                            <th>Responsable</th>
                            <th class="text-center sticky-col-end">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="activo in activos" :key="activo.id">
                            <td class="sticky-tag fw-bold">{{ activo.tag }}</td>
                            <td class="text-wrap-desc">
                                {{ activo.descripcion }}
                            </td>
                            <td class="text-mono">{{ activo.cuenta_mayor }}</td>
                            <td class="text-mono">{{ activo.cuenta_registro }}</td>
                            <td><span class="badge badge-cog text-dark">{{ activo.cog }}</span></td>
                            <td class="text-mono">{{ activo.cuenta_conac }}</td>
                            <td>{{ activo.no_serie || '—' }}</td>
                            <td>{{ activo.marca }}</td>
                            <td>{{ activo.modelo }}</td>
                            <td>{{ activo.proveedor }}</td>
                            <td>{{ activo.poliza || '—' }}</td>
                            <td>{{ activo.factura || '—' }}</td>
                            <td class="text-end fw-bold text-dark">
                                ${{ activo.costo ? parseFloat(activo.costo).toLocaleString('es-MX',
                                    { minimumFractionDigits: 2 }) : '0.00' }}
                            </td>
                            <td>
                                <span
                                    :class="['status-dot', activo.estado === 'ALTA' ? 'bg-success' : 'bg-danger']"></span>
                                <small>{{ activo.estado }}</small>
                            </td>
                            <td>{{ activo.fecha_adquisicion }}</td>
                            <td>{{ activo.fecha_inicio_depreciacion_formateada }}</td>
                            <td><small>{{ activo.fuente_nombre }}</small></td>
                            <td><small>{{ activo.clasificacion_nombre }}</small></td>
                            <td><small>{{ activo.partida_nombre }}</small></td>
                            <td>{{ activo.area_nombre }}</td>
                            <td>{{ activo.ubicacion_nombre }}</td>
                            <td>{{ activo.responsable_nombre }}</td>
                            <td>
                                <div class="d-flex justify-content-center">
                                    <button @click="openEditActivoModal(activo.id)" class="btn btn-sm me-1"
                                        :style="{ backgroundColor: colorAdvertencia, color: colorOscuro }"
                                        title="Modificar Registro" data-bs-toggle="modal" data-bs-target="#activoModal">
                                        <i class="bi bi-pencil-square"></i>
                                    </button>
                                    <button @click="irAHistorial(activo.tag)" class="btn btn-sm me-1 text-white"
                                        style="background-color: #455a64;" title="Ver Historial de Cambios">
                                        <i class="bi bi-clock-history"></i>
                                    </button>
                                    <button v-if="activo.estado === 'ALTA'"
                                        @click="handleBaja(activo.id_activo, activo.tag)"
                                        class="btn btn-sm me-1 text-white" :style="{ backgroundColor: colorPeligro }"
                                        title="Dar de Baja">
                                        <i class="bi bi-arrow-down-circle-fill"></i>
                                    </button>
                                    <button v-else @click="handleAlta(activo.id_activo, activo.tag)"
                                        class="btn btn-sm me-1 text-white" style="background-color: #2e7d32;"
                                        title="Dar de Alta">
                                        <i class="bi bi-arrow-up-circle-fill"></i>
                                    </button>
                                    <button class="btn btn-sm me-1"
                                        :style="{ backgroundColor: colorAcento, color: colorOscuro }"
                                        @click="openImageManager(activo.tag)" title="Ver/Administrar Imágenes">
                                        <i class="bi bi-images"></i>
                                    </button>
                                    <button class="btn btn-sm"
                                        :style="{ backgroundColor: colorExito, color: colorOscuro }"
                                        @click="openPDF(activo.tag)" title="Descargar Expediente PDF">
                                        <i class="bi bi-file-earmark-pdf-fill"></i>
                                    </button>
                                    <button class="btn btn-sm btn-outline-success ms-1"
                                        title="Registrar Ubicación Actual" @click="registerLocation(activo)">
                                        <i class="bi bi-geo-alt-fill"></i>
                                    </button>
                                    <button v-if="activo.latitud" class="btn btn-sm btn-outline-primary ms-1"
                                        title="Ver en Mapa" data-bs-toggle="modal" data-bs-target="#mapaModal"
                                        @click="verMapa(activo)">
                                        <i class="bi bi-eye-fill"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                        <tr v-if="activos.length === 0">
                            <td colspan="9" class="text-center py-4 text-muted">
                                <i class="bi bi-info-circle me-2"></i>No se encontraron activos registrados en el
                                sistema.
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div v-if="totalPages > 1"
                class="d-flex justify-content-between align-items-center p-3 border-top bg-white">
                <small class="text-muted">
                    Mostrando {{ (currentPage - 1) * perPage + 1 }} - {{ Math.min(currentPage * perPage, totalRecords)
                    }} de {{ totalRecords }} registros.
                </small>
                <nav>
                    <ul class="pagination pagination-sm mb-0">
                        <li class="page-item" :class="{ disabled: currentPage === 1 }">
                            <a class="page-link shadow-none" href="#" @click.prevent="goToPage(currentPage - 1)">
                                Anterior </a>
                        </li>

                        <template v-for="page in displayedPages" :key="page">
                            <li v-if="page === '...'" class="page-item disabled">
                                <span class="page-link border-0">...</span>
                            </li>
                            <li v-else class="page-item" :class="{ active: currentPage === page }">
                                <a class="page-link shadow-none" href="#" @click.prevent="goToPage(page)"
                                    :style="currentPage === page ? { backgroundColor: colorAdvertencia, borderColor: colorAdvertencia, color: colorOscuro } : { color: colorOscuro }">
                                    {{ page }}
                                </a>
                            </li>
                        </template>

                        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                            <a class="page-link shadow-none" href="#" @click.prevent="goToPage(currentPage + 1)">
                                Siguiente </a>
                        </li>
                    </ul>
                </nav>
            </div>
        </div>

        <router-link to="/dashboard" class="btn btn-secondary mt-5">
            <i class="bi bi-arrow-left me-2"></i>Volver al Panel de Control
        </router-link>

        <ActivoFormModal :editing-activo-id="currentEditingActivoId"
            @activo-created-updated="handleActivoCreatedUpdated" ref="activoModalRef" />
        <ImageManagerModal ref="imageModalRef" />

        <div class="modal fade" id="mapaModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title">
                            <i class="bi bi-map-fill me-2"></i>Ubicación del Activo: {{ seleccionadoParaMapa?.tag }}
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body p-0">
                        <div v-if="seleccionadoParaMapa?.latitud" class="ratio ratio-16x9">
                            <iframe
                                :src="`https://www.google.com/maps?q=${seleccionadoParaMapa.latitud},${seleccionadoParaMapa.longitud}&z=15&output=embed`"
                                style="border:0;" allowfullscreen="" loading="lazy">
                            </iframe>
                        </div>
                        <div v-else class="p-5 text-center">
                            <i class="bi bi-geo-slash text-danger display-1"></i>
                            <p class="mt-3">Este activo no tiene coordenadas registradas.</p>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../services/api.js';
import ActivoFormModal from '../components/ActivoFormModal.vue';
import ImageManagerModal from '../components/ImageManagerModal.vue';
import Swal from 'sweetalert2';
import { useRouter } from 'vue-router';

const colorPrimario = '#4C0000';
const colorAcento = '#FF8F00';
const colorAdvertencia = '#FF8F00';
const colorPeligro = '#F44336';
const colorExito = '#4BD400';
const colorClaro = '#FFFFFF';
const colorOscuro = '#000000';

const router = useRouter();

const activos = ref([]);
const loadingActivos = ref(true);
const errorActivos = ref(null);
const PATH_ACTIVOS = '/api/activos';
const currentEditingActivoId = ref(null);
const activoModalRef = ref(null);
const imageModalRef = ref(null);
const seleccionadoParaMapa = ref(null);
const currentPage = ref(1);
const perPage = ref(10);
const totalRecords = ref(0);
const seleccionado = ref(null);

const totalPages = computed(() => Math.ceil(totalRecords.value / perPage.value));

// Lógica para mostrar: 1 2 3 ... 24
const displayedPages = computed(() => {
    const total = totalPages.value;
    const current = currentPage.value;
    const range = [];
    const rangeWithDots = [];
    let l;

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
    return [...new Set(range)];
});

const goToPage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
        fetchActivos();
    }
};

const verMapa = (activo) => {
    seleccionadoParaMapa.value = activo;
};

const irAReporteGeneral = () => {
    router.push({ name: 'ReporteGeneral' });
};

const irATraspasoMasivo = () => {
    router.push({ name: 'TraspasoMasivo' }); 
};

const irAReporteDepreciacion = () => {
    router.push({ name: 'ReporteDepreciacion' }); 
};

const irAHistorial = (tag) => {
    router.push({ 
        name: 'HistorialActivos',
        query: { tag: tag }
    }); 
};

const fetchActivos = async () => {
    loadingActivos.value = true;
    errorActivos.value = null;
    try {
        const response = await api.get(PATH_ACTIVOS, {
            params: { page: currentPage.value, limit: perPage.value }
        });
        const rawData = response.data.data || [];
        totalRecords.value = response.data.total || 0;

        activos.value = rawData.map(activo => ({
            ...activo,
            fecha_adquisicion: activo.fecha_adquisicion
                ? new Date(activo.fecha_adquisicion).toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' })
                : 'N/A',
            // Añadimos el formateo para la fecha de depreciación
            fecha_inicio_depreciacion_formateada: activo.fecha_inicio_depreciacion
                ? new Date(activo.fecha_inicio_depreciacion).toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' })
                : 'N/A'
        }));
    } catch (err) {
        errorActivos.value = 'No se pudo conectar con el servidor.';
        activos.value = [];
    } finally {
        loadingActivos.value = false;
    }
};

const openCreateActivoModal = () => {
    currentEditingActivoId.value = null;
    if (activoModalRef.value) activoModalRef.value.resetMessages();
};

const openEditActivoModal = (id) => { currentEditingActivoId.value = id; };

// Función para dar de BAJA enviando el TAG
const handleBaja = async (id, tag) => {
    const result = await Swal.fire({
        title: '⚠️ Confirmar Baja',
        text: `¿Está seguro de dar de baja el Activo con TAG ${tag}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: colorPeligro,
        confirmButtonText: 'Sí, dar de baja'
    });

    if (result.isConfirmed) {
        try {
            // Enviamos el TAG codificado para evitar problemas con la "/"
            await api.delete(`${PATH_ACTIVOS}/${encodeURIComponent(tag)}`);
            Swal.fire('¡Éxito!', 'El estado ha cambiado a BAJA.', 'success');
            fetchActivos();
        } catch (err) {
            Swal.fire('Error', 'No se pudo procesar la baja.', 'error');
        }
    }
};

// Función para dar de ALTA enviando el TAG
const handleAlta = async (id, tag) => {
    const result = await Swal.fire({
        title: '✅ Confirmar Alta',
        text: `¿Desea reactivar el Activo con TAG ${tag}?`,
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#2e7d32',
        confirmButtonText: 'Sí, dar de alta'
    });

    if (result.isConfirmed) {
        try {
            await api.patch(`${PATH_ACTIVOS}/${encodeURIComponent(tag)}/activate`);
            Swal.fire('¡Éxito!', 'El estado ha cambiado a ALTA.', 'success');
            fetchActivos();
        } catch (err) {
            Swal.fire('Error', 'No se pudo procesar el alta.', 'error');
        }
    }
};

const registerLocation = async (activo) => {
    if (!navigator.geolocation) {
        return Swal.fire('Error', 'Tu navegador no soporta geolocalización', 'error');
    }

    const result = await Swal.fire({
        title: '¿Registrar ubicación?',
        text: `Se guardará la ubicación actual para el activo: ${activo.tag}`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, obtener y guardar',
        cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
        Swal.fire({
            title: 'Obteniendo coordenadas...',
            allowOutsideClick: false,
            didOpen: () => { Swal.showLoading(); }
        });

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const coords = {
                        latitud: position.coords.latitude,
                        longitud: position.coords.longitude
                    };

                    await api.patch(`/api/activos/${activo.id}/location`, coords);

                    Swal.fire({
                        icon: 'success',
                        title: '¡Ubicación Actualizada!',
                        text: `Coordenadas: ${coords.latitud}, ${coords.longitud}`,
                        timer: 2000
                    });

                    fetchActivos(); // Refrescar la tabla para ver cambios si es necesario
                } catch (err) {
                    Swal.fire('Error', 'No se pudo guardar la ubicación en el servidor.', 'error');
                }
            },
            (error) => {
                Swal.fire('Error', 'Permiso denegado o error de señal GPS.', 'error');
            },
            { enableHighAccuracy: true }
        );
    }
};

const handleActivoCreatedUpdated = () => fetchActivos();
const openImageManager = (tag) => { imageModalRef.value.openModal(tag); };
const openPDF = (tag) => {
    // encodeURIComponent convierte la "/" en "%2F" 
    // para que no se confunda con una subcarpeta en la ruta
    const secureTag = encodeURIComponent(tag);

    const pdfUrl = `${import.meta.env.VITE_API_BASE_URL}${PATH_ACTIVOS}/${secureTag}/pdf`;

    window.open(pdfUrl, '_blank');
};

onMounted(fetchActivos);
</script>

<style scoped>
/* Contenedor principal */
.container-fluid {
    width: 100%;
}

/* Tarjeta y Contenedor de Tabla */
.card {
    background-color: #ffffff;
    z-index: 1;
    position: relative;
}

.table-responsive {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    border-radius: 8px;
    border: 1px solid #dee2e6;
}

/* --- NUEVOS ESTILOS DE DISEÑO DE ALTA DENSIDAD --- */

.table-sm {
    font-size: 0.75rem;
    /* Letra más pequeña pero legible */
    min-width: 2500px;
    /* Asegura que todas las columnas tengan su espacio */
}

.table thead th {
    vertical-align: middle;
    background-color: #f8f9fa;
    color: #495057;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 12px 8px;
    white-space: nowrap;
}

.table tbody td {
    white-space: nowrap;
    /* Mantiene la tabla en una sola línea por fila */
    padding: 8px;
    border-bottom: 1px solid #f1f1f1;
}

/* Estilo para que la descripción sí pueda saltar de línea si es muy larga */
.text-wrap-desc {
    white-space: normal !important;
    min-width: 250px;
    max-width: 350px;
    font-size: 0.72rem;
}

/* Fuente monoespaciada para Cuentas, COG y Series (mejor lectura de códigos) */
.text-mono {
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
    font-size: 0.7rem;
    color: #6c757d;
}

/* Columnas fijas (Sticky) */
/* El TAG se queda pegado a la izquierda */
.sticky-tag {
    position: sticky;
    left: 0;
    background-color: #fdfdfd !important;
    z-index: 2;
    box-shadow: 2px 0 5px rgba(0, 0, 0, 0.05);
}

/* Las Acciones se quedan pegadas a la derecha */
.sticky-actions {
    position: sticky;
    right: 0;
    background-color: #fdfdfd !important;
    z-index: 2;
    box-shadow: -2px 0 5px rgba(0, 0, 0, 0.05);
}

/* --- ESTILOS COMPLEMENTARIOS --- */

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

.spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    100% {
        transform: rotate(360deg);
    }
}

.btn-xs {
    padding: 2px 5px;
    font-size: 0.7rem;
}

.table-hover tbody tr:hover {
    background-color: #f2f7ff !important;
    /* Azul muy tenue al pasar el mouse */
}
</style>