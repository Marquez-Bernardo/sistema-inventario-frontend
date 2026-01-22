<template>
    <div class="modal fade" id="clasificadorInternoModal" tabindex="-1" aria-labelledby="clasificadorInternoModalLabel"
        aria-hidden="true">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header" :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                    <h5 class="modal-title" id="clasificadorInternoModalLabel">
                        {{ isEditing ? 'Actualización de la Clasificación Interna' : 'Registro de Nueva Clasificación Interna' }}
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

                        <div class="row">
                            <div class="col-md-8 mb-3">
                                <label for="clasificacion" class="form-label">Nombre de la Clasificación Interna (*)</label>
                                <input type="text" class="form-control" id="clasificacion" v-model="form.clasificacion"
                                    placeholder="Ej: Equipo de Cómputo" required>
                            </div>

                            <div class="col-md-4 mb-3">
                                <label for="cog" class="form-label">COG (*)</label>
                                <input type="text" class="form-control" id="cog" v-model="form.cog"
                                    placeholder="Ej: 5151" maxlength="10" required>
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-md-12 mb-3">
                                <label for="concepto_id" class="form-label">Partida Relacionada (*)</label>
                                <select class="form-select" id="concepto_id" v-model="form.concepto_id" required>
                                    <option value="" disabled>Seleccione la partida presupuestaria...</option>
                                    <option v-for="partida in partidas" :key="partida.Id" :value="partida.Id">
                                        {{ partida.cve_partida_genérica }} - {{ partida.partida }}
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                        <button type="submit" class="btn"
                            :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                            <i class="bi bi-check-circle me-1"></i>
                            {{ isEditing ? 'Guardar Cambios' : 'Registrar Clasificación' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue';
import api from '@/services/api'; 
import Swal from 'sweetalert2';

const API_URL_PATH = '/api/clasificador-interno'; 

// Colores Institucionales
const rojoInstitucional = '#4C0000';
const colorError = '#8A0000';

const props = defineProps({
    editingClasificadorInternoId: {
        type: [Number, null],
        default: null
    }
});

const emit = defineEmits(['clasificacion-created-updated']);

// Estado inicial del formulario
const initialFormState = { 
    clasificacion: '',
    cog: '',
    concepto_id: '' 
};

const form = ref({ ...initialFormState });
const partidas = ref([]); // Lista para el dropdown
const errorMessage = ref('');

const isEditing = computed(() => !!props.editingClasificadorInternoId);

/**
 * Carga el catálogo de partidas (Id, nombre y clave genérica)
 */
const fetchPartidas = async () => {
    try {
        const response = await api.get(`${API_URL_PATH}/partidas/listado`);
        partidas.value = response.data;
    } catch (err) {
        console.error('Error al cargar catálogo de partidas:', err);
    }
};

/**
 * Carga los datos de un registro para edición
 */
const fetchData = async (id) => {
    resetMessages();
    try {
        const response = await api.get(`${API_URL_PATH}/${id}`);
        form.value = { 
            clasificacion: response.data.clasificacion,
            cog: response.data.cog,
            concepto_id: response.data.concepto_id
        };
    } catch (err) {
        errorMessage.value = 'No se pudieron cargar los datos del registro.';
        console.error(err);
    }
};

const resetMessages = () => {
    errorMessage.value = '';
};

// Observador para detectar cambios en el ID (Crear vs Editar)
watch(() => props.editingClasificadorInternoId, (newId) => {
    if (newId) {
        fetchData(newId);
    } else {
        form.value = { ...initialFormState };
    }
});

/**
 * Enviar formulario
 */
const submitForm = async () => {
    resetMessages();
    const closeButton = document.querySelector('#clasificadorInternoModal button[data-bs-dismiss="modal"]');

    try {
        let actionMessage = '';

        if (isEditing.value) {
            await api.put(`${API_URL_PATH}/${props.editingClasificadorInternoId}`, form.value);
            actionMessage = 'Registro actualizado exitosamente.';
        } else {
            await api.post(API_URL_PATH, form.value);
            actionMessage = 'Nueva clasificación registrada.';
        }

        emit('clasificacion-created-updated');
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

        if (!isEditing.value) form.value = { ...initialFormState };

    } catch (err) {
        errorMessage.value = err.response?.data?.mensaje || 'Error al procesar la solicitud.';
    }
};

onMounted(fetchPartidas);

defineExpose({
    resetMessages
});
</script>

<style scoped>
.form-label {
    font-weight: 600;
}
.modal-header {
    border-bottom: 2px solid #FF8F00;
}
</style>