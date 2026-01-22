<template>
    <div class="modal fade" id="conceptoModal" tabindex="-1" aria-labelledby="conceptoModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header" :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                    <h5 class="modal-title" id="conceptoModalLabel">
                        {{ isEditing ? 'Actualización de Concepto de Gasto' : 'Registro de Nuevo Concepto de Gasto' }}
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

                        <div class="mb-3">
                            <label for="concepto" class="form-label">Descripción del Concepto de Gasto (*)</label>
                            <input type="text" class="form-control" id="concepto" v-model="form.concepto" required>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label for="cve_partida_generica" class="form-label">Cve. Partida Genérica</label>
                                <input type="text" class="form-control" id="cve_partida_generica" 
                                    v-model="form.cve_partida_generica" placeholder="Ej. 5000">
                            </div>
                            <div class="col-md-6 mb-3">
                                <label for="cuenta" class="form-label">Cuenta</label>
                                <input type="text" class="form-control" id="cuenta" 
                                    v-model="form.cuenta" placeholder="Número de cuenta">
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
import { ref, watch, computed } from 'vue';
import api from '../services/api'; 
import Swal from 'sweetalert2'; 

const API_URL_PATH = '/api/objeto-gasto/conceptos';

// Configuración estética
const rojoInstitucional = '#4C0000'; 
const colorError = '#8A0000';       

const props = defineProps({
    editingConceptoId: {
        type: [Number, null],
        default: null
    }
});

const emit = defineEmits(['concepto-created-updated']);

// Estado inicial actualizado con las nuevas columnas
const initialFormState = { 
    concepto: '',
    cuenta: '',
    cve_partida_generica: ''
};

const form = ref({ ...initialFormState });
const errorMessage = ref('');

const isEditing = computed(() => !!props.editingConceptoId);

const resetMessages = () => {
    errorMessage.value = '';
};

// Obtener datos incluyendo las nuevas columnas
const fetchData = async (id) => {
    resetMessages();
    try {
        const response = await api.get(`${API_URL_PATH}/${id}`);
        const data = response.data;
        
        // Mapeo detallado para asegurar la carga en modo edición
        form.value = {
            concepto: data.concepto,
            cuenta: data.cuenta || '',
            cve_partida_generica: data.cve_partida_generica || ''
        };
    } catch (err) {
        errorMessage.value = 'Error al cargar los datos del concepto.';
        console.error(err);
    }
};

// Observador para cambios en el ID de edición
watch(() => props.editingConceptoId, (newId) => {
    if (newId) {
        fetchData(newId);
    } else {
        form.value = { ...initialFormState };
    }
});

const submitForm = async () => {
    resetMessages();
    
    const modalElement = document.getElementById('conceptoModal');
    const closeButton = modalElement?.querySelector('button[data-bs-dismiss="modal"]');

    try {
        let actionMessage = '';

        if (isEditing.value) {
            // Actualización con todos los campos
            await api.put(`${API_URL_PATH}/${props.editingConceptoId}`, form.value);
            actionMessage = 'El Concepto de Gasto ha sido actualizado exitosamente.'; 
        } else {
            // Creación con todos los campos
            await api.post(API_URL_PATH, form.value);
            actionMessage = 'El Concepto de Gasto ha sido registrado exitosamente.'; 
            form.value = { ...initialFormState };
        }

        emit('concepto-created-updated');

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
        errorMessage.value = err.response?.data?.mensaje || 'Error en el procesamiento del Concepto de Gasto.';
        console.error(err);
    }
};

defineExpose({
    resetMessages
});
</script>