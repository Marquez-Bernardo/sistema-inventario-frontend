<template>
    <div class="modal fade" id="puestoModal" tabindex="-1" aria-labelledby="puestoModalLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header" :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                    <h5 class="modal-title" id="puestoModalLabel">
                        {{ isEditing ? 'Actualización de Registro de Puesto' : 'Registro de Nuevo Puesto Laboral' }}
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
                            <label for="nombre_puesto" class="form-label">Nombre del Puesto Laboral (*)</label>
                            <input type="text" class="form-control" id="nombre_puesto" v-model="form.nombre_puesto"
                                required>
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
import api from '@/services/api'; // ⬅️ CAMBIO 1: Importar la instancia 'api'
import { Modal } from 'bootstrap'; 
import Swal from 'sweetalert2'; 

// Ya no necesitas construir API_BASE y API_URL aquí, ya que 'api' lo maneja.
// Solo necesitas el path relativo '/api/puestos' para los endpoints.
const API_URL_PATH = '/api/puestos'; 

// 🎨 Paleta de Colores Formal
const rojoInstitucional = '#4C0000'; 
const colorError = '#8A0000';       

const props = defineProps({
    editingPuestoId: {
        type: [Number, null],
        default: null
    }
});
const emit = defineEmits(['puesto-created-updated']);

const initialFormState = { nombre_puesto: '' };
const form = ref({ ...initialFormState });
const errorMessage = ref(''); 

const isEditing = computed(() => !!props.editingPuestoId);

const resetMessages = () => {
    errorMessage.value = '';
};

const fetchPuestoData = async (id) => {
    resetMessages();
    try {
        // ⬅️ CAMBIO 2: Usar 'api' para la solicitud GET
        const response = await api.get(`${API_URL_PATH}/${id}`); 
        form.value = { ...response.data };
    } catch (err) {
        errorMessage.value = 'Error al cargar los datos del puesto.';
        console.error(err);
    }
};

watch(() => props.editingPuestoId, (newId) => {
    if (newId) {
        fetchPuestoData(newId);
    } else {
        form.value = { ...initialFormState };
    }
});

const submitForm = async () => {
    resetMessages();

    const closeButton = document.querySelector('#puestoModal button[data-bs-dismiss="modal"]');
    if (!closeButton) {
        console.error("Error: No se encontró el botón de cierre del modal.");
        errorMessage.value = "Error interno: No se pudo encontrar el botón para cerrar el modal.";
        return; 
    }

    try {
        let actionMessage = '';

        if (isEditing.value) {
            await api.put(`${API_URL_PATH}/${props.editingPuestoId}`, form.value);
            actionMessage = 'El registro de Puesto ha sido actualizado exitosamente.'; 
        } else {
            await api.post(API_URL_PATH, form.value);
            actionMessage = 'El nuevo Puesto Laboral ha sido registrado exitosamente.'; 
            form.value = { ...initialFormState }; 
        }

        emit('puesto-created-updated');
        closeButton.click();

        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: actionMessage, 
            showConfirmButton: false,
            timer: 1000,
            timerProgressBar: true
        });

    } catch (err) {
        errorMessage.value = err.response?.data?.mensaje || err.response?.data?.msg || 'Error en el procesamiento del Puesto.';
    }
};

defineExpose({
    resetMessages
});
</script>