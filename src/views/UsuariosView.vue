<template>
  <div class="container-custom py-5">
    <h1 class="mb-4 fw-bold" :style="{ color: colorPrimario }">
      <i class="bi bi-person-fill-gear me-2"></i>Gestión de Usuarios Administrativos
    </h1>
    <p class="lead text-muted">
      Listado y administración de usuarios con los roles de Administrador y Superadministrador.
    </p>

    <div class="d-flex justify-content-end mb-3">
      <button class="btn btn-lg fw-semibold" :style="{ backgroundColor: colorPrimario, color: colorClaro }"
        data-bs-toggle="modal" data-bs-target="#userModal" @click="openCreateModal">
        <i class="bi bi-person-plus-fill me-2"></i>Registrar Nuevo Usuario
      </button>
    </div>

    <div v-if="loading" class="alert alert-info border-0 shadow-sm">
      <i class="bi bi-arrow-clockwise spin me-2"></i>Cargando usuarios administrativos...
    </div>
    <div v-if="error" class="alert alert-danger border-0 shadow-sm">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>Error al cargar usuarios: {{ error }}
    </div>

    <div v-if="!loading && !error && usuarios.length" class="card border-0 shadow-lg mb-4">
      <div class="table-responsive">
        <table class="table table-striped table-hover align-middle mb-0">
          <thead :style="{ backgroundColor: colorPrimario, color: colorClaro }">
            <tr>
              <th scope="col" style="width: 5%;" class="px-3">ID</th>
              <th scope="col" style="width: 25%;">Nombre Completo</th>
              <th scope="col" style="width: 15%;">Correo Institucional</th>
              <th scope="col" style="width: 10%;">Teléfono</th>
              <th scope="col" style="width: 10%;">Puesto</th>
              <th scope="col" style="width: 10%;">Rol</th>
              <th scope="col" style="width: 5%;">Estado</th>
              <th scope="col" style="width: 20%;" class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in paginatedUsuarios" :key="user.Id">
              <th scope="row" class="px-3">{{ user.Id }}</th>
              <td class="text-nowrap fw-medium">
                {{ user.nombres }} {{ user.apellido_paterno }} {{ user.apellido_materno }}
              </td>
              <td>{{ user.correo_institucional }}</td>
              <td class="text-nowrap">{{ user.telefono_movil || 'N/A' }}</td>
              <td>
                <span class="badge bg-light text-dark border fw-normal">
                  {{ user.nombre_puesto }}
                </span>
              </td>
              <td>
                <span :class="getRoleBadge(user.roles)">{{ user.roles }}</span>
              </td>
              <td>
                <span :class="['badge', user.activo ? 'bg-success' : 'bg-danger']">
                  {{ user.activo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td class="text-center">
                <div class="d-flex justify-content-center gap-1">
                  <button @click="openEditModal(user.Id)"
                    class="btn btn-sm btn-outline-warning d-flex align-items-center shadow-sm"
                    data-bs-toggle="modal" data-bs-target="#userModal" title="Editar Usuario">
                    <i class="bi bi-pencil-square"></i>
                  </button>

                  <button v-if="user.activo" @click="deactivateUser(user.Id)"
                    class="btn btn-sm btn-outline-danger d-flex align-items-center shadow-sm"
                    title="Dar de Baja">
                    <i class="bi bi-person-x-fill"></i>
                  </button>

                  <button v-else @click="activateUser(user.Id)"
                    class="btn btn-sm btn-outline-success d-flex align-items-center shadow-sm"
                    title="Reactivar Usuario">
                    <i class="bi bi-person-check-fill"></i>
                  </button>

                  <button @click="irAReporte(user.Id)"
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
              <a class="page-link shadow-none" href="#" @click.prevent="currentPage--"> Anterior </a>
            </li>

            <template v-for="(page, index) in displayedPages" :key="index">
              <li v-if="page === '...'" class="page-item disabled">
                <span class="page-link border-0">...</span>
              </li>
              <li v-else class="page-item" :class="{ active: currentPage === page }">
                <a class="page-link shadow-none" href="#" @click.prevent="currentPage = page"
                  :style="currentPage === page ? { backgroundColor: colorAdvertencia, borderColor: colorAdvertencia, color: colorOscuro } : { color: colorOscuro }">
                  {{ page }}
                </a>
              </li>
            </template>

            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <a class="page-link shadow-none" href="#" @click.prevent="currentPage++"> Siguiente </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <router-link to="/dashboard" class="btn btn-secondary mt-5">
      <i class="bi bi-arrow-left me-2"></i>Volver al Panel de Control
    </router-link>

    <UserFormModal 
      :editing-user-id="currentEditingId" 
      @user-created-updated="handleUserCreatedUpdated"
      ref="userModalRef" 
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../services/api.js';
import UserFormModal from '../components/UserFormModal.vue';
import Swal from 'sweetalert2';
import { useRouter } from 'vue-router';

// Configuración de Colores
const colorPrimario = '#4C0000';
const colorAdvertencia = '#FF8F00';
const colorPeligro = '#F44336';
const colorClaro = '#FFFFFF';
const colorOscuro = '#000000';

const router = useRouter();
const usuarios = ref([]);
const loading = ref(true);
const error = ref(null);

// Paginación
const currentPage = ref(1);
const itemsPerPage = 10;
const totalRecords = computed(() => usuarios.value.length);
const totalPages = computed(() => Math.ceil(totalRecords.value / itemsPerPage));

const paginatedUsuarios = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return usuarios.value.slice(start, end);
});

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

// Badges de Rol (Normalizado para coincidir con DB)
const getRoleBadge = (role) => {
  const base = 'badge text-uppercase ';
  const r = role.toLowerCase();
  if (r === 'superadministrador') return base + 'bg-dark';
  if (r === 'administrador') return base + 'bg-primary';
  return base + 'bg-secondary';
};

const currentEditingId = ref(null);
const userModalRef = ref(null);

// Obtener Usuarios
const fetchUsers = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await api.get('/api/users');
    // Manejo de respuesta dependiendo de si el backend envía { data: [] } o solo []
    usuarios.value = response.data.data || response.data;
  } catch (err) {
    error.value = 'No se pudo conectar con el servidor.';
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const handleUserCreatedUpdated = () => fetchUsers();

const openCreateModal = () => {
  currentEditingId.value = null;
  if (userModalRef.value) userModalRef.value.resetMessages();
};

const openEditModal = (id) => { 
  currentEditingId.value = id; 
};

// Acciones de Activación / Desactivación
const deactivateUser = async (id) => {
  const result = await Swal.fire({
    title: '¿Confirmar Baja?',
    text: `El usuario con ID ${id} será desactivado.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: colorPrimario,
    confirmButtonText: 'Sí, Desactivar'
  });
  if (result.isConfirmed) {
    try {
      await api.delete(`/api/users/${id}`);
      Swal.fire('Desactivado', 'Usuario dado de baja con éxito', 'success');
      fetchUsers();
    } catch (err) {
       Swal.fire('Error', 'No se pudo completar la acción', 'error');
    }
  }
};

const activateUser = async (id) => {
  const result = await Swal.fire({
    title: '¿Confirmar Alta?',
    text: `El usuario con ID ${id} será reactivado.`,
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: '#2e7d32',
    confirmButtonText: 'Sí, Activar'
  });
  if (result.isConfirmed) {
    try {
      await api.patch(`/api/users/${id}/activate`);
      Swal.fire('¡Activado!', 'El usuario ha sido dado de alta.', 'success');
      fetchUsers();
    } catch (err) {
      Swal.fire('Error', 'No se pudo activar al usuario.', 'error');
    }
  }
};

const irAReporte = (id) => {
  router.push({ name: 'ReporteUsuario', params: { id: id } });
};

onMounted(fetchUsers);
</script>

<style scoped>
.container-custom {
  max-width: 1400px; /* Ancho extendido para evitar amontonamiento */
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