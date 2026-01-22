<template>
  <div class="container-fluid py-4">
    <div class="card shadow">
      <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
        <h5 class="mb-0">
          <i class="bi bi-calculator-fill me-2"></i>Simulador y Reporte de Depreciación
        </h5>
        <span class="badge bg-primary">Hoy: {{ fechaHoy }}</span>
      </div>

      <div class="card-body">
        <div class="row g-3 mb-4">
          <div class="col-md-5">
            <label class="form-label fw-bold text-secondary">
              <i class="bi bi-search me-1"></i>Buscar Activo
            </label>
            <input 
              type="text" 
              class="form-control" 
              placeholder="Filtrar por etiqueta (Tag) o descripción..." 
              v-model="filtroTexto"
            />
          </div>

          <div class="col-md-5">
            <label class="form-label fw-bold text-primary">
              <i class="bi bi-clock-history me-1"></i>Simular Depreciación a Mes:
            </label>
            <select class="form-select border-primary" v-model="mesSimulado">
              <option :value="null">Tiempo Real (Cálculo a la fecha actual)</option>
              <optgroup label="Proyección por años">
                <option v-for="mes in 600" :key="mes" :value="mes">
                  Mes {{ mes }} ({{ (mes / 12).toFixed(1) }} años)
                </option>
              </optgroup>
            </select>
          </div>

          <div class="col-md-2 d-flex align-items-end">
            <button class="btn btn-outline-secondary w-100" @click="limpiarFiltros">
              <i class="bi bi-eraser me-1"></i>Limpiar
            </button>
          </div>
        </div>

        <div class="table-responsive">
          <table class="table table-hover align-middle border">
            <thead class="table-light">
              <tr class="small text-center text-uppercase">
                <th>Activo</th>
                <th>Partida</th>
                <th>Costo Original</th>
                <th>Meses Reales</th>
                <th class="bg-light border-start">Valor Actual (Hoy)</th>
                <th class="table-primary border-start">Meses Sim.</th>
                <th class="table-primary">Valor Simulado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="a in activosProcesados" :key="a.tag" class="small">
                <td>
                  <div class="fw-bold text-primary">{{ a.tag }}</div>
                  <div class="text-muted text-truncate" style="max-width: 250px;">{{ a.descripcion }}</div>
                </td>
                <td class="text-center">{{ a.partida }}</td>
                <td class="text-end fw-bold">${{ formatNumber(a.costo_original) }}</td>
                <td class="text-center">{{ a.meses_reales }}</td>
                
                <td class="text-end fw-bold bg-light border-start">
                  ${{ formatNumber(a.valor_actual_real) }}
                </td>

                <td class="text-center table-primary fw-bold border-start">
                  {{ a.meses_a_aplicar }}
                </td>
                <td class="text-end table-primary fw-bold" :class="a.valor_simulado > 0 ? 'text-primary' : 'text-danger'">
                  ${{ formatNumber(a.valor_simulado) }}
                </td>
              </tr>
              
              <tr v-if="activosProcesados.length === 0">
                <td colspan="7" class="text-center py-5 text-muted">
                  <i class="bi bi-info-circle me-2"></i>No se encontraron activos con los filtros aplicados.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '@/services/api';

// --- ESTADO ---
const activosRaw = ref([]);
const filtroTexto = ref('');
const mesSimulado = ref(null); // null = tiempo real
const fechaHoy = new Date().toLocaleDateString();

// --- CARGA DE DATOS ---
const fetchReporte = async () => {
  try {
    const res = await api.get('/api/reportes/detallado-depreciacion');
    activosRaw.value = res.data;
  } catch (err) {
    console.error("Error al obtener el reporte:", err);
  }
};

// --- LÓGICA COMPUTADA (Filtros y Cálculos) ---
const activosProcesados = computed(() => {
  return activosRaw.value
    .filter(a => {
      const busqueda = filtroTexto.value.toLowerCase();
      return a.tag.toLowerCase().includes(busqueda) || 
             a.descripcion.toLowerCase().includes(busqueda);
    })
    .map(a => {
      // Determinamos qué meses aplicar: los seleccionados o los reales de la base de datos
      const mesesAAplicar = mesSimulado.value !== null ? mesSimulado.value : a.meses_reales;
      
      // Cálculo dinámico de depreciación acumulada para la simulación
      const depreciacionAcumuladaSim = Math.min(a.depreciacion_mensual * mesesAAplicar, a.costo_original);
      const valorSimulado = a.costo_original - depreciacionAcumuladaSim;

      return {
        ...a,
        meses_a_aplicar: mesesAAplicar,
        valor_simulado: parseFloat(valorSimulado.toFixed(2))
      };
    });
});

// --- MÉTODOS ---
const limpiarFiltros = () => {
  filtroTexto.value = '';
  mesSimulado.value = null;
};

const formatNumber = (num) => {
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
};

// --- CICLO DE VIDA ---
onMounted(() => {
  fetchReporte();
});
</script>

<style scoped>
.table th {
  font-size: 0.75rem;
  letter-spacing: 0.5px;
}
.table-primary {
  --bs-table-bg: #e7f1ff;
}
</style>