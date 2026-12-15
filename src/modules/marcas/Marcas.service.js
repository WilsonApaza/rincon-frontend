
import { api } from '../../config/Api.config.js';

export const MarcasService = {

    // Listar marcas activas
    async listar() {
        const respuesta = await api.get('/marcas');
        return respuesta.data;
    },

    // Listar todas las marcas
    async gestion() {
        const respuesta = await api.get('/marcas/gestion');
        return respuesta.data;
    },

    // Registrar marca
    async crear(datos) {
        const respuesta = await api.post('/marcas', {
            nombre: datos.nombre
        });

        return respuesta.data;
    },

    // Editar marca
    async editar(id, datos) {
        const respuesta = await api.put(`/marcas/${id}`, {
            nombre: datos.nombre
        });

        return respuesta.data;
    },

    // Desactivar marca
    async desactivar(id) {
        const respuesta = await api.delete(`/marcas/${id}`);
        return respuesta.data;
    },

    // Restaurar marca
    async restaurar(id) {
        const respuesta = await api.patch(
            `/marcas/${id}/restaurar`
        );

        return respuesta.data;
    }
};
