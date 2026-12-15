
import { api } from '../../config/Api.config.js';

export const VariantesService = {

    async listar() {
        const r = await api.get('/variantes');
        return r.data;
    },

    async crear(datos) {
        const r = await api.post('/variantes', datos);
        return r.data;
    },

    async editar(id, datos) {
        const r = await api.put(`/variantes/${id}`, datos);
        return r.data;
    },

    async desactivar(id) {
        const r = await api.delete(`/variantes/${id}`);
        return r.data;
    },

    async restaurar(id) {
        const r = await api.patch(
            `/variantes/${id}/restaurar`
        );
        return r.data;
    }
};
