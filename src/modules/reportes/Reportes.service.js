import { api } from '../../config/Api.config.js';

export const ReportesService = {

    async descargar(tipo, desde = '', hasta = '') {

        const r = await api.get(
            `/reportes/${tipo}`,
            {
                responseType: 'blob',
                params: {
                    desde: desde || undefined,
                    hasta: hasta || undefined
                }
            }
        );

        const url = URL.createObjectURL(r.data);
        const enlace = document.createElement('a');

        enlace.href = url;
        enlace.download = `rincon-${tipo}.pdf`;

        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
    }
};