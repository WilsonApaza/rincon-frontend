
import { api } from '../../config/Api.config.js';

export const ProveedoresService = {

    // Listar proveedores
    async listar() {
        const respuesta = await api.get('/proveedores');
        return respuesta.data;
    },

    // Listado administrativo
    async gestion() {
        const respuesta = await api.get('/proveedores/gestion');
        return respuesta.data;
    },

    // Registrar proveedor
    async crear(datos) {

        const respuesta = await api.post('/proveedores', {
            nombre: datos.nombre,
            telefono: datos.telefono || null,
            correo: datos.correo || null
        });

        return respuesta.data;
    },

    // Editar proveedor
    async editar(id, datos) {

        const respuesta = await api.put(`/proveedores/${id}`, {
            nombre: datos.nombre,
            telefono: datos.telefono || null,
            correo: datos.correo || null
        });

        return respuesta.data;
    },

    // Desactivación lógica
    async desactivar(id) {

        const respuesta = await api.delete(
            `/proveedores/${id}`
        );

        return respuesta.data;
    },

    // Restaurar proveedor
    async restaurar(id) {

        const respuesta = await api.patch(
            `/proveedores/${id}/restaurar`
        );

        return respuesta.data;
    }
};
