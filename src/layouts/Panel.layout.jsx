import React, {
    useState, useEffect, useCallback
} from 'react';

import {
    CSidebar, CSidebarBrand,
    CSidebarNav, CNavItem,
    CHeader, CButton, CContainer, CBadge
} from '@coreui/react';

import {
    NavLink, Link, Outlet,
    useNavigate, useLocation
} from 'react-router-dom';

import { useAuth } from '../context/Auth.context.jsx';

import {
    NotificacionesService
} from '../modules/notificaciones/Notificaciones.service.js';

const groups = [

    ['General', [
        ['dashboard', 'Dashboard'],
        ['notificaciones', 'Notificaciones']
    ]],

    ['Catálogo', [
        ['productos', 'Productos'],
        ['categorias', 'Categorías'],
        ['marcas', 'Marcas']
    ]],

    ['Almacén', [
        ['inventario', 'Inventario'],
        ['movimientos', 'Movimientos'],
        ['proveedores', 'Proveedores']
    ]],

    ['Comercial', [
        ['clientes', 'Clientes'],
        ['ventas', 'Ventas'],
        ['pedidos', 'Pedidos'],
        ['pagos', 'Pagos'],
        ['envios', 'Envíos']
    ]],

    ['Administración', [
        ['usuarios', 'Usuarios'],
        ['roles', 'Roles y permisos'],
        ['reportes', 'Reportes'],
        ['logs', 'Logs'],
        ['configuracion', 'Configuración']
    ]]
];

export default function PanelLayout() {

    const { user, role, can, exit } = useAuth();

    const nav = useNavigate();
    const location = useLocation();

    const [open, O] = useState(false);
    const [count, setCount] = useState(0);

    const puedeNotificaciones = can('notificaciones');

    // Consultar notificaciones reales

    const cargarNotificaciones = useCallback(async () => {

        if (!puedeNotificaciones || !user?.id) {
            setCount(0);
            return;
        }

        try {

            const datos =
                await NotificacionesService.listar();

            setCount(
                datos.filter(n => !n.leido).length
            );

        } catch (e) {

            console.warn(
                'No se pudieron consultar notificaciones.',
                e.message
            );
        }

    }, [puedeNotificaciones, user?.id]);

    // Actualizar al navegar y cada 30 segundos

    useEffect(() => {

        cargarNotificaciones();

        const intervalo = setInterval(
            cargarNotificaciones,
            30000
        );

        return () => clearInterval(intervalo);

    }, [location.pathname, cargarNotificaciones]);

    return (

        <div className="panel-shell">

            <CSidebar className={
                `panel-sidebar ${open ? 'mobile-open' : ''}`
            }>

                <CSidebarBrand className="panel-brand">

                    <Link to="/panel/dashboard">

                        El Rincón <span>de la Ropa</span>

                    </Link>

                </CSidebarBrand>

                <CSidebarNav>

                    {groups.map(([name, items]) =>

                        items.some(([key]) => can(key)) && (

                            <React.Fragment key={name}>

                                <div className="menu-title">
                                    {name}
                                </div>

                                {items
                                    .filter(([key]) => can(key))
                                    .map(([key, label]) => (

                                        <CNavItem key={key}>

                                            <NavLink
                                                className="nav-link"
                                                to={`/panel/${key}`}
                                                onClick={() => O(false)}
                                            >

                                                {label}

                                            </NavLink>

                                        </CNavItem>

                                    ))}

                            </React.Fragment>

                        )
                    )}

                </CSidebarNav>

                <div className="sidebar-user">

                    <strong>{user?.nombre}</strong>

                    <small>{role?.nombre}</small>

                    <CButton
                        type="button"
                        color="secondary"
                        onClick={async () => {

                            await exit();

                            nav('/personal/login');

                        }}
                    >

                        Cerrar sesión

                    </CButton>

                </div>

            </CSidebar>

            {open && (

                <button
                    aria-label="Cerrar menú"
                    className="panel-overlay"
                    onClick={() => O(false)}
                />

            )}

            <div className="panel-content">

                <CHeader className="panel-header">

                    <CButton
                        type="button"
                        className="mobile-menu"
                        color="secondary"
                        onClick={() => O(!open)}
                    >

                        ☰ Menú

                    </CButton>

                    <strong>{role?.nombre}</strong>

                    <div className="header-actions">

                        <Link to="/">

                            Ver tienda

                        </Link>

                        {puedeNotificaciones && (

                            <Link
                                className="btn btn-secondary"
                                to="/panel/notificaciones"
                                aria-label="Notificaciones"
                            >

                                🔔 {' '}

                                <CBadge color="primary">

                                    {count}

                                </CBadge>

                            </Link>

                        )}

                    </div>

                </CHeader>

                <CContainer fluid className="panel-main">

                    <div
                        className="page-enter"
                        key={location.pathname}
                    >

                        <Outlet/>

                    </div>

                </CContainer>

            </div>

        </div>
    );
}