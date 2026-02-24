<template>
  <div class="container-fluid py-4 bg-white">
    <div class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
      <div>
        <h3 class="fw-bold text-dark mb-0">
          <i class="bi bi-file-earmark-medical-fill me-2 text-danger"></i>
          Expediente de Activo: <span class="text-secondary">{{ tag }}</span>
        </h3>
        <p class="text-muted small mb-0">Gestión de datos técnicos, contables y financieros por identificador único.</p>
      </div>
      <div class="d-flex gap-2">
        <button @click="openImageManager" class="btn btn-outline-dark shadow-sm">
          <i class="bi bi-images me-2"></i>Galería
        </button>
        <button @click="$router.push('/activos')" class="btn btn-light border shadow-sm">
          <i class="bi bi-arrow-left me-2"></i>Volver
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-danger" role="status"></div>
      <p class="mt-2 text-muted fw-light">Sincronizando información...</p>
    </div>

    <div v-else-if="activo" class="row g-4">
      <div class="col-lg-8">
        <form @submit.prevent="handleUpdate">
          <div class="card shadow-sm border-0 mb-4">
            <div class="card-header bg-dark text-white fw-bold py-3">
              <i class="bi bi-tag-fill me-2"></i>1. Identificación y Control
            </div>
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-12">
                  <label class="form-label text-uppercase small fw-bold text-muted">Descripción Completa</label>
                  <textarea v-model="activo.descripcion" class="form-control form-control-lg bg-light border-dark" rows="2"
                    required></textarea>
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">No. de Serie</label>
                  <input v-model="activo.no_serie" type="text" class="form-control border-dark" />
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">Marca</label>
                  <input v-model="activo.marca" type="text" class="form-control border-dark" />
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">Modelo</label>
                  <input v-model="activo.modelo" type="text" class="form-control border-dark" />
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">Proveedor</label>
                  <input v-model="activo.proveedor" type="text" class="form-control border-dark" />
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">Poliza</label>
                  <input v-model="activo.poliza" type="text" class="form-control border-dark" />
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">Factura</label>
                  <input v-model="activo.factura" type="text" class="form-control border-dark" />
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">Estado</label>
                  <select class="form-select border-success" id="estado" v-model="activo.estado">
                    <option value="ALTA">ALTA</option>
                    <option value="EN TRANSITO">EN TRANSITO</option>
                    <option value="BAJA">BAJA</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label text-uppercase small fw-bold text-muted">Estatus Físico</label>
                  <select v-model="activo.estatus_id" class="form-select border-danger">
                    <option v-for="e in catalogos.estatus" :key="e.Id" :value="e.Id">{{ e.estatus }}</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label text-uppercase small fw-bold text-muted">Ubicación Geográfica</label>
                  <div class="input-group">
                    <button v-if="activo.latitud" class="btn btn-outline-primary w-100" type="button"
                      data-bs-toggle="modal" data-bs-target="#mapaModal">
                      <i class="bi bi-geo-alt-fill me-2"></i>Ver en Mapa
                    </button>
                    <span v-else class="text-muted small mt-2">Sin coordenadas registradas.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card shadow-sm border-0 mb-4">
            <div class="card-header bg-secondary text-white fw-bold py-3">
              <i class="bi bi-diagram-3-fill me-2"></i>2. Clasificaciones Contables
            </div>
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label text-uppercase small fw-bold text-muted">Fuente de Financiamiento</label>
                  <select v-model="activo.fuente_id" class="form-select border-dark">
                    <option v-for="f in catalogos.fuentes" :key="f.Id" :value="f.Id">{{ f.concepto_adquisicion }}
                    </option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label text-uppercase small fw-bold text-muted">Clasificación Interna</label>
                  <select v-model="activo.clasificacion_id" class="form-select border-dark" disabled>
                    <option v-for="c in catalogos.clasificaciones" :key="c.Id" :value="c.Id">{{ c.clasificacion }}
                    </option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label text-uppercase small fw-bold text-muted">Concepto</label>
                  <select v-model="activo.concepto_id" class="form-select border-dark" disabled>
                    <option v-for="co in catalogos.conceptos" :key="co.Id" :value="co.Id">{{ co.concepto }}</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label text-uppercase small fw-bold text-muted">Partida</label>
                  <select v-model="activo.partida_id" class="form-select border-dark" disabled>
                    <option v-for="p in catalogos.partidas" :key="p.Id" :value="p.Id">{{ p.partida }}</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">COG</label>
                  <input v-model="activo.cog" type="text" class="form-control border-dark" disabled />
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">Cuenta Mayor</label>
                  <input v-model="activo.cuenta_mayor" type="text" class="form-control border-dark" disabled />
                </div>
                <div class="col-md-4">
                  <label class="form-label text-uppercase small fw-bold text-muted">Cuenta Registro</label>
                  <input v-model="activo.cuenta_registro" type="text" class="form-control border-dark" disabled />
                </div>
              </div>
            </div>
          </div>

          <div class="text-end mb-5">
            <button type="submit" class="btn btn-danger btn-lg px-5 shadow" :disabled="saving">
              <i class="bi bi-save me-2"></i>{{ saving ? 'Guardando...' : 'Actualizar Expediente' }}
            </button>
          </div>
        </form>
      </div>

      <div class="col-lg-4">
        <div class="card border-0 shadow-sm mb-4 bg-dark text-white">
          <div class="card-body py-4 text-center">
            <h6 class="text-uppercase small mb-3 opacity-75">Valor Actual en Libros</h6>
            <h2 class="display-6 fw-bold mb-4">${{ formatNumber(activo.valor_en_libros) }}</h2>
            <div class="border-top border-secondary pt-3 text-start">
              <div class="d-flex justify-content-between mb-1">
                <span class="small opacity-75">Costo Original:</span>
                <span class="fw-bold">${{ formatNumber(activo.costo) }}</span>
              </div>
              <div class="d-flex justify-content-between mb-1 text-danger">
                <span class="small opacity-100">Depr. Acumulada:</span>
                <span class="fw-bold">-${{ formatNumber(activo.depreciacion_acumulada) }}</span>
              </div>
              <div class="d-flex justify-content-between text-warning">
                <span class="small opacity-75">Depr. Mensual:</span>
                <span class="fw-bold">${{ formatNumber(activo.depreciacion_mensual) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <h6 class="fw-bold mb-3 border-bottom pb-2">Asignación de Resguardo</h6>
            <div class="mb-3">
              <label class="small text-muted d-block">Área Responsable</label>
              <select v-model="activo.area_id" class="form-select form-select-sm border-dark">
                <option v-for="a in catalogos.areas" :key="a.Id" :value="a.Id">{{ a.area }}</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="small text-muted d-block">Ubicación / Edificio</label>
              <select v-model="activo.ubicacion_id" class="form-select form-select-sm border-dark">
                <option v-for="u in catalogos.ubicaciones" :key="u.Id" :value="u.Id">{{ u.ubicacion }}</option>
              </select>
            </div>
            <div class="mb-0">
              <label class="small text-muted d-block">Persona a Cargo</label>
              <select v-model="activo.responsable_id" class="form-select form-select-sm border-primary" disabled>
                <option v-for="p in catalogos.responsables" :key="p.Id" :value="p.Id">{{ p.nombre_completo }}</option>
              </select>
            </div>
          </div>
        </div>

        <div class="card border-0 shadow-sm">
          <div class="card-body p-0">
            <ul class="list-group list-group-flush rounded">
              <li class="list-group-item d-flex justify-content-between align-items-center">
                <span class="small text-muted">Fecha Adquisición</span>
                <input type="date" v-model="activo.fecha_adquisicion"
                  class="form-control form-control-sm w-50 border-0 text-end fw-bold">
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center">
                <span class="small text-muted">Inicio Depreciación</span>
                <input type="date" v-model="activo.fecha_inicio_depreciacion"
                  class="form-control form-control-sm w-50 border-0 text-end fw-bold">
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="mapaModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content border-0">
          <div class="modal-header bg-primary text-white">
            <h5 class="modal-title"><i class="bi bi-map-fill me-2"></i>Ubicación: {{ tag }}</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body p-0">
            <div v-if="activo?.latitud" class="ratio ratio-16x9">
              <iframe :src="`https://maps.google.com/maps?q=${activo.latitud},${activo.longitud}&z=16&output=embed`"
                style="border:0;" allowfullscreen="" loading="lazy"></iframe>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ImageManagerModal ref="imageManagerRef" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '@/services/api';
import Swal from 'sweetalert2';
import ImageManagerModal from '@/components/ImageManagerModal.vue';

const props = defineProps(['tag']);
const loading = ref(true);
const saving = ref(false);
const activo = ref(null);
const catalogos = ref({});
const imageManagerRef = ref(null);

const formatNumber = (num) => {
  if (num === null || num === undefined) return "0.00";
  return parseFloat(num).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const openImageManager = () => {
  if (imageManagerRef.value) imageManagerRef.value.openModal(props.tag);
};

// Cargar Catálogos para los Dropdowns
const loadCatalogos = async () => {
  try {
    const res = await api.get('/api/activos/lookup-data1');
    catalogos.value = res.data;
  } catch (error) {
    console.error("Error catálogos:", error);
  }
};

// Cargar Datos del Activo
const loadData = async () => {
  try {
    loading.value = true;
    const res = await api.get(`/api/activos/by-tag/${encodeURIComponent(props.tag)}`);
    activo.value = res.data;

    // Formateo de fechas para inputs tipo date
    if (activo.value.fecha_adquisicion) activo.value.fecha_adquisicion = activo.value.fecha_adquisicion.split('T')[0];
    if (activo.value.fecha_inicio_depreciacion) activo.value.fecha_inicio_depreciacion = activo.value.fecha_inicio_depreciacion.split('T')[0];
  } catch (error) {
    Swal.fire('Error', 'No se encontró el activo solicitado.', 'error');
  } finally {
    loading.value = false;
  }
};

// Guardar Cambios por TAG
const handleUpdate = async () => {
  try {
    saving.value = true;
    // Enviamos el objeto activo completo a la nueva ruta PUT /by-tag/:tag
    await api.put(`/api/activos/by-tag/${encodeURIComponent(props.tag)}`, activo.value);

    Swal.fire({
      icon: 'success',
      title: 'Guardado',
      text: 'Los cambios se aplicaron correctamente.',
      timer: 1500,
      showConfirmButton: false
    });

    // Recargamos para refrescar los cálculos de depreciación si el costo cambió
    loadData();
  } catch (error) {
    console.error("Error al actualizar:", error);
    Swal.fire('Error', 'No se pudieron guardar los cambios en el servidor.', 'error');
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadCatalogos();
  loadData();
});
</script>

<style scoped>
.form-control:focus,
.form-select:focus {
  border-color: #dc3545;
  box-shadow: 0 0 0 0.25rem rgba(220, 53, 69, 0.1);
}

.card {
  border-radius: 12px;
}

.form-label {
  letter-spacing: 0.5px;
}
</style>