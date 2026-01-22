<template>
  <div class="container-fluid py-4">
    <div class="card shadow">
      <div class="card-header bg-primary text-white">
        <h5 class="mb-0"><i class="bi bi-arrow-left-right me-2"></i>Traspaso Masivo de Activos</h5>
      </div>
      <div class="card-body">
        <div class="row">
          <div class="col-md-6 border-end">
            <label class="form-label fw-bold text-danger">Persona Origen (Entrega)</label>
            <select class="form-select mb-3" v-model="traspaso.persona_origen_id" @change="fetchActivosOrigen">
              <option :value="null">Seleccione quien entrega...</option>
              <option v-for="p in personasList" :key="p.Id" :value="p.Id">{{ p.nombre_completo }}</option>
            </select>

            <div class="input-group mb-2" v-if="activosOrigen.length > 0">
                <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
                <input 
                    type="text" 
                    class="form-control" 
                    placeholder="Buscar por folio (Tag) o descripción..." 
                    v-model="filtroBusqueda"
                >
                <button v-if="filtroBusqueda" class="btn btn-outline-secondary" @click="filtroBusqueda = ''">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>

            <div class="lista-activos shadow-sm border rounded bg-light" style="height: 450px; overflow-y: auto;">
                <div class="p-2 bg-secondary text-white d-flex justify-content-between align-items-center sticky-top">
                    <span class="small">Activos en Custodia ({{ activosFiltrados.length }})</span>
                    <span class="badge bg-info text-dark">{{ seleccionados.length }} seleccionados</span>
                </div>
                <table class="table table-sm table-hover mb-0">
                    <thead class="table-light">
                        <tr>
                            <th width="40" class="text-center">
                                <input 
                                    type="checkbox" 
                                    class="form-check-input" 
                                    @change="seleccionarTodosFiltrados" 
                                    :checked="todosSeleccionados && activosFiltrados.length > 0"
                                >
                            </th>
                            <th>Etiqueta / Descripción</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="a in activosFiltrados" :key="a.id">
                            <td class="text-center">
                                <input type="checkbox" class="form-check-input" :value="a.id" v-model="seleccionados">
                            </td>
                            <td>
                                <div class="fw-bold small">{{ a.tag }}</div>
                                <div class="text-muted extra-small">{{ a.descripcion }}</div>
                            </td>
                        </tr>
                        <tr v-if="activosFiltrados.length === 0">
                            <td colspan="2" class="text-center py-4 text-muted">
                                {{ activosOrigen.length > 0 ? 'No coinciden resultados' : 'No hay activos' }}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
          </div>

          <div class="col-md-6">
            <label class="form-label fw-bold text-success">Persona Destino (Recibe)</label>
            <select class="form-select mb-3" v-model="traspaso.persona_destino_id" @change="fetchActivosDestino">
              <option :value="null">Seleccione quien recibe...</option>
              <option v-for="p in personasList" :key="p.Id" :value="p.Id">{{ p.nombre_completo }}</option>
            </select>

            <div class="lista-activos shadow-sm border rounded bg-light" style="height: 450px; overflow-y: auto;">
                <div class="p-2 bg-secondary text-white sticky-top small">Activos Actuales del Destino</div>
                <table class="table table-sm table-hover mb-0">
                    <thead class="table-light">
                        <tr>
                            <th>Etiqueta</th>
                            <th>Descripción</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="a in activosDestino" :key="a.id">
                            <td><span class="badge bg-dark">{{ a.tag }}</span></td>
                            <td class="small">{{ a.descripcion }}</td>
                        </tr>
                        <tr v-if="activosDestino.length === 0">
                            <td colspan="2" class="text-center py-4 text-muted">Sin activos previos</td>
                        </tr>
                    </tbody>
                </table>
            </div>
          </div>
        </div>

        <div class="row mt-4">
          <div class="col-12 text-center">
            <button class="btn btn-primary btn-lg px-5" :disabled="seleccionados.length === 0 || !traspaso.persona_destino_id" @click="confirmarTraspaso">
                Traspasar Activos Seleccionados ({{ seleccionados.length }}) <i class="bi bi-box-arrow-right ms-2"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '@/services/api';
import Swal from 'sweetalert2';

// --- ESTADOS ---
const personasList = ref([]);
const activosOrigen = ref([]);
const activosDestino = ref([]);
const seleccionados = ref([]);
const filtroBusqueda = ref(''); // Estado para el buscador

const traspaso = ref({
  persona_origen_id: null,
  persona_destino_id: null
});

// --- LÓGICA DE FILTRADO EN TIEMPO REAL ---
const activosFiltrados = computed(() => {
    if (!filtroBusqueda.value) return activosOrigen.value;
    
    const busqueda = filtroBusqueda.value.toLowerCase();
    return activosOrigen.value.filter(a => 
        a.tag.toLowerCase().includes(busqueda) || 
        a.descripcion.toLowerCase().includes(busqueda)
    );
});

// Lógica para seleccionar todos basándose en el filtro actual
const todosSeleccionados = computed(() => {
    return activosFiltrados.value.length > 0 && 
           activosFiltrados.value.every(a => seleccionados.value.includes(a.id));
});

const seleccionarTodosFiltrados = (e) => {
    if (e.target.checked) {
        // Agregamos a la selección actual los que están en el filtro y no estaban seleccionados
        const nuevosIds = activosFiltrados.value.map(a => a.id);
        seleccionados.value = [...new Set([...seleccionados.value, ...nuevosIds])];
    } else {
        // Quitamos de la selección solo los que están visibles en el filtro
        const idsFiltrados = activosFiltrados.value.map(a => a.id);
        seleccionados.value = seleccionados.value.filter(id => !idsFiltrados.includes(id));
    }
};

// --- MÉTODOS DE API ---
const fetchPersonas = async () => {
  try {
    const res = await api.get('/api/traspasos/personas');
    personasList.value = res.data;
  } catch (err) { console.error(err); }
};

const fetchActivosOrigen = async () => {
    seleccionados.value = [];
    filtroBusqueda.value = ''; // Limpiar buscador al cambiar de persona
    if (!traspaso.value.persona_origen_id) { activosOrigen.value = []; return; }
    try {
        const res = await api.get(`/api/traspasos/activos-responsable/${traspaso.value.persona_origen_id}`);
        activosOrigen.value = res.data;
    } catch (err) { console.error(err); }
};

const fetchActivosDestino = async () => {
    if (!traspaso.value.persona_destino_id) { activosDestino.value = []; return; }
    try {
        const res = await api.get(`/api/traspasos/activos-responsable/${traspaso.value.persona_destino_id}`);
        activosDestino.value = res.data;
    } catch (err) { console.error(err); }
};

const confirmarTraspaso = async () => {
    const result = await Swal.fire({
        title: '¿Confirmar traspaso?',
        text: `Se moverán ${seleccionados.value.length} activos al nuevo destino.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Confirmar'
    });

    if (result.isConfirmed) {
        try {
            await api.post('/api/traspasos/ejecutar', {
                persona_destino_id: traspaso.value.persona_destino_id,
                activos_ids: seleccionados.value
            });
            Swal.fire('Completado', 'Traspaso realizado con éxito', 'success');
            await fetchActivosOrigen();
            await fetchActivosDestino();
        } catch (err) {
            Swal.fire('Error', 'No se pudo completar la operación', 'error');
        }
    }
};

onMounted(() => fetchPersonas());
</script>