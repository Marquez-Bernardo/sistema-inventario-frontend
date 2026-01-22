<template>
  <div class="container-fluid py-5 px-4 bg-white min-vh-100">
    <div class="institutional-header mb-4 border-bottom border-3 border-dark pb-3">
      <div class="row align-items-center">
        <div class="col-3 text-start">
          <img src="/src/assets/upqroo_logo1.png" alt="Logo UPQROO" class="img-fluid" style="max-height: 80px;">
        </div>
        <div class="col-6 text-center">
          <h4 class="fw-bold m-0 text-uppercase">Universidad Politécnica de Quintana Roo</h4>
          <h5 class="m-0 mt-1">Resguardo Individual de Activos Fijos</h5>
          <p class="small text-muted mb-0">Secretaría de Administración y Finanzas</p>
        </div>
        <div class="col-3 text-end">
          <div class="small fw-bold">Fecha de Impresión:</div>
          <div class="small">{{ new Date().toLocaleDateString('es-MX') }}</div>
        </div>
      </div>
    </div>
    <div class="d-flex justify-content-end mb-3 d-print-none gap-2">
      <button @click="imprimir" class="btn btn-primary btn-sm">
        <i class="bi bi-printer me-2"></i>Imprimir Resguardo
      </button>
      <button @click="volver" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-arrow-left me-2"></i>Regresar
      </button>
    </div>

    <div class="report-header mb-4" v-if="usuario">
      <div class="row mb-2">
        <div class="col-auto fw-bold text-uppercase" style="min-width: 150px;">RESGUARDO DE:</div>
        <div class="col text-uppercase border-bottom border-dark">
          {{ usuario.nombres }} {{ usuario.apellido_paterno }} {{ usuario.apellido_materno }}
        </div>
      </div>
      <div class="row mb-2">
        <div class="col-auto fw-bold text-uppercase" style="min-width: 150px;">PUESTO:</div>
        <div class="col text-uppercase border-bottom border-dark">
          {{ usuario.nombre_puesto || 'PUESTO NO ASIGNADO' }}
        </div>
      </div>
      <div class="row mb-2">
        <div class="col-auto fw-bold text-uppercase" style="min-width: 150px;">LISTADO AL:</div>
        <div class="col text-uppercase border-bottom border-dark">
          {{ fechaActualFormateada }}
        </div>
      </div>
    </div>

    <div v-if="loading" class="text-center py-5 d-print-none">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="mt-2">Procesando datos contables...</p>
    </div>

    <div v-if="!loading && !error && activos.length" class="report-body">
      <div class="table-responsive">
        <table class="table table-sm align-middle">
          <thead>
            <tr class="text-uppercase fw-bold border-bottom border-2 border-dark" style="font-size: 0.75rem;">
              <th class="py-2">TAG</th>
              <th>Descripción</th>
              <th>Marca</th>
              <th>Modelo</th>
              <th>Serie</th>
              <th class="text-center">Inicio Dep.</th>
              <th class="text-end">Costo Original</th>
              <th class="text-end text-primary">Valor Actual</th>
              <th class="ps-4">Área</th>
            </tr>
          </thead>
          <tbody style="font-size: 0.8rem;">
            <tr v-for="activo in activos" :key="activo.id" class="border-bottom">
              <td class="fw-bold">{{ activo.tag }}</td>
              <td class="text-uppercase">{{ activo.descripcion }}</td>
              <td class="text-uppercase">{{ activo.marca }}</td>
              <td class="text-uppercase">{{ activo.modelo }}</td>
              <td class="font-monospace text-uppercase">{{ activo.serie }}</td>
              <td class="text-center">{{ formatearFecha(activo.fecha_inicio) }}</td>
              <td class="text-end">${{ formatearMoneda(activo.costo_original) }}</td>
              <td class="text-end fw-bold text-primary">${{ formatearMoneda(activo.valor_actual) }}</td>
              <td class="ps-4 text-uppercase small text-muted">{{ activo.area }}</td>
            </tr>
          </tbody>
          <tfoot class="fw-bold border-top border-dark">
            <tr>
              <td colspan="6" class="text-end text-uppercase py-3">Totales:</td>
              <td class="text-end py-3">${{ formatearMoneda(totalOriginal) }}</td>
              <td class="text-end py-3 text-primary">${{ formatearMoneda(totalActual) }}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div class="row text-center mt-5 pt-5 pb-4">
        <div class="col-3">
          <div class="signature-line mx-auto mb-2"></div>
          <p class="mb-0 fw-bold small text-uppercase">Elaboró</p>
          <p class="fw-bold mb-0 text-uppercase" style="font-size: 1rem;">LIC. Xiomara Sarahi Farfan Chuc</p>
          <p class="small text-muted mb-0" style="font-size: 0.6rem;">AUXILIAR DE RECURSOS HUMANOS</p>
        </div>
        <div class="col-3">
          <div class="signature-line mx-auto mb-2"></div>
          <p class="mb-0 fw-bold small text-uppercase">Validó</p>
          <p class="fw-bold mb-0 text-uppercase" style="font-size: 1rem;">LIC. Emmanuel Guzman Hernandez</p>
          <p class="small text-muted mb-0" style="font-size: 0.6rem;">JEFE DEL DEPARTAMENTO DE RECURSOS HUMANOS</p>
        </div>
        <div class="col-3">
          <div class="signature-line mx-auto mb-2"></div>
          <p class="mb-0 fw-bold small text-uppercase">Resguardante</p>
          <p class="fw-bold mb-0 text-uppercase" style="font-size: 1rem;">{{ usuario.nombres }} {{
            usuario.apellido_paterno }} {{ usuario.apellido_materno }}</p>
          <p class="small text-uppercase mb-0" style="font-size: 0.6rem;">
            {{ usuario.nombre_puesto || 'RESPONSABLE' }}
          </p>
        </div>
        <div class="col-3">
          <div class="signature-line mx-auto mb-2"></div>
          <p class="mb-0 fw-bold small text-uppercase">Autorizó</p>
          <p class="fw-bold mb-0 text-uppercase" style="font-size: 1rem;">MTRO. Jorge Edgar Palma Carrillo</p>
          <p class="small text-muted mb-0" style="font-size: 0.6rem;">RECTOR</p>
        </div>
      </div>

      <div class="mt-5 pt-3 border-top border-secondary">
        <p class="small mb-0">
          <strong>Nota: Con fundamento en el articulo 47, fracción III y V de la ley de Responsabilidad de los
            Servidores Públicos.</strong>
        </p>
        <p class="small mb-0">
          <strong>La persona resguardante que firma el presente resguardo esta obligado a cuidar de la conservación del
            (los) bien (es) descrito(s) y será responsable de estos.</strong>
        </p>
      </div>
    </div>

    <div v-else-if="!loading && !activos.length" class="alert alert-warning mt-4 d-print-none">
      No se encontraron activos bajo el resguardo de este usuario.
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../services/api.js';

const route = useRoute();
const router = useRouter();

const activos = ref([]);
const usuario = ref(null);
const loading = ref(true);
const error = ref(null);

const fechaActualFormateada = computed(() => {
  return new Intl.DateTimeFormat('es-MX', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(new Date());
});

const totalOriginal = computed(() =>
  activos.value.reduce((acc, a) => acc + parseFloat(a.costo_original || 0), 0)
);

const totalActual = computed(() =>
  activos.value.reduce((acc, a) => acc + parseFloat(a.valor_actual || 0), 0)
);

const fetchReporte = async () => {
  loading.value = true;
  try {
    const userId = route.params.id;
    const [userRes, reportRes] = await Promise.all([
      api.get(`/api/users/${userId}`),
      api.get(`/api/reportes/responsable/${userId}`)
    ]);

    usuario.value = userRes.data;
    activos.value = reportRes.data;
  } catch (err) {
    console.error('Error:', err);
    error.value = 'Error al cargar los datos del resguardo.';
  } finally {
    loading.value = false;
  }
};

const formatearMoneda = (valor) => {
  return parseFloat(valor).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const formatearFecha = (fecha) => {
  if (!fecha) return 'N/A';
  return new Date(fecha).toLocaleDateString('es-MX');
};

const imprimir = () => window.print();
const volver = () => router.push({ name: 'Usuarios' });

onMounted(fetchReporte);
</script>

<style scoped>
.container-fluid {
  max-width: 1400px;
  color: #000;
}

.signature-line {
  border-top: 1px solid #000;
  width: 85%;
}

@media print {
  @page {
    size: landscape;
    margin: 1cm;
  }

  .d-print-none {
    display: none !important;
  }

  .container-fluid {
    width: 100%;
    padding: 0 !important;
  }

  .report-header .border-bottom {
    border-bottom: 1px solid #000 !important;
  }
}
</style>