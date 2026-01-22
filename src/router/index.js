// src/router/index.js

import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import UsuariosView from '../views/UsuariosView.vue';
import PuestosView from '../views/PuestosView.vue';
import EmpleadosView from '../views/EmpleadosView.vue';
import AreasView from '../views/AreasView.vue';
import ClasificadorInternoView from '../views/ClasificadorInternoView.vue';
import FuentesFinanciamientoView from '../views/FuentesFinanciamientoView.vue';
import ClasificacionObjetoGastoView from '../views/ClasificacionObjetoGastoView.vue';
import ActivosView from '../views/ActivosView.vue';
import UbicacionesEdificiosView from '../views/UbicacionesEdificiosView.vue';
import ReporteActivosView from '../views/ReporteActivosView.vue';
import ReporteGeneralView from '../views/ReporteGeneralView.vue';
import TraspasoMasivoView from '../views/TraspasoMasivoView.vue';
import ReporteDepreciacionView from '../views/ReporteDepreciacionView.vue';
import HistorialActivosView from '../views/HistorialActivosView.vue';
import ActivoDetalleView from '../views/ActivoDetalleView.vue';

const routes = [
    { path: '/login', name: 'Login', component: LoginView },
    { path: '/', redirect: { name: 'Dashboard' } },
    // Protected routes
    { path: '/dashboard', name: 'Dashboard', component: DashboardView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador',] } },
    { path: '/usuarios', name: 'Usuarios', component: UsuariosView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador'] } },
    { path: '/puestos', name: 'Puestos', component: PuestosView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador',] } },
    { path: '/empleados', name: 'Empleados', component: EmpleadosView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador',] } },
    { path: '/areas', name: 'Areas', component: AreasView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador',] } },
    { path: '/clasificador-interno', name: 'ClasificadorInterno', component: ClasificadorInternoView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador',] } },
    { path: '/fuentes-financiamiento', name: 'FuentesFinanciamiento', component: FuentesFinanciamientoView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador',] } },
    { path: '/clasificacion-objeto-gasto', name: 'ClasificacionObjetoGasto', component: ClasificacionObjetoGastoView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador',] } },
    { path: '/activos', name: 'Activos', component: ActivosView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador',] } },
    { path: '/ubicaciones-edificios', name: 'UbicacionesEdificios', component: UbicacionesEdificiosView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador'] } },
    { path: '/usuarios/reporte/:id', name: 'ReporteUsuario', component: ReporteActivosView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador'] }, props: true },
    { path: '/activos/reporte-general', name: 'ReporteGeneral', component: ReporteGeneralView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador'] } }, 
    { path: '/activos/traspaso-masivo', name: 'TraspasoMasivo', component: TraspasoMasivoView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador'] } },
    { path: '/activos/reporte-depreciacion', name: 'ReporteDepreciacion', component: ReporteDepreciacionView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador'] } },
    { path: '/activos/historial-activos', name: 'HistorialActivos', component: HistorialActivosView, 
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador'] } },
    { path: '/activos/view/:tag', name: 'ActivoDetalle', component: ActivoDetalleView, props: true,
        meta: { requiresAuth: true, allowedRoles: ['superadministrador', 'administrador'] } },          
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach((to, from, next) => {
    const userInfoString = localStorage.getItem('usuario'); 
    if (to.meta.requiresAuth && !userInfoString) {
        return next({ name: 'Login' });
    } 
    
    if (to.name === 'Login' && userInfoString) {
        return next({ name: 'Dashboard' });
    }

    if (to.meta.requiresAuth && to.meta.allowedRoles && userInfoString) {
        let userRole = null;
        try {
            const userInfo = JSON.parse(userInfoString);
            userRole = userInfo.rol; 
        } catch (e) {
            console.error("Error al parsear la información del usuario en localStorage:", e);
            localStorage.removeItem('usuario');
            return next({ name: 'Login' });
        }

        const requiredRoles = to.meta.allowedRoles;

        if (!userRole || !requiredRoles.includes(userRole)) {
            alert('No tienes permisos suficientes para acceder a esta sección.');
            return next({ name: 'Dashboard' }); 
        }
    }
    next();
});
export default router;