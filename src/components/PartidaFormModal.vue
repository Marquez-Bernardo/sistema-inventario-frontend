<template>
    <div class="modal fade" id="partidaModal" tabindex="-1" aria-labelledby="partidaModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header" :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                    <h5 class="modal-title" id="partidaModalLabel">
                        {{ isEditing ? 'Actualización de Partida Específica' : 'Registro de Nueva Partida Específica' }}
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
                        
                        <div v-if="loadingConceptos" class="alert p-2"
                            :style="{ backgroundColor: colorAlerta, color: '#000000', fontWeight: 'bold' }">
                            Cargando catálogos de conceptos, por favor espere...
                        </div>

                        <div class="row">
                            <div class="col-md-8 mb-3">
                                <label for="partida" class="form-label">Nombre de la Partida Específica (*)</label>
                                <input type="text" class="form-control" id="partida" v-model="form.partida" required>
                            </div>
                            <div class="col-md-4 mb-3">
                                <label for="cve_partida_genérica" class="form-label">Cve. Partida Genérica</label>
                                <input type="text" class="form-control" id="cve_partida_genérica" v-model="form.cve_partida_genérica">
                            </div>
                        </div>

                        <div class="mb-3">
                            <label for="concepto_id" class="form-label">Concepto Asociado (*)</label>
                            <select class="form-select" id="concepto_id" v-model.number="form.concepto_id" required
                                :disabled="loadingConceptos">
                                <option :value="null" disabled>Seleccione un Concepto</option>
                                <option v-for="c in conceptos" :key="c.Id" :value="c.Id">
                                    {{ c.cve_partida_generica }} - {{ c.concepto }}
                                </option>
                            </select>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label for="cuenta" class="form-label">Cuenta</label>
                                <input type="text" class="form-control" id="cuenta" v-model="form.cuenta">
                            </div>
                            <div class="col-md-6 mb-3">
                                <label for="cuenta_contable" class="form-label">Cuenta Contable</label>
                                <input type="text" class="form-control" id="cuenta_contable" v-model="form.cuenta_contable">
                            </div>
                        </div>

                        <h6 :style="{ color: rojoInstitucional }" class="mt-4 mb-3">Parámetros de Depreciación</h6>
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label for="vida_util" class="form-label">Vida Útil Estimada (Años)</label>
                                <input type="number" class="form-control" id="vida_util" v-model.number="form.vida_util"
                                    min="0">
                            </div>
                            <div class="col-md-6 mb-3">
                                <label for="depreciacion" class="form-label">Tasa de Depreciación Anual (%)</label>
                                <input type="number" class="form-control" id="depreciacion"
                                    v-model.number="form.depreciacion" step="0.01" min="0" max="100">
                            </div>
                        </div>

                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                        <button type="submit" class="btn"
                            :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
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
import api from '../services/api'; 
import Swal from 'sweetalert2';

const API_PATH = '/api/objeto-gasto/partidas';
const API_CONCEPTOS_PATH = '/api/objeto-gasto/conceptos';

const rojoInstitucional = '#4C0000'; 
const colorError = '#8A0000';       
const colorAlerta = '#FF8F00';      

const props = defineProps({
    editingPartidaId: {
        type: [Number, null],
        default: null
    }
});
const emit = defineEmits(['partida-created-updated']);

// Se agregan los nuevos campos al estado inicial
const initialFormState = {
    partida: '',
    concepto_id: null,
    depreciacion: 0,
    vida_util: 0,
    cve_partida_genérica: '',
    cuenta: '',
    cuenta_contable: ''
};

const form = ref({ ...initialFormState });
const errorMessage = ref('');
const conceptos = ref([]);
const loadingConceptos = ref(false);

const isEditing = computed(() => !!props.editingPartidaId);

const resetMessages = () => {
    errorMessage.value = '';
};

const fetchConceptos = async () => {
    loadingConceptos.value = true;
    try {
        const response = await api.get(API_CONCEPTOS_PATH);
        conceptos.value = response.data; // El controlador ya devuelve cve_partida_generica
    } catch (err) {
        errorMessage.value = 'Error al cargar los conceptos de gasto.';
    } finally {
        loadingConceptos.value = false;
    }
};

const fetchData = async (id) => {
    resetMessages();
    try {
        const response = await api.get(`${API_PATH}/${id}`);
        const data = response.data;
        // Mapeo de datos incluyendo nuevos campos
        form.value = {
            ...data,
            depreciacion: Number(data.depreciacion), 
            vida_util: Number(data.vida_util),
            cve_partida_genérica: data.cve_partida_genérica || '',
            cuenta: data.cuenta || '',
            cuenta_contable: data.cuenta_contable || ''
        };
    } catch (err) {
        errorMessage.value = 'Error al cargar los datos de la partida.';
    }
};

watch(() => props.editingPartidaId, (newId) => {
    if (newId) {
        fetchData(newId);
    } else {
        form.value = { ...initialFormState };
    }
});

const submitForm = async () => {
    resetMessages();

    const modalElement = document.getElementById('partidaModal');
    const closeButton = modalElement.querySelector('button[data-bs-dismiss="modal"]');

    form.value.depreciacion = Number(form.value.depreciacion);
    form.value.vida_util = Number(form.value.vida_util);

    if (form.value.depreciacion < 0 || form.value.depreciacion > 100) {
        errorMessage.value = 'La Tasa de Depreciación debe ser un valor entre 0 y 100.';
        return;
    }

    try {
        let actionMessage = '';

        if (isEditing.value) {
            await api.put(`${API_PATH}/${props.editingPartidaId}`, form.value);
            actionMessage = 'La Partida Específica ha sido actualizada exitosamente.'; 
        } else {
            await api.post(API_PATH, form.value);
            actionMessage = 'La Partida Específica ha sido registrada exitosamente.'; 
            form.value = { ...initialFormState };
        }

        emit('partida-created-updated');

        if (closeButton) closeButton.click();

        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: actionMessage,
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true
        });

    } catch (err) {
        errorMessage.value = err.response?.data?.mensaje || 'Error en el procesamiento de la Partida.';
        console.error(err);
    }
};

onMounted(fetchConceptos);

defineExpose({ resetMessages });
</script>