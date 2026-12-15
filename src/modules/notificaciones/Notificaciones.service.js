import { api } from '../../config/Api.config.js';

export const NotificacionesService = {

    async listar() {

        const r = await api.get('/notificaciones');

        return r.data;
    },

    async leer(id) {

        const r = await api.patch(
            `/notificaciones/${id}/leida`
        );

        return r.data;
    },

    async leerTodas(notificaciones) {

        return Promise.allSettled(
            notificaciones
                .filter(n => !n.leido)
                .map(n => this.leer(n.id))
        );
    }
};