<template>
    <div class="modal fade" id="activoModal" tabindex="-1" aria-labelledby="activoModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-xl">
            <div class="modal-content">
                <div class="modal-header" :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                    <h5 class="modal-title" id="activoModalLabel">
                        {{ isEditing ? 'Actualización de Activo Fijo' : 'Registro de Nuevo Activo Fijo' }}
                    </h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"
                        aria-label="Cerrar"></button>
                </div>
                <form @submit.prevent="submitForm">
                    <div class="modal-body">
                        <div v-if="errorMessage" class="alert p-2"
                            :style="{ backgroundColor: colorError, color: '#FFFFFF', fontWeight: 'bold' }">
                            {{ errorMessage }}
                        </div>
                        <div v-if="loadingCatalogos" class="alert p-2 text-center"
                            :style="{ backgroundColor: colorAlerta, color: '#000000', fontWeight: 'bold' }">
                            <i class="bi bi-arrow-clockwise spin me-2"></i>Cargando catálogos de referencia...
                        </div>

                        <div class="row">
                            <div class="col-md-6 border-end">
                                <h6 :style="{ color: rojoInstitucional }" class="mb-3">👤 Información Contable</h6>

                                <div class="mb-3">
                                    <label for="tag" class="form-label">TAG (Número de Inventario) (*)</label>
                                    <input type="text" class="form-control fw-bold" id="tag" v-model="form.tag" required
                                        :disabled="isEditing" readonly>
                                    <small class="text-muted">Generado: UPQROO-AÑO-MAYOR-CONAC-COG</small>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="cuenta_mayor" class="form-label">Cuenta Mayor (Auto)</label>
                                        <input type="text" class="form-control bg-light" id="cuenta_mayor"
                                            v-model="form.cuenta_mayor" readonly>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label for="cuenta_registro" class="form-label">Cuenta Registro (Auto)</label>
                                        <input type="text" class="form-control bg-light" id="cuenta_registro"
                                            v-model="form.cuenta_registro" readonly>
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="cog" class="form-label">COG (Automático)</label>
                                        <input type="text" class="form-control bg-light" id="cog" v-model="form.cog"
                                            readonly>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label for="cuenta_conac" class="form-label">Cuenta CONAC (Auto)</label>
                                        <input type="text" class="form-control bg-light" id="cuenta_conac"
                                            v-model="form.cuenta_conac" readonly>
                                    </div>
                                </div>

                                <div class="mb-3">
                                    <label for="descripcion" class="form-label">Descripción Detallada (*)</label>
                                    <textarea class="form-control" id="descripcion" v-model="form.descripcion" rows="3"
                                        required></textarea>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="costo" class="form-label">Costo de Adquisición ($) (*)</label>
                                        <input type="number" class="form-control" id="costo" v-model.number="form.costo"
                                            step="0.01" min="0" required>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label for="fuente_id" class="form-label">Fuente de Financiamiento</label>
                                        <select class="form-select" id="fuente_id" v-model.number="form.fuente_id">
                                            <option :value="null">Seleccione Fuente</option>
                                            <option v-for="f in lookupData.fuentes" :key="f.Id" :value="f.Id">{{
                                                f.concepto_adquisicion }}</option>
                                        </select>
                                    </div>
                                </div>

                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="fecha_adquisicion" class="form-label">Fecha de Adquisición
                                            (*)</label>
                                        <input type="date" class="form-control" id="fecha_adquisicion"
                                            v-model="form.fecha_adquisicion" :disabled="isEditing" :max="today"
                                            required>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label for="fecha_inicio_depreciacion" class="form-label">Inicio
                                            Depreciación</label>
                                        <input type="date" class="form-control" id="fecha_inicio_depreciacion"
                                            v-model="form.fecha_inicio_depreciacion" :disabled="isEditing">
                                    </div>
                                </div>
                            </div>

                            <div class="col-md-6">
                                <h6 :style="{ color: rojoInstitucional }" class="mb-3">📍 Detalles Técnicos y Ubicación
                                </h6>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="marca" class="form-label">Marca</label>
                                        <input type="text" class="form-control" id="marca" v-model="form.marca">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label for="modelo" class="form-label">Modelo</label>
                                        <input type="text" class="form-control" id="modelo" v-model="form.modelo">
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label for="no_serie" class="form-label">Número de Serie</label>
                                    <input type="text" class="form-control" id="no_serie" v-model="form.no_serie">
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="area_id" class="form-label">Área</label>
                                        <select class="form-select" id="area_id" v-model.number="form.area_id">
                                            <option :value="null">Seleccione Área</option>
                                            <option v-for="a in lookupData.areas" :key="a.Id" :value="a.Id">{{ a.area }}
                                            </option>
                                        </select>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label for="ubicacion_id" class="form-label">Ubicación</label>
                                        <select class="form-select" id="ubicacion_id"
                                            v-model.number="form.ubicacion_id">
                                            <option :value="null">Seleccione Ubicación</option>
                                            <option v-for="u in lookupData.ubicaciones" :key="u.Id" :value="u.Id">{{
                                                u.ubicacion }}</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label for="responsable_id" class="form-label">Responsable</label>
                                    <select class="form-select" id="responsable_id" v-model.number="form.responsable_id"
                                        :disabled="isEditing">
                                        <option :value="null">Seleccione Responsable</option>
                                        <option v-for="r in lookupData.responsables" :key="r.Id" :value="r.Id">
                                            {{ r.nombre_completo }}
                                        </option>
                                    </select>
                                </div>

                                <h6 :style="{ color: rojoInstitucional }" class="mb-3 mt-4">⚙️ Estado Operativo</h6>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label d-block">Ciclo de Vida (Estado)</label>
                                        <div class="btn-group w-100" role="group">
                                            <input type="radio" class="btn-check" name="estado" id="alta" value="ALTA"
                                                v-model="form.estado">
                                            <label class="btn btn-outline-success" for="alta">ALTA</label>

                                            <input type="radio" class="btn-check" name="estado" id="transito"
                                                value="EN TRANSITO" v-model="form.estado">
                                            <label class="btn btn-outline-warning" for="transito">TRÁNSITO</label>

                                            <input type="radio" class="btn-check" name="estado" id="baja" value="BAJA"
                                                v-model="form.estado">
                                            <label class="btn btn-outline-danger" for="baja">BAJA</label>
                                        </div>
                                    </div>

                                    <div class="col-md-6 mb-3">
                                        <label for="estatus_id" class="form-label">Estatus (Condición Física)</label>
                                        <select class="form-select" id="estatus_id" v-model.number="form.estatus_id">
                                            <option :value="null">Seleccione Estatus</option>
                                            <option v-for="e in lookupData.estatus" :key="e.Id" :value="e.Id">
                                                {{ e.estatus }}
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                <h6 :style="{ color: rojoInstitucional }" class="mb-3 mt-4">💰 Clasificación
                                    Presupuestal</h6>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="concepto_id" class="form-label">Concepto (*)</label>
                                        <select class="form-select" id="concepto_id" v-model.number="form.concepto_id"
                                            required :disabled="isEditing">
                                            <option :value="null" disabled>Seleccione Concepto</option>
                                            <option v-for="c in lookupData.conceptos" :key="c.Id" :value="c.Id">
                                                {{ c.concepto }}
                                            </option>
                                        </select>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label for="partida_id" class="form-label">Partida (*)</label>
                                        <select class="form-select" id="partida_id" v-model.number="form.partida_id"
                                            required
                                            :disabled="isEditing || !form.concepto_id || partidasFiltradas.length === 0">
                                            <option :value="null" disabled>Seleccione Partida</option>
                                            <option v-for="p in partidasFiltradas" :key="p.Id" :value="p.Id">
                                                {{ p.partida }}
                                            </option>
                                        </select>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label for="clasificacion_id" class="form-label">Clasificación Interna</label>
                                    <select class="form-select" id="clasificacion_id"
                                        v-model.number="form.clasificacion_id"
                                        :disabled="isEditing || !form.partida_id || clasificacionesFiltradas.length === 0"
                                        @change="onClasificacionChange">
                                        <option :value="null">Seleccione Clasificación</option>
                                        <option v-for="c in clasificacionesFiltradas" :key="c.Id" :value="c.Id">
                                            {{ c.cog }} - {{ c.clasificacion }}
                                        </option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <h6 :style="{ color: rojoInstitucional }" class="mb-3 mt-4">📄 Documentación de Respaldo</h6>
                        <div class="row">
                            <div class="col-md-4 mb-3">
                                <label for="proveedor" class="form-label">Proveedor</label>
                                <input type="text" class="form-control" id="proveedor" v-model="form.proveedor">
                            </div>
                            <div class="col-md-4 mb-3">
                                <label for="poliza" class="form-label">Póliza de Garantía</label>
                                <input type="text" class="form-control" id="poliza" v-model="form.poliza">
                            </div>
                            <div class="col-md-4 mb-3">
                                <label for="factura" class="form-label">Factura o Documento</label>
                                <input type="text" class="form-control" id="factura" v-model="form.factura">
                            </div>
                        </div>
                        <div class="mb-3">
                            <label for="directorio" class="form-label">Directorio (Ruta de Documentos Digitales)</label>
                            <input type="text" class="form-control" id="directorio" v-model="form.directorio">
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                        <button type="submit" class="btn text-white" :style="{ backgroundColor: rojoInstitucional }">
                            {{ isEditing ? 'Actualizar Registro' : 'Confirmar Registro' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue';
import api from '@/services/api'; // Importante: usamos tu instancia configurada
import { Modal } from 'bootstrap';
import Swal from 'sweetalert2';

const props = defineProps({ editingActivoId: { type: [Number, null], default: null } });
const emit = defineEmits(['activo-created-updated']);

const rojoInstitucional = '#4C0000';
const colorError = '#8A0000';
const colorAlerta = '#FF8F00';

const initialFormState = {
    id: null, tag: '', cuenta_mayor: '', cuenta_registro: '', cog: '', cuenta_conac: '',
    no_serie: '', descripcion: '', marca: '', modelo: '', proveedor: '', poliza: '',
    factura: '', costo: 0, fecha_adquisicion: null, fecha_inicio_depreciacion: null,
    fuente_id: null, clasificacion_id: null, concepto_id: null, partida_id: null,
    area_id: null, ubicacion_id: null, responsable_id: null, estado: 'ALTA', estatus_id: null
};

const form = ref({ ...initialFormState });
const lookupData = ref({ fuentes: [], conceptos: [], areas: [], ubicaciones: [], responsables: [], estatus: [] });
const partidasFiltradas = ref([]);
const clasificacionesFiltradas = ref([]);
const loadingCatalogos = ref(false);
const errorMessage = ref('');

const isEditing = computed(() => !!form.value.id);

// --- FUNCIONES DE LIMPIEZA Y EXPOSICIÓN ---

const resetMessages = () => {
    errorMessage.value = '';
};

// --- LÓGICA DE GENERACIÓN DINÁMICA ---

const generateTagBase = () => {
    const year = form.value.fecha_adquisicion ? new Date(form.value.fecha_adquisicion).getFullYear() : 'AAAA';
    const conac = form.value.cuenta_conac || '00000'; // Ajustado a tu ejemplo
    const cog = form.value.cog || '000';

    // Retornamos la base sin el folio final
    return `UPQROO-${year}-${conac}-${cog}`;
};

// 2. Watcher consolidado para detectar cambios en los componentes del TAG
watch(
    () => [form.value.fecha_adquisicion, form.value.cuenta_conac, form.value.cog],
    async ([newFecha, newConac, newCog]) => {
        // Solo actuar si estamos creando (no editando) y los datos básicos están presentes
        if (!isEditing.value && newFecha && newConac && newCog) {
            const basePrefix = generateTagBase();

            // Evitar disparar si los valores son los de inicialización
            if (basePrefix.includes('AAAA') || basePrefix.includes('0000')) return;

            try {
                // EncodeURIComponent es vital porque el tag contiene guiones
                const response = await api.get(`/api/activos/next-folio/${encodeURIComponent(basePrefix)}`);
                const folio = response.data.nextFolio;

                // Resultado final: UPQROO-2025-51101-511-1
                form.value.tag = `${basePrefix}-${folio}`;
            } catch (err) {
                console.error("Error al obtener folio correlativo:", err);
            }
        }
    }
);

// Propiedad computada para obtener la fecha actual en formato YYYY-MM-DD
const today = computed(() => {
    return new Date().toISOString().split('T')[0];
});

const generateCuentaRegistro = () => {
    if (form.value.cuenta_conac && form.value.cog) {
        form.value.cuenta_registro = `${form.value.cuenta_conac}-${form.value.cog}`;
    } else {
        form.value.cuenta_registro = '';
    }
};

// --- FETCH DE DATOS ---

const fetchPartidasByConcepto = async () => {
    if (!form.value.concepto_id) return;
    try {
        const response = await api.get(`/api/objeto-gasto/partidas/by-concepto/${form.value.concepto_id}`);
        partidasFiltradas.value = response.data;
    } catch (err) { console.error(err); }
};

const fetchClasificacionesByPartida = async () => {
    if (!form.value.partida_id) return;
    try {
        const response = await api.get(`/api/clasificador-interno/by-partida/${form.value.partida_id}`);
        clasificacionesFiltradas.value = response.data;
    } catch (err) { console.error(err); }
};

const onClasificacionChange = () => {
    const sel = clasificacionesFiltradas.value.find(c => c.Id === form.value.clasificacion_id);
    form.value.cog = sel ? sel.cog : '';
    generateCuentaRegistro();
};

const loadActivoData = async (id) => {
    try {
        const response = await api.get(`/api/activos/${id}`);
        const data = response.data;

        Object.assign(form.value, data);
        form.value.fecha_adquisicion = data.fecha_adquisicion ? data.fecha_adquisicion.split('T')[0] : null;
        form.value.fecha_inicio_depreciacion = data.fecha_inicio_depreciacion ? data.fecha_inicio_depreciacion.split('T')[0] : null;

        if (data.concepto_id) {
            await fetchPartidasByConcepto();
            form.value.partida_id = data.partida_id;

            if (data.partida_id) {
                await fetchClasificacionesByPartida();
                form.value.clasificacion_id = data.clasificacion_id;

                const sel = clasificacionesFiltradas.value.find(c => c.Id === data.clasificacion_id);
                form.value.cog = sel ? sel.cog : data.cog;
                generateCuentaRegistro();
            }
        }
    } catch (err) { errorMessage.value = 'Error al cargar datos.'; }
};

// --- WATCHERS ---

watch(() => form.value.concepto_id, async (newVal, oldVal) => {
    if (newVal && newVal !== oldVal) {
        await fetchPartidasByConcepto();
        if (!isEditing.value) {
            form.value.partida_id = null;
            form.value.cuenta_mayor = '';
            form.value.cuenta_conac = '';
            form.value.cuenta_registro = '';
            generateTag();
        }
    }
});

watch(() => form.value.partida_id, async (newVal, oldVal) => {
    if (newVal && newVal !== oldVal) {
        await fetchClasificacionesByPartida();
        const part = partidasFiltradas.value.find(p => p.Id === newVal);
        if (part) {
            form.value.cuenta_mayor = part.cuenta || '';
            form.value.cuenta_conac = part.cuenta_contable || '';
            generateCuentaRegistro();
        }
        if (!isEditing.value) {
            form.value.clasificacion_id = null;
            form.value.cog = '';
        }
    }
});

watch(() => props.editingActivoId, (newId) => {
    if (newId) loadActivoData(newId);
    else {
        form.value = { ...initialFormState };
        partidasFiltradas.value = [];
        clasificacionesFiltradas.value = [];
    }
});

// NUEVO WATCHER: Lógica del Folio con Diagonal
watch(() => form.value.tag, async (newTag) => {
    // Solo si el tag base ya se formó (contiene UPQROO) pero aún no tiene la diagonal
    // Y aseguramos que no se dispare con valores por defecto (AAAA o 0000)
    if (newTag && newTag.includes('UPQROO') && !newTag.includes('-') && !isEditing.value) {
        if (!newTag.includes('AAAA') && !newTag.includes('0000')) {
            try {
                const response = await api.get(`/api/activos/next-folio/${encodeURIComponent(newTag)}`);
                // Cambiamos la "/" por "-"
                form.value.tag = `${newTag}-${response.data.nextFolio}`;
            } catch (err) {
                console.error("Error al obtener el índice correlativo:", err);
            }
        }
    }
});

const submitForm = async () => {
    errorMessage.value = ''; // Limpiar errores previos
    
    // Referencia al botón de cerrar del modal para asegurar limpieza del backdrop
    const closeButton = document.querySelector('#activoModal button[data-bs-dismiss="modal"]');

    try {
        if (isEditing.value) {
            await api.put(`/api/activos/${form.value.id}`, form.value);
        } else {
            await api.post('/api/activos', form.value);
        }

        // 1. Notificar éxito al componente padre
        emit('activo-created-updated');

        // 2. Cerrar el modal usando el botón nativo para evitar la "pantalla gris"
        if (closeButton) {
            closeButton.click();
        }

        // 3. Mostrar notificación tipo Toast (más elegante y moderna)
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: isEditing.value ? 'Activo Actualizado' : 'Activo Registrado',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            iconColor: rojoInstitucional // Personalizado con tu color
        });

    } catch (err) {
        console.error("Error al guardar activo:", err);
        const serverError = err.response?.data;
        
        // Manejo detallado de errores
        if (serverError?.mensaje) {
            errorMessage.value = serverError.mensaje;
        } else if (serverError?.errors) {
            errorMessage.value = Object.values(serverError.errors).flat().join(', ');
        } else {
            errorMessage.value = 'Error al procesar la solicitud en el servidor.';
        }

        // Alerta de error centralizada
        Swal.fire({
            icon: 'error',
            title: 'Operación fallida',
            text: errorMessage.value,
            confirmButtonColor: rojoInstitucional
        });
    }
};

onMounted(async () => {
    loadingCatalogos.value = true;
    try {
        const res = await api.get('/api/activos/lookup-data');
        lookupData.value = res.data;
    } catch (err) {
        console.error("Error catálogos:", err);
    } finally {
        loadingCatalogos.value = false;
    }
});

// EXPOSICIÓN DE FUNCIONES AL PADRE (Resuelve error TypeError)
defineExpose({
    resetMessages
});
</script>

<style scoped>
.spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    100% {
        transform: rotate(360deg);
    }
}
</style>