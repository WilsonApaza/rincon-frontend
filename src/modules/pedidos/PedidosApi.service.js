import { api } from '../../config/Api.config.js';

export const PedidosApi = {

    async listar() {
        const r = await api.get('/pedidos');
        return r.data;
    },

    async crear(cart, delivery, reference, archivo) {
        const form = new FormData();

        form.append('datos', JSON.stringify({
            cart,
            delivery,
            reference
        }));

        form.append('archivo', archivo);

        const r = await api.post('/pedidos', form);
        return r.data;
    },

    async avanzar(id, tracking = {}) {
        const r = await api.patch(
            `/pedidos/${id}/avanzar`,
            tracking
        );

        return r.data;
    }
};