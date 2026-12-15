import { api } from '../../config/Api.config.js';

export const DashboardService = {

    async obtener() {
        const r = await api.get('/dashboard');
        return r.data;
    }
};