
import { api } from '../../config/Api.config.js';

function prepararDatos(datos) {

    return {
        nombre: datos.nombre,
        telefono: datos.telefono || null,
        correo: datos.correo || null
    };
}

export const ClientesService = {

    async listar() {
        const r = await api.get('/clientes');
        return r.data;
    },

    async gestion() {
        const r = await api.get('/clientes/gestion');
        return r.data;
    },

    async crear(datos) {
        const r = await api.post(
            '/clientes',
            prepararDatos(datos)
        );
        return r.data;
    },

    async editar(id, datos) {
        const r = await api.put(
            `/clientes/${id}`,
            prepararDatos(datos)
        );
        return r.data;
    },

    async desactivar(id) {
        const r = await api.delete(`/clientes/${id}`);
        return r.data;
    },

    async restaurar(id) {
        const r = await api.patch(
            `/clientes/${id}/restaurar`
        );
        return r.data;
    }
};
