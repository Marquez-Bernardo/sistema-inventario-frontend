<template>
  <div class="container-fluid py-4">
    <div class="card shadow-lg border-0">
      <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
        <h5 class="mb-0">
          <i class="bi bi-pencil-square me-2"></i>
          Edición de Activo: <span class="badge bg-danger">{{ tag }}</span>
        </h5>
        <div class="d-flex gap-2">
          <button @click="openImageManager" class="btn btn-sm btn-info text-white shadow-sm">
            <i class="bi bi-images me-1"></i> Gestionar Imágenes
          </button>
          <button @click="$router.push('/activos')" class="btn btn-sm btn-outline-light">
            <i class="bi bi-arrow-left me-1"></i> Volver a la Lista
          </button>
        </div>
      </div>

      <div class="card-body bg-light">
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-danger" role="status"></div>
          <p class="mt-2 text-muted">Cargando información detallada...</p>
        </div>

        <form v-else-if="activo" @submit.prevent="handleUpdate">
          <div class="card mb-3 border-start border-danger border-4">
            <div class="card-body">
              <h6 class="card-title text-danger mb-3 fw-bold">1. Identificación y Control</h6>
              <div class="row g-3">
                <div class="col-md-3">
                  <label class="form-label fw-bold small">TAG</label>
                  <input v-model="activo.tag" type="text" class="form-control bg-white" readonly />
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-bold small">No. Serie</label>
                  <input v-model="activo.no_serie" type="text" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-bold small">Descripción *</label>
                  <textarea v-model="activo.descripcion" class="form-control" rows="1" required></textarea>
                </div>
              </div>
            </div>
          </div>

          <div class="card mb-3 border-start border-primary border-4">
            <div class="card-body">
              <h6 class="card-title text-primary mb-3 fw-bold">2. Detalles Técnicos</h6>
              <div class="row g-3">
                <div class="col-md-4">
                  <label class="form-label fw-bold small">Marca</label>
                  <input v-model="activo.marca" type="text" class="form-control" />
                </div>
                <div class="col-md-4">
                  <label class="form-label fw-bold small">Modelo</label>
                  <input v-model="activo.modelo" type="text" class="form-control" />
                </div>
                <div class="col-md-4">
                  <label class="form-label fw-bold small">Estatus Físico</label>
                  <select v-model="activo.estatus_id" class="form-select">
                    <option v-for="e in catalogos.estatus" :key="e.Id" :value="e.Id">{{ e.estatus }}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div class="card mb-3 border-start border-success border-4">
            <div class="card-body">
              <h6 class="card-title text-success mb-3 fw-bold">3. Ubicación y Responsable</h6>
              <div class="row g-3">
                <div class="col-md-4">
                  <label class="form-label fw-bold small">Área</label>
                  <select v-model="activo.area_id" class="form-select">
                    <option v-for="a in catalogos.areas" :key="a.Id" :value="a.Id">{{ a.area }}</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label fw-bold small">Ubicación/Edificio</label>
                  <select v-model="activo.ubicacion_id" class="form-select">
                    <option v-for="u in catalogos.ubicaciones" :key="u.Id" :value="u.Id">{{ u.ubicacion }}</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label fw-bold small">Responsable</label>
                  <select v-model="activo.responsable_id" class="form-select bg-light" disabled>
                    <option v-for="r in catalogos.responsables" :key="r.Id" :value="r.Id">{{ r.nombre_completo }}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div class="card mb-4 border-start border-warning border-4">
            <div class="card-body">
              <h6 class="card-title text-warning mb-3 fw-bold">4. Información Financiera</h6>
              <div class="row g-3">
                <div class="col-md-3">
                  <label class="form-label fw-bold small">Costo</label>
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <input v-model="activo.costo" type="number" step="0.01" class="form-control" />
                  </div>
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-bold small">Fuente Financiamiento</label>
                  <select v-model="activo.fuente_id" class="form-select">
                    <option v-for="f in catalogos.fuentes" :key="f.Id" :value="f.Id">{{ f.concepto_adquisicion }}</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-bold small">Fecha Adquisición</label>
                  <input v-model="activo.fecha_adquisicion" type="date" class="form-control bg-light" readonly />
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-bold small">Estado Lógico</label>
                  <select v-model="activo.estado" class="form-select bg-light">
                    <option value="ALTA">ALTA</option>
                    <option value="BAJA">BAJA</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div class="d-flex justify-content-end gap-2">
            <button type="button" @click="$router.push('/activos')" class="btn btn-secondary px-4">Cancelar</button>
            <button type="submit" class="btn btn-danger px-5 shadow-sm">
              <i class="bi bi-save me-1"></i> Guardar Cambios
            </button>
          </div>
        </form>

        <div v-else class="alert alert-warning text-center">
          No se encontró ningún activo con el TAG: <strong>{{ tag }}</strong>
        </div>
      </div>
    </div>

    <ImageManagerModal ref="imageManagerRef" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '@/services/api'; //
import Swal from 'sweetalert2';
import ImageManagerModal from '@/components/ImageManagerModal.vue';

const props = defineProps(['tag']);
const loading = ref(true);
const activo = ref(null);
const imageManagerRef = ref(null);

const catalogos = ref({
  fuentes: [],
  clasificaciones: [],
  conceptos: [],
  areas: [],
  ubicaciones: [],
  responsables: [],
  estatus: []
});

const openImageManager = () => {
  if (imageManagerRef.value) {
    imageManagerRef.value.openModal(props.tag); //
  }
};

const loadData = async () => {
  try {
    loading.value = true;
    const resCat = await api.get('/api/activos/lookup-data'); //
    catalogos.value = resCat.data;

    const resAct = await api.get(`/api/activos/by-tag/${encodeURIComponent(props.tag)}`); //
    activo.value = resAct.data;

    if (activo.value.fecha_adquisicion) {
      activo.value.fecha_adquisicion = activo.value.fecha_adquisicion.split('T')[0]; //
    }
  } catch (error) {
    console.error("Error al cargar datos:", error);
    Swal.fire('Error', 'No se pudo obtener la información del activo.', 'error');
  } finally {
    loading.value = false;
  }
};

const handleUpdate = async () => {
  try {
    await api.put(`/api/activos/${activo.value.id}`, activo.value); //
    Swal.fire({
      icon: 'success',
      title: '¡Actualizado!',
      text: 'El activo ha sido modificado correctamente.',
      timer: 2000,
      showConfirmButton: false
    });
  } catch (error) {
    console.error("Error al actualizar:", error);
    Swal.fire('Error', 'Hubo un problema al guardar los cambios.', 'error');
  }
};

onMounted(loadData);
</script>

<style scoped>
.form-label { margin-bottom: 0.2rem; }
.card { border-radius: 12px; }
.form-control:focus, .form-select:focus {
  border-color: #4C0000;
  box-shadow: 0 0 0 0.2rem rgba(76, 0, 0, 0.25);
}
/* Estilo opcional para que los campos bloqueados se vean claramente desactivados */
.bg-light[readonly], .form-select:disabled {
  background-color: #e9ecef !important;
  cursor: not-allowed;
}
</style>