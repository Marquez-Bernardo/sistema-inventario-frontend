<template>
  <div class="container-custom py-5">
    <h1 class="mb-4 fw-bold" :style="{ color: colorPrimario }">
      <i class="bi bi-briefcase-fill me-2"></i>Gestión de Empleados
    </h1>
    <p class="lead text-muted">
      Listado y administración de usuarios con el rol de Empleado.
    </p>

    <div class="d-flex justify-content-end mb-3">
      <button class="btn btn-lg fw-semibold" :style="{ backgroundColor: colorPrimario, color: colorClaro }"
        data-bs-toggle="modal" data-bs-target="#userModal" @click="openCreateModal">
        <i class="bi bi-person-plus-fill me-2"></i>Registrar Nuevo Empleado
      </button>
    </div>

    <div v-if="loading" class="alert alert-info border-0 shadow-sm">
      <i class="bi bi-arrow-clockwise spin me-2"></i>Cargando empleados...
    </div>
    <div v-if="error" class="alert alert-danger border-0 shadow-sm">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>Error al cargar empleados: {{ error }}
    </div>

    <div v-if="!loading && !error && empleados.length" class="card border-0 shadow-lg mb-4">
      <div class="table-responsive">
        <table class="table table-striped table-hover align-middle mb-0">
          <thead :style="{ backgroundColor: colorPrimario, color: colorClaro }">
            <tr>
              <th scope="col" style="width: 5%;" class="px-3">ID</th>
              <th scope="col" style="width: 20%;">Nombre Completo</th>
              <th scope="col" style="width: 15%;">Correo Institucional</th>
              <th scope="col" style="width: 10%;">Teléfono</th>
              <th scope="col" style="width: 10%;">Puesto</th>
              <th scope="col" style="width: 10%;">Rol</th> <th scope="col" style="width: 5%;">Estado</th>
              <th scope="col" style="width: 20%;" class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in empleados" :key="emp.Id">
              <th scope="row" class="px-3">{{ emp.Id }}</th>
              <td class="text-nowrap fw-medium">
                {{ emp.nombres }} {{ emp.apellido_paterno }} {{ emp.apellido_materno }}
              </td>
              <td>{{ emp.correo_institucional }}</td>
              <td class="text-nowrap">{{ emp.telefono_movil || 'N/A' }}</td>
              <td>
                <span class="badge bg-light text-dark border fw-normal">
                  {{ emp.nombre_puesto }}
                </span>
              </td>
              <td>
                <span class="badge bg-secondary text-uppercase">{{ emp.roles }}</span>
              </td>
              <td>
                <span :class="['badge', emp.activo ? 'bg-success' : 'bg-danger']">
                  {{ emp.activo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td class="text-center">
                <div class="d-flex justify-content-center gap-1">
                  <button @click="openEditModal(emp.Id)"
                    class="btn btn-sm btn-outline-warning d-flex align-items-center shadow-sm"
                    data-bs-toggle="modal" data-bs-target="#userModal" title="Editar Empleado">
                    <i class="bi bi-pencil-square"></i>
                  </button>

                  <button v-if="emp.activo" @click="deactivateEmployee(emp.Id)"
                    class="btn btn-sm btn-outline-danger d-flex align-items-center shadow-sm"
                    title="Dar de Baja">
                    <i class="bi bi-person-x-fill"></i>
                  </button>

                  <button v-else @click="activateEmployee(emp.Id)"
                    class="btn btn-sm btn-outline-success d-flex align-items-center shadow-sm"
                    title="Reactivar Empleado">
                    <i class="bi bi-person-check-fill"></i>
                  </button>

                  <button @click="irAReporte(emp.Id)"
                    class="btn btn-sm btn-outline-info d-flex align-items-center shadow-sm"
                    style="color: #004d40; border-color: #004d40;" title="Ver Reporte">
                    <i class="bi bi-file-earmark-bar-graph"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="d-flex justify-content-between align-items-center p-3 border-top bg-white">
        <small class="text-muted">
          Mostrando {{ (currentPage - 1) * itemsPerPage + 1 }} - {{ Math.min(currentPage * itemsPerPage, totalRecords) }} de {{ totalRecords }} registros.
        </small>
        <nav>
          <ul class="pagination pagination-sm mb-0">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <a class="page-link shadow-none" href="#" @click.prevent="changePage(currentPage - 1)"> Anterior </a>
            </li>

            <template v-for="(page, index) in displayedPages" :key="index">
              <li v-if="page === '...'" class="page-item disabled">
                <span class="page-link border-0">...</span>
              </li>
              <li v-else class="page-item" :class="{ active: currentPage === page }">
                <a class="page-link shadow-none" href="#" @click.prevent="changePage(page)"
                  :style="currentPage === page ? { backgroundColor: colorAdvertencia, borderColor: colorAdvertencia, color: colorOscuro } : { color: colorOscuro }">
                  {{ page }}
                </a>
              </li>
            </template>

            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <a class="page-link shadow-none" href="#" @click.prevent="changePage(currentPage + 1)"> Siguiente </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <div v-if="!loading && !error && empleados.length === 0" class="alert alert-warning mt-4 border-0 shadow-sm">
      <i class="bi bi-info-circle me-2"></i>No se encontraron empleados registrados.
    </div>

    <router-link to="/dashboard" class="btn btn-secondary mt-5">
      <i class="bi bi-arrow-left me-2"></i>Volver al Panel de Control
    </router-link>

    <UserFormModal :editing-user-id="currentEditingId" @user-created-updated="handleEmployeeCreatedUpdated"
      ref="userModalRef" />
  </div>
</template>

<script setup>
// Lógica de script mantenida igual para asegurar funcionalidad de paginación y API
import { ref, onMounted, computed } from 'vue';
import api from '../services/api.js';
import UserFormModal from '../components/UserFormModal1.vue';
import Swal from 'sweetalert2';
import { useRouter } from 'vue-router';

const colorPrimario = '#4C0000';
const colorAdvertencia = '#FF8F00';
const colorPeligro = '#F44336';
const colorClaro = '#FFFFFF';
const colorOscuro = '#000000';

const router = useRouter();
const empleados = ref([]);
const loading = ref(true);
const error = ref(null);

const currentPage = ref(1);
const totalRecords = ref(0);
const itemsPerPage = 10;

const totalPages = computed(() => Math.ceil(totalRecords.value / itemsPerPage));

const displayedPages = computed(() => {
    const total = totalPages.value;
    const current = currentPage.value;
    const range = [];
    if (total <= 7) {
        for (let i = 1; i <= total; i++) range.push(i);
    } else {
        range.push(1);
        if (current > 4) range.push('...');
        let start = Math.max(2, current - 2);
        let end = Math.min(total - 1, current + 2);
        if (current <= 4) end = 5;
        if (current > total - 4) start = total - 4;
        for (let i = start; i <= end; i++) range.push(i);
        if (current < total - 3) range.push('...');
        range.push(total);
    }
    return range;
});

const currentEditingId = ref(null);
const userModalRef = ref(null);
const API_URL_PATH = '/api/employees';

const fetchEmployees = async () => {
    loading.value = true;
    error.value = null;
    try {
        const response = await api.get(API_URL_PATH, {
            params: { page: currentPage.value, limit: itemsPerPage }
        });
        empleados.value = response.data.data;
        totalRecords.value = response.data.total;
    } catch (err) {
        error.value = 'No se pudo conectar con el servidor.';
    } finally {
        loading.value = false;
    }
};

const changePage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
        fetchEmployees();
    }
};

const handleEmployeeCreatedUpdated = () => {
    currentPage.value = 1;
    fetchEmployees();
};

const openCreateModal = () => {
    currentEditingId.value = null;
    if (userModalRef.value) userModalRef.value.resetMessages();
};

const openEditModal = (id) => { currentEditingId.value = id; };

const irAReporte = (id) => {
    router.push({ name: 'ReporteUsuario', params: { id: id } });
};

const deactivateEmployee = async (id) => {
    const result = await Swal.fire({
        title: '¿Confirmar Baja?',
        text: `El empleado con ID ${id} será desactivado.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: colorPrimario,
        confirmButtonText: 'Sí, Desactivar'
    });
    if (result.isConfirmed) {
        try {
            await api.delete(`${API_URL_PATH}/${id}`);
            Swal.fire('Desactivado', 'Empleado dado de baja con éxito', 'success');
            fetchEmployees();
        } catch (err) {
            Swal.fire('Error', 'No se pudo completar la acción.', 'error');
        }
    }
};

const activateEmployee = async (id) => {
    const result = await Swal.fire({
        title: '¿Confirmar Alta?',
        text: `El empleado con ID ${id} será reactivado.`,
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#2e7d32',
        confirmButtonText: 'Sí, Activar'
    });
    if (result.isConfirmed) {
        try {
            await api.patch(`/api/users/${id}/activate`); 
            Swal.fire('¡Activado!', 'El empleado ha sido dado de alta.', 'success');
            fetchEmployees();
        } catch (err) {
            Swal.fire('Error', 'No se pudo activar al empleado.', 'error');
        }
    }
};

onMounted(fetchEmployees);
</script>

<style scoped>
.container-custom {
  max-width: 1400px; /* Ancho extendido como en UsuariosView */
  margin: 0 auto;
  padding: 0 20px;
}

.card {
  background-color: #ffffff;
  z-index: 1;
}

/* Espaciado interno de celdas para que el texto no toque bordes */
.table td, .table th {
  padding: 1rem 0.75rem;
}

/* Evita que los nombres largos rompan la tabla */
.text-nowrap {
  white-space: nowrap;
}

.pagination .page-link {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 35px;
  min-width: 35px;
  border-radius: 4px !important;
  margin: 0 2px;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  100% { transform: rotate(360deg); }
}

.mt-5 {
  margin-bottom: 4rem;
}
</style>