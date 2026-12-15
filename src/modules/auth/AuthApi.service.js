import { api } from '../../config/Api.config.js';

export function errorMessage(error) {
    const message = error.response?.data?.message;
    return Array.isArray(message) ? message.join('. ') : message || error.message || 'Error de conexión';
}
export async function loginApi(correo, clave, personal, token) {
    const { data } = await api.post('/auth/login', {
        correo: correo.trim().toLowerCase(), clave, acceso: personal ? 'personal' : 'cliente'
    }, { headers: { 'cf-turnstile-response': token } });
    return data;
}
export async function registerApi({ nombre, correo, telefono, password }, token) {
    const { data } = await api.post('/auth/registro', {
        nombre: nombre.trim(), correo: correo.trim().toLowerCase(), telefono, clave: password
    }, { headers: { 'cf-turnstile-response': token } });
    return data;
}
export async function profileApi() { return (await api.get('/auth/perfil')).data; }
export async function logoutApi() { return (await api.post('/auth/logout')).data; }
export async function recoverApi(correo) { return (await api.post('/auth/recuperar', { correo })).data; }
export async function resetApi(correo, codigo, clave) { return (await api.post('/auth/restablecer', { correo, codigo, clave })).data; }
