import { api } from '../../config/Api.config.js';

export const LogsService = {

    async listar(evento = '') {

        const r = await api.get('/logs', {
            params: {
                evento: evento || undefined
            }
        });

        return r.data;
    }
};