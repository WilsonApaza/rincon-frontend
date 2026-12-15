
import { api } from '../../config/Api.config.js';

export const InventarioService = {

    // Consultar existencias
    async listar() {
        const respuesta = await api.get('/inventario');
        return respuesta.data;
    },

    // Consultar historial de movimientos
    async movimientos() {
        const respuesta = await api.get(
            '/inventario/movimientos'
        );

        return respuesta.data;
    },

    // Registrar entrada o salida de stock
    async ajustar(varianteId, cantidad, motivo) {

        const respuesta = await api.post(
            '/inventario/ajuste',
            {
                varianteId,
                cantidad,
                motivo
            }
        );

        return respuesta.data;
    }
};
