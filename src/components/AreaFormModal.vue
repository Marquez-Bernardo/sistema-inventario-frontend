<template>
    <div class="modal fade" id="areaModal" tabindex="-1" aria-labelledby="areaModalLabel" aria-hidden="true">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header" :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                    <h5 class="modal-title" id="areaModalLabel">
                        {{ isEditing ? 'Actualización de Registro de Área' : 'Creación de Nueva Área de Ubicación' }}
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
                            <label for="area_name" class="form-label">Nombre del Área/Departamento (*)</label>
                            <input type="text" class="form-control" id="area_name" v-model="form.area" required>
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
import api from '@/services/api'; // ⬅️ CAMBIO: Uso de la instancia personalizada
import { Modal } from 'bootstrap';
import Swal from 'sweetalert2'; // ⬅️ CAMBIO: Integración de SweetAlert2

// Path relativo simplificado
const API_URL_PATH = '/api/areas'; 

// 🎨 Paleta de Colores Formal
const rojoInstitucional = '#4C0000'; 
const colorError = '#8A0000';       

const props = defineProps({
    editingAreaId: {
        type: [Number, null],
        default: null
    }
});
const emit = defineEmits(['area-created-updated']);

const initialFormState = { area: '' };
const form = ref({ ...initialFormState });
const errorMessage = ref('');

const isEditing = computed(() => !!props.editingAreaId);

const resetMessages = () => {
    errorMessage.value = '';
};

const fetchAreaData = async (id) => {
    resetMessages();
    try {
        // Uso de 'api' para el GET
        const response = await api.get(`${API_URL_PATH}/${id}`);
        form.value = { ...response.data };
    } catch (err) {
        errorMessage.value = 'Error al cargar los datos del área.';
        console.error(err);
    }
};

watch(() => props.editingAreaId, (newId) => {
    if (newId) {
        fetchAreaData(newId);
    } else {
        form.value = { ...initialFormState };
    }
});

const submitForm = async () => {
    resetMessages();
    
    // Obtenemos el botón de cierre para cerrar el modal tras el éxito
    const closeButton = document.querySelector('#areaModal button[data-bs-dismiss="modal"]');

    try {
        let actionMessage = '';

        if (isEditing.value) {
            // Uso de 'api' para el PUT
            await api.put(`${API_URL_PATH}/${props.editingAreaId}`, form.value);
            actionMessage = 'El registro de Área ha sido actualizado exitosamente.';
        } else {
            // Uso de 'api' para el POST
            await api.post(API_URL_PATH, form.value);
            actionMessage = 'El Área ha sido creada exitosamente.';
            form.value = { ...initialFormState };
        }

        emit('area-created-updated');

        // Cerrar modal programáticamente si el botón existe
        if (closeButton) closeButton.click();

        // Notificación profesional con SweetAlert2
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
        errorMessage.value = err.response?.data?.mensaje || 'Error en el procesamiento del Área. Verifique la información.';
        console.error(err);
    }
};

defineExpose({
    resetMessages
});
</script>