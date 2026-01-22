<template>
    <div class="container-fluid py-5 px-4 bg-white min-vh-100 d-print-block p-0">

        <div class="institutional-header mb-4 border-bottom border-3 border-dark pb-3">
            <div class="row align-items-center">
                <div class="col-3 text-start">
                    <img src="/src/assets/upqroo_logo1.png" alt="Logo UPQROO" class="img-fluid"
                        style="max-height: 80px;">
                </div>
                <div class="col-6 text-center">
                    <h4 class="fw-bold m-0 text-uppercase">Universidad Politécnica de Quintana Roo</h4>
                    <h5 class="m-0 mt-1">Reporte General de Activos Fijos</h5>
                    <p class="small text-muted mb-0">Secretaría de Administración y Finanzas</p>
                </div>
                <div class="col-3 text-end">
                    <div class="small fw-bold">Fecha de Impresión:</div>
                    <div class="small">{{ new Date().toLocaleDateString('es-MX') }}</div>
                </div>
            </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mb-4 d-print-none">
            <h2 class="fw-bold text-uppercase m-0 fs-5">Vista Previa del Reporte</h2>
            <div class="gap-2 d-flex">
                <button @click="imprimir" class="btn btn-primary btn-sm">
                    <i class="bi bi-printer me-2"></i>Imprimir Reporte
                </button>
                <button @click="volver" class="btn btn-outline-secondary btn-sm">Regresar</button>
            </div>
        </div>

        <div v-if="!loading" class="report-body">
            <table class="table table-sm align-middle table-bordered-print">
                <thead>
                    <tr class="text-uppercase fw-bold border-bottom border-2 border-dark" style="font-size: 0.7rem;">
                        <th>TAG</th>
                        <th>Descripción</th>
                        <th>Marca</th>
                        <th>Modelo</th>
                        <th class="text-center">Adquisición</th>
                        <th class="text-end">Costo Original</th>
                        <th class="text-end">Valor Actual</th>
                        <th class="ps-4">Responsable</th>
                    </tr>
                </thead>
                <tbody style="font-size: 0.7rem;">
                    <tr v-for="activo in activos" :key="activo.id" class="border-bottom">
                        <td class="fw-bold">{{ activo.tag }}</td>
                        <td class="text-wrap-report">{{ activo.descripcion }}</td>
                        <td>{{ activo.marca }}</td>
                        <td>{{ activo.modelo }}</td>
                        <td class="text-center">{{ formatearFecha(activo.fecha_adquisicion) }}</td>
                        <td class="text-end">${{ formatearMoneda(activo.costo_original) }}</td>
                        <td class="text-end fw-bold text-primary">${{ formatearMoneda(activo.valor_actual) }}</td>
                        <td class="ps-4 text-uppercase">{{ activo.responsable_nombre || 'Sin asignar' }}</td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr class="border-top border-2 border-dark fw-bold text-uppercase"
                        style="font-size: 0.75rem; background-color: #f8f9fa;">
                        <td colspan="5" class="text-end py-2">Totales Generales:</td>
                        <td class="text-end py-2">${{ formatearMoneda(totalOriginal) }}</td>
                        <td class="text-end py-2 text-primary">${{ formatearMoneda(totalActual) }}</td>
                        <td class="ps-4 py-2 small text-muted">({{ activos.length }} Activos)</td>
                    </tr>
                </tfoot>
            </table>
        </div>

        <div class="mt-5 pt-4 footer-signatures">
            <div class="row text-center mt-5">
                <div class="col-4">
                    <div class="mx-auto border-top-signature pt-2" style="width: 85%;">
                        <p class="fw-bold mb-0 text-uppercase" style="font-size: 0.6rem;">Elaboró</p>
                        <p class="fw-bold mb-0 text-uppercase" style="font-size: 0.8rem;">LIC. Xiomara Sarahi Farfan
                            Chuc</p>
                        <p class="mb-0 text-uppercase" style="font-size: 0.55rem;">Auxiliar de recursos humanos</p>
                    </div>
                </div>
                <div class="col-4">
                    <div class="mx-auto border-top-signature pt-2" style="width: 85%;">
                        <p class="fw-bold mb-0 text-uppercase" style="font-size: 0.6rem;">Validó</p>
                        <p class="fw-bold mb-0 text-uppercase" style="font-size: 0.8rem;">LIC. Emmanuel Guzman Hernandez
                        </p>
                        <p class="mb-0 text-uppercase" style="font-size: 0.55rem;">Jefe del departamento de recursos
                            humanos</p>
                    </div>
                </div>
                <div class="col-4">
                    <div class="mx-auto border-top-signature pt-2" style="width: 85%;">
                        <p class="fw-bold mb-0 text-uppercase" style="font-size: 0.6rem;">Autorizó</p>
                        <p class="fw-bold mb-0 text-uppercase" style="font-size: 0.8rem;">MTRO. Jorge Edgar Palma
                            Carrillo</p>
                        <p class="mb-0 text-uppercase" style="font-size: 0.55rem;">Rector</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api.js';

const router = useRouter();
const activos = ref([]);
const loading = ref(true);

// Cálculos de Totales
const totalOriginal = computed(() =>
    activos.value.reduce((acc, a) => acc + parseFloat(a.costo_original || 0), 0)
);
const totalActual = computed(() =>
    activos.value.reduce((acc, a) => acc + parseFloat(a.valor_actual || 0), 0)
);

const fetchGeneral = async () => {
    try {
        const res = await api.get('/api/reportes/general');
        activos.value = res.data;
    } finally { loading.value = false; }
};

const formatearMoneda = (v) => parseFloat(v).toLocaleString('es-MX', { minimumFractionDigits: 2 });
const formatearFecha = (f) => f ? new Date(f).toLocaleDateString('es-MX') : 'N/A';
const imprimir = () => window.print();
const volver = () => router.push({ name: 'Activos' });

onMounted(fetchGeneral);
</script>

<style scoped>
.border-top-signature {
    border-top: 1.5px solid #000 !important;
}

.text-wrap-report {
    white-space: normal !important;
    max-width: 250px;
}

@media print {

    /* Ocultamos Navbar y Footer (Asegúrate de poner d-print-none en esos componentes también) */
    nav,
    .navbar,
    footer,
    .footer,
    .d-print-none,
    .btn {
        display: none !important;
    }

    body {
        background-color: white !important;
        margin: 0;
        padding: 0;
    }

    @page {
        size: letter landscape;
        margin: 1cm;
    }

    .table {
        width: 100% !important;
        border-color: #000 !important;
    }

    .table th {
        background-color: #f2f2f2 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }

    .footer-signatures {
        page-break-inside: avoid;
        margin-top: 40px !important;
    }

    .text-primary {
        color: #000 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }
}
</style>