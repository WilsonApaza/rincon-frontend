
import { api } from '../../config/Api.config.js';

export const ProductosService = {

    async listar() {
        const r = await api.get('/productos');
        return r.data;
    },

    async gestion() {
        const r = await api.get('/productos/gestion');
        return r.data;
    },

    async crear(datos) {
        const r = await api.post('/productos', datos);
        return r.data;
    },

    async editar(id, datos) {
        const r = await api.put(`/productos/${id}`, datos);
        return r.data;
    },

    async desactivar(id) {
        const r = await api.delete(`/productos/${id}`);
        return r.data;
    },

    async restaurar(id) {
        const r = await api.patch(
            `/productos/${id}/restaurar`
        );
        return r.data;
    },

    async subirImagen(id, archivo) {

        const formData = new FormData();

        formData.append('archivo', archivo);

        const r = await api.post(
            `/productos/${id}/imagen`,
            formData
        );

        return r.data;
    }
};
