// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// --- IMPORTAR BOOTSTRAP ---
import 'bootstrap/dist/css/bootstrap.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js' 
// -------------------------

// --- IMPORTAR SWEETALERT2 ---
import Swal from 'sweetalert2' // Importa la librería
// ----------------------------

const app = createApp(App)
app.use(router)
app.mount('#app')