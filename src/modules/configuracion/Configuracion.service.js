import { api } from '../../config/Api.config.js';

export const ConfiguracionService = {

    async obtener() {
        const r = await api.get('/configuracion');
        return r.data;
    },

    async guardar(datos) {
        const r = await api.put('/configuracion', datos);
        return r.data;
    }
};