// src/views/LoginView.vue

<template>
  <div class="login-container shadow-lg">
    <img src="/src/assets/upqroo_logo1.png" alt="Logo Universidad Politécnica de Quintana Roo" class="upqroo-logo">
    
    <h2>🔑 Inicio de Sesión</h2>
    <form @submit.prevent="login">
      <div class="form-group">
        <label for="email">Correo Institucional:</label>
        <input type="email" id="email" v-model="email" required class="form-control">
      </div>
      <div class="form-group">
        <label for="password">Contraseña:</label>
        <input type="password" id="password" v-model="password" required class="form-control">
      </div>
      <button type="submit" class="btn-login-custom">Iniciar Sesión</button>
      <p v-if="error" class="error-message">{{ error }}</p>
    </form>
  </div>
  <div v-if="showAccessModal" class="modal-overlay">
    <div class="modal-content">
      <div class="modal-header">
        <h3>🚫 Acceso Restringido</h3>
      </div>
      <div class="modal-body">
        <p>Hola, <strong>{{ userData.nombre }}</strong>.</p>
        <p>Tu rol actual es: <span class="badge-role">{{ userData.rol }}</span></p>
        <hr>
        <p class="warning-text">
          Lo sentimos, no tienes los permisos necesarios para ingresar al panel administrativo. 
          Si crees que esto es un error, contacta al administrador del sistema.
        </p>
      </div>
      <div class="modal-footer">
        <button @click="closeGreeting" class="btn-close-modal">Entendido</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '@/services/api'; 
import { useRouter } from 'vue-router';

const router = useRouter();

const email = ref('');
const password = ref('');
const error = ref('');

// Estados para el modal de acceso denegado
const showAccessModal = ref(false);
const userData = ref(null);

const login = async () => {
    error.value = ''; 
    try {
        const response = await api.post(`/api/auth/login`, {
            correo_institucional: email.value,
            password: password.value,
        });

        const { usuario } = response.data;
        
        // --- LÓGICA DE VERIFICACIÓN DE ROLES ---
        // Ajusta 'rol' según el nombre exacto que devuelva tu API (ej. usuario.rol.nombre o usuario.id_rol)
        const role = usuario.rol?.toLowerCase(); 

        if (role === 'administrador' || role === 'superadministrador') {
            // Guardar y redirigir
            localStorage.setItem('usuario', JSON.stringify(usuario));
            router.push({ name: 'Dashboard' });
        } else {
            // Es un empleado u otro rol no autorizado
            userData.value = usuario;
            showAccessModal.value = true;
            // No guardamos en localStorage para que no mantenga sesión activa en el dashboard
        }

    } catch (err) {
        if (err.response && err.response.data && err.response.data.mensaje) {
            error.value = err.response.data.mensaje;
        } else {
            error.value = 'Error de conexión con el servidor.';
        }
    }
};

const closeGreeting = () => {
    showAccessModal.value = false;
    email.value = '';
    password.value = '';
};
</script>

<style scoped>
/* Colores Institucionales */
:root {
  --color-primary: #4C0000;
  --color-secondary: #8A0000;
  --color-danger: #F44336;
  --color-accent: #FF8F00;
}

/* Contenedor principal con estilo de Tarjeta Formal */
.login-container {
  max-width: 400px;
  margin: 100px auto;
  padding: 30px; 
  border: none; 
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2); 
  text-align: center;
  background-color: #FFFFFF; 
}

/* Título */
.login-container h2 {
    color: var(--color-primary, #4C0000); 
    padding-bottom: 10px;
    margin-bottom: 20px;
    border-bottom: 2px solid var(--color-accent, #FF8F00); 
    font-weight: 600;
}

/* Logo */
.upqroo-logo {
    width: 100%; 
    max-width: 250px; 
    height: auto;
    margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px; 
  text-align: left;
}

/* Inputs mejorados */
input {
  width: 100%;
  padding: 10px;
  box-sizing: border-box;
  border: 1px solid #ccc;
  border-radius: 6px;
  transition: border-color 0.3s;
}

input:focus {
    border-color: var(--color-primary, #4C0000);
    outline: none;
    box-shadow: 0 0 0 0.25rem rgba(76, 0, 0, 0.25); 
}

/* Botón de Inicio de Sesión */
.btn-login-custom {
  width: 100%;
  padding: 12px 15px;
  background-color: var(--color-primary, #4C0000); 
  color: white;
  border: 1px solid var(--color-primary, #4C0000);
  border-radius: 6px;
  cursor: pointer;
  font-weight: 700;
  transition: background-color 0.3s, border-color 0.3s;
  letter-spacing: 0.5px;
  margin-top: 10px;
}

.btn-login-custom:hover {
  background-color: var(--color-secondary, #8A0000); 
  border-color: var(--color-secondary, #8A0000);
}

/* Mensaje de Error */
.error-message {
  color: var(--color-danger, #F44336); 
  margin-top: 15px;
  font-weight: 500;
}

/* ... Tus estilos anteriores ... */

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  width: 90%;
  max-width: 450px;
  text-align: center;
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
}

.badge-role {
  background: #f8d7da;
  color: #721c24;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: bold;
}

.warning-text {
  color: #666;
  font-size: 0.9rem;
  margin-top: 15px;
}

.btn-close-modal {
  background-color: #007bff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  margin-top: 20px;
}

.btn-close-modal:hover {
  background-color: #0056b3;
}
</style>