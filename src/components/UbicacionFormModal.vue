<template>
    <div class="modal fade" id="ubicacionModal" tabindex="-1" aria-labelledby="ubicacionModalLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header" :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                    <h5 class="modal-title" id="ubicacionModalLabel">
                        {{ isEditing ? 'Actualización de Ubicación/Edificio' : 'Registrar Nueva Ubicación' }}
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
                            <label for="nombre_ubicacion" class="form-label">Nombre de la Ubicación/Edificio (*)</label>
                            <input type="text" class="form-control" id="nombre_ubicacion" v-model="form.ubicacion" 
                                placeholder="Ej. Edificio A, Campus Central, etc." required>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                        <button type="submit" class="btn"
                            :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                            {{ isEditing ? 'Actualizar Registro' : 'Confirmar Creación' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import api from '@/services/api'; 
import Swal from 'sweetalert2';

// Configuración de API y Colores
const API_URL_PATH = '/api/ubicaciones-edificios'; 
const rojoInstitucional = '#4C0000'; 
const colorError = '#8A0000';       

const props = defineProps({
    editingId: { // Cambiado de editingAreaId a editingId para generalizar
        type: [Number, null],
        default: null
    }
});

const emit = defineEmits(['created-updated']);

// Estado del formulario (el campo en la BD es 'ubicacion')
const initialFormState = { ubicacion: '' };
const form = ref({ ...initialFormState });
const errorMessage = ref('');

const isEditing = computed(() => !!props.editingId);

const resetMessages = () => {
    errorMessage.value = '';
};

// Cargar datos cuando se va a editar
const fetchUbicacionData = async (id) => {
    resetMessages();
    try {
        const response = await api.get(`${API_URL_PATH}/${id}`);
        // Asumiendo que el backend devuelve { Id, ubicacion }
        form.value = { ubicacion: response.data.ubicacion };
    } catch (err) {
        errorMessage.value = 'Error al cargar los datos de la ubicación.';
        console.error(err);
    }
};

// Observar cambios en el ID para resetear o cargar datos
watch(() => props.editingId, (newId) => {
    if (newId) {
        fetchUbicacionData(newId);
    } else {
        form.value = { ...initialFormState };
    }
});

const submitForm = async () => {
    resetMessages();
    
    // Selector del botón de cierre del modal específico de ubicaciones
    const closeButton = document.querySelector('#ubicacionModal button[data-bs-dismiss="modal"]');

    try {
        let actionMessage = '';

        if (isEditing.value) {
            await api.put(`${API_URL_PATH}/${props.editingId}`, form.value);
            actionMessage = 'La ubicación ha sido actualizada exitosamente.';
        } else {
            await api.post(API_URL_PATH, form.value);
            actionMessage = 'Ubicación registrada correctamente.';
            form.value = { ...initialFormState };
        }

        emit('created-updated');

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
        // Manejo de errores basado en la respuesta del backend (ej. duplicados)
        errorMessage.value = err.response?.data?.mensaje || 'Error al procesar la solicitud.';
        console.error(err);
    }
};

// Exponer método para ser usado por el componente padre vía ref
defineExpose({
    resetMessages
});
</script>