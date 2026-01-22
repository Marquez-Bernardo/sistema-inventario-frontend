<template>
    <div class="modal fade" id="fuenteFinanciamientoModal" tabindex="-1"
        aria-labelledby="fuenteFinanciamientoModalLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header" :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                    <h5 class="modal-title" id="fuenteFinanciamientoModalLabel">
                        {{ isEditing ? 'Actualización de Fuente de Financiamiento' : 'Registro de Nueva Fuente de Financiamiento' }}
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
                            <label for="concepto_adquisicion" class="form-label">Concepto de Adquisición (*)</label>
                            <input type="text" class="form-control" id="concepto_adquisicion"
                                v-model="form.concepto_adquisicion" required>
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
// 1. Importar la instancia api y SweetAlert2
import api from '../services/api'; 
import { Modal } from 'bootstrap';
import Swal from 'sweetalert2';

// 2. Usar ruta relativa (baseURL ya definida en api.js)
const API_URL_PATH = '/api/fuentes-financiamiento';

const rojoInstitucional = '#4C0000';
const colorError = '#8A0000';

const props = defineProps({
    editingFuenteFinanciamientoId: {
        type: [Number, null],
        default: null
    }
});
const emit = defineEmits(['fuente-created-updated']);

const initialFormState = { concepto_adquisicion: '' };
const form = ref({ ...initialFormState });
const errorMessage = ref('');

const isEditing = computed(() => !!props.editingFuenteFinanciamientoId);

const resetMessages = () => {
    errorMessage.value = '';
};

const fetchFuenteData = async (id) => {
    resetMessages();
    try {
        const response = await api.get(`${API_URL_PATH}/${id}`);
        form.value = { ...response.data };
    } catch (err) {
        errorMessage.value = 'Error al cargar los datos de la fuente de financiamiento.';
        console.error(err);
    }
};

watch(() => props.editingFuenteFinanciamientoId, (newId) => {
    if (newId) {
        fetchFuenteData(newId);
    } else {
        form.value = { ...initialFormState };
    }
});

const submitForm = async () => {
    resetMessages();
    
    // Referencia al botón de cierre del modal
    const modalElement = document.getElementById('fuenteFinanciamientoModal');
    const closeButton = modalElement?.querySelector('button[data-bs-dismiss="modal"]');

    try {
        let actionMessage = '';

        if (isEditing.value) {
            // PUT automático con CSRF gracias a api.js
            await api.put(`${API_URL_PATH}/${props.editingFuenteFinanciamientoId}`, form.value);
            actionMessage = 'La Fuente de Financiamiento ha sido actualizada exitosamente.';
        } else {
            // POST automático con CSRF
            await api.post(API_URL_PATH, form.value);
            actionMessage = 'La Fuente de Financiamiento ha sido registrada exitosamente.';
            form.value = { ...initialFormState };
        }

        emit('fuente-created-updated');

        // 3. Cerrar el modal inmediatamente
        if (closeButton) closeButton.click();

        // 4. Mostrar SweetAlert2 tipo Toast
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
        // El interceptor en api.js ya maneja errores 401/403 (redirección al login)
        errorMessage.value = err.response?.data?.mensaje || 'Error en el procesamiento de la Fuente de Financiamiento.';
        console.error(err);
    }
};

defineExpose({
    resetMessages
});
</script>