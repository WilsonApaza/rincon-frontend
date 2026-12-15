
import { api } from '../../config/Api.config.js';

export const CategoriasService = {

    // Listar categorías activas
    async listar() {
        const respuesta = await api.get('/categorias');
        return respuesta.data;
    },

    // Listar categorías activas e inactivas
    async gestion() {
        const respuesta = await api.get('/categorias/gestion');
        return respuesta.data;
    },

    // Registrar categoría
    async crear(datos) {
        const respuesta = await api.post('/categorias', {
            nombre: datos.nombre
        });

        return respuesta.data;
    },

    // Editar categoría
    async editar(id, datos) {
        const respuesta = await api.put(`/categorias/${id}`, {
            nombre: datos.nombre
        });

        return respuesta.data;
    },

    // Eliminación lógica
    async desactivar(id) {
        const respuesta = await api.delete(`/categorias/${id}`);
        return respuesta.data;
    },

    // Restaurar categoría
    async restaurar(id) {
        const respuesta = await api.patch(
            `/categorias/${id}/restaurar`
        );

        return respuesta.data;
    }
};
