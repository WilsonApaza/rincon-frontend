import { api } from '../../config/Api.config.js';
import { isVisible } from '../../shared/utils/Catalogo.js';

export const CatalogoService = {

    async listar() {
        const r = await api.get('/productos');
        return r.data;
    },

    async buscar(id) {
        const r = await api.get(`/productos/${id}`);
        return r.data;
    },

    async categorias() {
        const r = await api.get('/categorias');
        return r.data;
    },

    async marcas() {
        const r = await api.get('/marcas');
        return r.data;
    }
};

// Compatibilidad temporal con módulos todavía simulados.

export const listPublicProducts = data =>
    data.productos.filter(
        producto => isVisible(data, producto)
    );

export const findPublicProduct = (data, id) =>
    listPublicProducts(data).find(
        producto => producto.id === id
    );