
import React, { useState, useEffect } from 'react';

import {
    CCard,
    CCardBody,
    CFormCheck,
    CAlert,
    CSpinner
} from '@coreui/react';

import { useAuth } from '../../context/Auth.context.jsx';
import { RolesService } from './Roles.service.js';

const etiquetas = {

    todos: 'Acceso completo',

    dashboard: 'Panel principal',

    'productos:leer': 'Consultar productos',
    'productos:crear': 'Registrar productos',
    'productos:editar': 'Editar productos',
    'productos:imagen': 'Subir fotografías',

    'variantes:leer': 'Consultar variantes',
    'variantes:crear': 'Registrar variantes',
    'variantes:editar': 'Editar variantes',

    'inventario:leer': 'Consultar inventario',

    clientes: 'Gestionar clientes',
    ventas: 'Consultar ventas',
    pedidos: 'Gestionar pedidos',
    envios: 'Gestionar envíos',
    notificaciones: 'Consultar notificaciones',
    compras: 'Realizar compras',
    'mis-pedidos': 'Consultar pedidos propios',
    perfil: 'Editar perfil propio'
};

export default function Roles() {

    const { user } = useAuth();

    const admin = user?.rol === 'admin';

    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {

        if (!admin) {
            setLoading(false);
            return;
        }

        let activo = true;

        RolesService.listar()

            .then(datos => {
                if (activo) setRoles(datos);
            })

            .catch(e => {
                if (activo) {
                    const mensaje = e.response?.data?.message;

                    setError(
                        Array.isArray(mensaje)
                            ? mensaje.join('. ')
                            : mensaje || e.message
                    );
                }
            })

            .finally(() => {
                if (activo) setLoading(false);
            });

        return () => {
            activo = false;
        };

    }, [admin]);

    if (!admin) {

        return (
            <CAlert color="danger">
                No tienes permisos para consultar roles.
            </CAlert>
        );
    }

    return (

        <>

            <h1>Roles y permisos</h1>

            <CAlert color="info">
                Los permisos se encuentran definidos en NestJS.
                Esta pantalla permite consultar su configuración.
            </CAlert>

            {error && (

                <CAlert color="danger">
                    {error}
                </CAlert>

            )}

            {loading ? (

                <div className="text-center py-4">

                    <CSpinner color="primary"/>

                    <p>Cargando roles…</p>

                </div>

            ) : (

                roles.map(rol => (

                    <CCard
                        className="mb-3"
                        key={rol.id}
                    >

                        <CCardBody>

                            <h3>{rol.nombre}</h3>

                            <div className="role-grid">

                                {rol.permisos.map(permiso => (

                                    <CFormCheck
                                        key={permiso}
                                        label={
                                            etiquetas[permiso]
                                            || permiso
                                        }
                                        checked={true}
                                        disabled
                                    />

                                ))}

                            </div>

                        </CCardBody>

                    </CCard>

                ))

            )}

        </>

    );
}
