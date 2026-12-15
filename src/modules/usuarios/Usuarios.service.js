
import { api } from '../../config/Api.config.js';

export const UsuariosService = {

    async listar() {
        const r = await api.get('/usuarios');
        return r.data;
    },

    async crear(datos) {
        const r = await api.post('/usuarios', datos);
        return r.data;
    },

    async cambiarEstado(id, activo) {
        const r = await api.patch(
            `/usuarios/${id}/estado`,
            { activo }
        );
        return r.data;
    },

    async actualizarPerfil(datos) {
        const r = await api.patch(
            '/usuarios/mi/perfil',
            datos
        );
        return r.data;
    }
};
