<template>
    <div class="modal fade" id="userModal" tabindex="-1" aria-labelledby="userModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div :class="`modal-header ${isEditing ? 'bg-warning text-dark' : 'text-white'}`"
                     :style="!isEditing ? { backgroundColor: rojoInstitucional } : {}">
                    <h5 class="modal-title" id="userModalLabel">
                        {{ isEditing ? '✏️ Editar Administrador' : '➕ Crear Nuevo Administrador' }}
                    </h5>
                    <button type="button" class="btn-close" :class="isEditing ? '' : 'btn-close-white'"
                        data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <form @submit.prevent="submitForm">
                    <div class="modal-body">
                        <div v-if="errorMessage" class="alert alert-danger border-0 shadow-sm">
                            <i class="bi bi-exclamation-triangle-fill me-2"></i>
                            {{ errorMessage }}
                        </div>

                        <div class="row mb-3">
                            <div class="col-md-4">
                                <label for="nombres" class="form-label">Nombres (*)</label>
                                <input type="text" class="form-control" id="nombres" v-model="form.nombres" required>
                            </div>
                            <div class="col-md-4">
                                <label for="paterno" class="form-label">Apellido Paterno (*)</label>
                                <input type="text" class="form-control" id="paterno" v-model="form.apellido_paterno" required>
                            </div>
                            <div class="col-md-4">
                                <label for="materno" class="form-label">Apellido Materno</label>
                                <input type="text" class="form-control" id="materno" v-model="form.apellido_materno">
                            </div>
                        </div>

                        <div class="row mb-3">
                            <div class="col-md-6">
                                <label for="correo" class="form-label">Correo Institucional (*)</label>
                                <input type="email" class="form-control" id="correo" v-model="form.correo_institucional" required>
                            </div>
                            <div class="col-md-6">
                                <label for="telefono" class="form-label">Teléfono Móvil</label>
                                <input type="text" class="form-control" id="telefono" v-model="form.telefono_movil">
                            </div>
                        </div>

                        <div class="row mb-3">
                            <div class="col-md-6">
                                <label for="puesto" class="form-label">Puesto (*)</label>
                                <select class="form-select" id="puesto" v-model="form.puesto_id" required>
                                    <option disabled value="">Seleccione un puesto</option>
                                    <option v-for="puesto in puestos" :key="puesto.Id" :value="puesto.Id">
                                        {{ puesto.nombre_puesto }}
                                    </option>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label for="rol" class="form-label">Rol de Gestión</label>
                                <select class="form-select" id="rol" v-model="form.roles" :disabled="!!roleToLock">
                                    <option value="administrador">Administrador</option>
                                    <option value="superadministrador">Superadministrador</option>
                                </select>
                            </div>
                        </div>

                        <div class="row mb-3">
                            <div class="col-md-6">
                                <label for="password" class="form-label">
                                    Contraseña
                                    <span v-if="!isEditing">(*)</span>
                                    <span v-else class="text-muted">(Dejar en blanco para no cambiar)</span>
                                </label>
                                <input type="password" class="form-control" id="password" v-model="form.password"
                                    :required="!isEditing" @input="validatePassword">
                                <div class="form-text" :class="passwordValid ? 'text-success' : 'text-danger'" v-if="form.password">
                                    {{ passwordMsg }}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                        <button type="submit" :class="`btn ${isEditing ? 'btn-warning' : 'text-white'}`"
                            :style="!isEditing ? { backgroundColor: rojoInstitucional } : {}"
                            :disabled="loading || (form.password !== '' && !passwordValid)">
                            <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                            {{ loading ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Guardar') }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import api from '../services/api'; 
import Swal from 'sweetalert2';    

const emit = defineEmits(['user-created-updated']);
const API_USERS_PATH = '/api/users';
const API_PUESTOS_PATH = '/api/puestos/all/list';
const rojoInstitucional = '#4C0000';

const props = defineProps({
    editingUserId: { type: [Number, null], default: null },
    roleToLock: { type: [String, null], default: null }
});

const initialFormState = {
    nombres: '',
    apellido_paterno: '',
    apellido_materno: '',
    telefono_movil: '',
    correo_institucional: '',
    password: '',
    puesto_id: '',
    roles: 'administrador', 
    // "activo" eliminado de aquí
};

const form = ref({ ...initialFormState });
const puestos = ref([]);
const loading = ref(false);
const errorMessage = ref(null);
const passwordValid = ref(false);
const passwordMsg = ref('');

const isEditing = computed(() => !!props.editingUserId);

const validatePassword = () => {
    const pass = form.value.password;
    
    // Si está vacío y es edición, es válido (no se cambia)
    if (!pass && isEditing.value) {
        passwordValid.value = true;
        return;
    }
    
    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/;
    
    if (strongRegex.test(pass)) {
        passwordValid.value = true;
        passwordMsg.value = "✅ Contraseña segura";
    } else {
        passwordValid.value = false;
        passwordMsg.value = "Min. 8 caracteres, una Mayúscula, un Número y un Especial (@$!%*?)";
    }
};

const fetchUserData = async (id) => {
    loading.value = true;
    try {
        const response = await api.get(`${API_USERS_PATH}/${id}`);
        // Mapeamos los datos recibidos al formulario
        form.value = { ...response.data, password: '', puesto_id: parseInt(response.data.puesto_id) };
    } catch (err) {
        errorMessage.value = 'No se pudieron cargar los datos.';
    } finally {
        loading.value = false;
    }
};

const fetchPuestos = async () => {
    try {
        const response = await api.get(API_PUESTOS_PATH);
        puestos.value = response.data;
    } catch (err) { console.error(err); }
};

watch(() => props.editingUserId, (newId) => {
    errorMessage.value = null;
    passwordValid.value = false; // Reset de validación al cambiar de usuario
    if (newId) {
        fetchUserData(newId);
    } else {
        form.value = { ...initialFormState };
        if (props.roleToLock) form.value.roles = props.roleToLock === 'empleado' ? 'administrador' : props.roleToLock;
    }
});

const submitForm = async () => {
    if (form.value.password && !passwordValid.value) {
        errorMessage.value = "La contraseña no cumple con los requisitos de seguridad.";
        return;
    }

    loading.value = true;
    errorMessage.value = null;
    const closeButton = document.querySelector('#userModal button[data-bs-dismiss="modal"]');

    try {
        if (isEditing.value) {
            // Clonamos el objeto para no enviar campos innecesarios al backend si fuera necesario
            const payload = { ...form.value };
            if (!payload.password) delete payload.password; // No enviar pass vacía

            await api.put(`${API_USERS_PATH}/${props.editingUserId}`, payload);
        } else {
            await api.post(API_USERS_PATH, form.value);
        }

        emit('user-created-updated');
        if (closeButton) closeButton.click();

        Swal.fire({
            toast: true, position: 'top-end', icon: 'success',
            title: isEditing.value ? 'Actualizado' : 'Creado',
            showConfirmButton: false, timer: 2000
        });

    } catch (err) {
        const serverError = err.response?.data;
        if (err.response?.status === 409 || serverError?.mensaje?.includes('correo')) {
            errorMessage.value = "El correo institucional ya está registrado.";
        } else if (serverError?.errors) { 
            errorMessage.value = Object.values(serverError.errors).flat().join(', ');
        } else {
            errorMessage.value = serverError?.mensaje || 'Error al procesar la solicitud.';
        }
        Swal.fire({ icon: 'error', title: 'Operación fallida', text: errorMessage.value });
    } finally {
        loading.value = false;
    }
};

onMounted(fetchPuestos);
</script>