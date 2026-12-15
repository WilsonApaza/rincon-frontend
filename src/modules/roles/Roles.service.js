
import { api } from '../../config/Api.config.js';

export const RolesService = {

    async listar() {
        const respuesta = await api.get('/roles');
        return respuesta.data;
    }
};
