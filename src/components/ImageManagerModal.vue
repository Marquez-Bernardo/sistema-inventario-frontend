<template>
    <div class="modal fade" id="imageManagerModal" tabindex="-1" aria-labelledby="imageManagerModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header" :style="{ backgroundColor: rojoInstitucional, color: '#FFFFFF' }">
                    <h5 class="modal-title" id="imageManagerModalLabel">
                        Administración de Imágenes del Activo: {{ activoTag }}
                    </h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <div v-if="loading" class="alert alert-info">Cargando imágenes...</div>
                    
                    <div v-if="error" class="alert p-2"
                        :style="{ backgroundColor: colorError, color: '#FFFFFF', fontWeight: 'bold' }">
                        {{ error }}
                    </div>
                    <div v-if="success" class="alert p-2"
                        :style="{ backgroundColor: colorExito, color: '#FFFFFF', fontWeight: 'bold' }">
                        {{ success }}
                    </div>

                    <h6 :style="{ color: rojoInstitucional }" class="mb-3">Imágenes Existentes ({{ imageUrls.length }})</h6>
                    <div v-if="imageUrls.length > 0" class="row mb-4">
                        <div v-for="url in imageUrls" :key="url" class="col-md-4 mb-3 position-relative">
                            <img :src="url" class="img-fluid rounded" :alt="`Imagen ${activoTag}`" style="height: 150px; object-fit: cover; width: 100%;">
                            <button @click="deleteImage(url)" class="btn btn-sm position-absolute top-0 end-0 m-2" 
                                title="Eliminar Imagen" :style="{ backgroundColor: colorError, color: '#FFFFFF' }">
                                &times;
                            </button>
                        </div>
                    </div>
                    <div v-else class="alert alert-warning">No hay imágenes subidas para este activo.</div>

                    <h6 :style="{ color: rojoInstitucional }" class="mb-3 mt-4">Carga de Nueva Imagen</h6>
                    <form @submit.prevent="uploadImage">
                        <div class="mb-3">
                            <label for="fileInput" class="form-label">Seleccionar Archivo (JPG, PNG)</label>
                            <input class="form-control" type="file" id="fileInput" @change="handleFileUpload" accept="image/jpeg,image/png">
                            <small class="text-muted">Máx. 5MB. Solo se aceptan archivos JPG y PNG.</small>
                        </div>
                        <button type="submit" class="btn" :disabled="!fileToUpload || uploading"
                            :style="{ backgroundColor: colorExito, color: '#FFFFFF' }">
                            <span v-if="uploading" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            {{ uploading ? 'Subiendo...' : 'Confirmar Carga de Imagen' }}
                        </button>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '@/services/api'; // 1. Importamos tu instancia configurada
import { Modal } from 'bootstrap'; 

// Ya no necesitamos la URL base aquí porque está definida en api.js (VITE_API_BASE_URL)
const ENDPOINT_ACTIVOS = '/api/activos'; 

// 🎨 Paleta de Colores Formal
const rojoInstitucional = '#4C0000';
const colorExito = '#4CAF50';
const colorError = '#8A0000';

const activoTag = ref(null);
const imageUrls = ref([]);
const fileToUpload = ref(null);
const loading = ref(false);
const uploading = ref(false);
const error = ref(null);
const success = ref(null);

const openModal = (tag) => {
    activoTag.value = tag;
    error.value = null;
    success.value = null;
    fileToUpload.value = null; 
    
    fetchImages(tag);

    const modalElement = document.getElementById('imageManagerModal');
    const modalInstance = Modal.getInstance(modalElement) || new Modal(modalElement);
    modalInstance.show();
};

const fetchImages = async (tag) => {
    loading.value = true;
    imageUrls.value = [];
    try {
        // 2. Usamos 'api' en lugar de 'axios'
        const response = await api.get(`${ENDPOINT_ACTIVOS}/${tag}/imagenes`);
        
        // Obtenemos la base URL desde la configuración de axios para evitar hardcoding
        const baseUrl = api.defaults.baseURL;
        imageUrls.value = response.data.map(url => `${baseUrl}${url}`);
    } catch (err) {
        error.value = 'Error al cargar las imágenes.';
        console.error(err);
    } finally {
        loading.value = false;
    }
};

const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
        fileToUpload.value = file;
        error.value = null;
    }
};

const uploadImage = async () => {
    if (!fileToUpload.value || uploading.value || !activoTag.value) return;

    uploading.value = true;
    error.value = null;
    success.value = null;

    try {
        const formData = new FormData();
        formData.append('imagen', fileToUpload.value); 

        // 3. 'api' manejará automáticamente los headers CSRF gracias al interceptor de api.js
        await api.post(`${ENDPOINT_ACTIVOS}/${activoTag.value}/upload`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        success.value = 'Imagen subida exitosamente.';
        fileToUpload.value = null; 
        document.getElementById('fileInput').value = null;
        await fetchImages(activoTag.value);
    } catch (err) {
        error.value = err.response?.data?.mensaje || 'Error al subir la imagen.';
        console.error(err);
    } finally {
        uploading.value = false;
    }
};

const deleteImage = async (imageUrl) => {
    if (!confirm('¿Estás seguro de eliminar esta imagen? Esta acción no se puede deshacer.')) return;

    error.value = null;
    success.value = null;
    
    try {
        const urlParts = imageUrl.split('/');
        const filename = urlParts[urlParts.length - 1];
        
        // 4. Usamos 'api' para la eliminación
        await api.delete(`${ENDPOINT_ACTIVOS}/${activoTag.value}/imagenes/${filename}`);
        
        success.value = 'Imagen eliminada exitosamente.';
        await fetchImages(activoTag.value);
    } catch (err) {
        error.value = err.response?.data?.mensaje || 'Error al eliminar la imagen.';
        console.error(err);
    }
};

defineExpose({ openModal });
</script>

<style scoped>
.img-fluid {
    object-fit: cover;
    height: 150px;
    width: 100%;
}
.position-relative {
    position: relative;
}
</style>