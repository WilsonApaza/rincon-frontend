import { api } from '../../config/Api.config.js';

export const VentasService = {

    async listar() {
        const r = await api.get('/ventas');
        return r.data;
    },

    async crear(clienteId, cart) {
        const r = await api.post('/ventas', {
            clienteId,
            cart
        });

        return r.data;
    }
};