import React, { createContext, useContext, useEffect, useState } from 'react';
import { SESSION_KEY } from '../config/Api.config.js';
import { profileApi, logoutApi } from '../modules/auth/AuthApi.service.js';
import { permissions, sellerPermissions } from '../config/Permisos.config.js';

const Context = createContext(null);
const roles = {
    admin: { id: 'admin', nombre: 'Administrador', permisos: permissions },
    vendedor: { id: 'vendedor', nombre: 'Vendedor', permisos: sellerPermissions },
    cliente: { id: 'cliente', nombre: 'Cliente', permisos: [] }
};
function readSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); }
    catch { return null; }
}
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        let active = true;
        const session = readSession();
        if (!session?.accessToken) { setLoading(false); return; }
        profileApi().then(profile => {
            if (active) setUser({ ...session.usuario, ...profile });
        }).catch(() => {
            if (active) { sessionStorage.removeItem(SESSION_KEY); setUser(null); }
        }).finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);
    function enter(session) {
        if (!session?.accessToken || !session?.usuario || !roles[session.usuario.rol]) throw Error('Respuesta de autenticación inválida.');
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        setUser(session.usuario);
    }

function actualizarUsuario(perfil) {

    const session = readSession();

    if (!session?.accessToken) return;

    const usuarioActualizado = {
        ...session.usuario,
        ...perfil
    };

    sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
            ...session,
            usuario: usuarioActualizado
        })
    );

    setUser(old => ({
        ...old,
        ...perfil
    }));
}

    async function exit() {
        try { await logoutApi(); }
        catch { window.alert('No se pudo confirmar la revocación en el servidor. Se cerrará la sesión de este navegador.'); }
        finally { sessionStorage.removeItem(SESSION_KEY); sessionStorage.removeItem('rincon-session'); setUser(null); }
    }
    const role = roles[user?.rol];
    if (loading) return <div className="p-4">Verificando sesión…</div>;
    return (
    <Context.Provider value={{
        user,
        role,
        enter,
        exit,
        actualizarUsuario,
        can: key => role?.permisos.includes(key) || false
    }}>
        {children}
    </Context.Provider>
);
}
export const useAuth = () => useContext(Context);
