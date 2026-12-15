import { api } from '../../config/Api.config.js';

export const PagosService = {

    async listar() {
        const r = await api.get('/pagos');
        return r.data;
    },

    async decidir(id, aprobado, motivo = '') {
        const r = await api.patch(
            `/pagos/${id}/decision`,
            { aprobado, motivo }
        );

        return r.data;
    },

    async descargar(id, numero) {
        const r = await api.get(
            `/pagos/${id}/comprobante`,
            { responseType: 'blob' }
        );

        const tipos = {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/webp': 'webp',
            'application/pdf': 'pdf'
        };

        const extension = tipos[r.data.type] || 'bin';

        const url = URL.createObjectURL(r.data);
        const enlace = document.createElement('a');

        enlace.href = url;
        enlace.download = `${numero}-comprobante.${extension}`;

        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
};