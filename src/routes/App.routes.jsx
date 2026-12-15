import React, { lazy, Suspense } from 'react';

import {
    Routes,
    Route,
    Navigate,
    Link
} from 'react-router-dom';

// Layouts y protección de rutas

import TiendaLayout from '../layouts/Tienda.layout.jsx';
import PanelLayout from '../layouts/Panel.layout.jsx';
import Protected from './RutaProtegida.jsx';

// Tienda pública

const Inicio = lazy(() => import('../modules/tienda/Inicio.page.jsx'));
const Catalogo = lazy(() => import('../modules/tienda/Catalogo.page.jsx'));
const DetalleProducto = lazy(() => import('../modules/tienda/DetalleProducto.page.jsx'));
const Nosotros = lazy(() => import('../modules/tienda/Nosotros.page.jsx'));
const Contacto = lazy(() => import('../modules/tienda/Contacto.page.jsx'));
const Carrito = lazy(() => import('../modules/carrito/Carrito.page.jsx'));

// Autenticación

const Login = lazy(() => import('../modules/auth/Login.page.jsx'));
const Registro = lazy(() => import('../modules/auth/Registro.page.jsx'));
const Recuperacion = lazy(() => import('../modules/auth/Recuperacion.page.jsx'));

// Compras y cuenta del cliente

const FinalizarCompra = lazy(() => import('../modules/compras/FinalizarCompra.page.jsx'));
const Confirmacion = lazy(() => import('../modules/compras/Confirmacion.page.jsx'));
const Perfil = lazy(() => import('../modules/cuenta/Perfil.page.jsx'));
const MisPedidos = lazy(() => import('../modules/cuenta/MisPedidos.page.jsx'));

// Panel general

const Dashboard = lazy(() => import('../modules/dashboard/Dashboard.page.jsx'));
const Notificaciones = lazy(() => import('../modules/notificaciones/Notificaciones.page.jsx'));

// Catálogo administrativo

const Productos = lazy(() => import('../modules/productos/Productos.page.jsx'));
const Categorias = lazy(() => import('../modules/categorias/Categorias.page.jsx'));
const Marcas = lazy(() => import('../modules/marcas/Marcas.page.jsx'));

// Almacén

const Inventario = lazy(() => import('../modules/inventario/Inventario.page.jsx'));
const Movimientos = lazy(() => import('../modules/inventario/Movimientos.page.jsx'));
const Proveedores = lazy(() => import('../modules/proveedores/Proveedores.page.jsx'));

// Gestión comercial

const Clientes = lazy(() => import('../modules/clientes/Clientes.page.jsx'));
const Ventas = lazy(() => import('../modules/ventas/Ventas.page.jsx'));
const Pedidos = lazy(() => import('../modules/pedidos/Pedidos.page.jsx'));
const Pagos = lazy(() => import('../modules/pagos/Pagos.page.jsx'));
const Envios = lazy(() => import('../modules/envios/Envios.page.jsx'));

// Administración

const Usuarios = lazy(() => import('../modules/usuarios/Usuarios.page.jsx'));
const Roles = lazy(() => import('../modules/roles/Roles.page.jsx'));
const Reportes = lazy(() => import('../modules/reportes/Reportes.page.jsx'));
const Logs = lazy(() => import('../modules/logs/Logs.page.jsx'));
const Configuracion = lazy(() => import('../modules/configuracion/Configuracion.page.jsx'));

// Indicador de carga

function CargandoPagina() {

    return (
        <div className="text-center p-5">

            <div
                className="spinner-border text-primary"
                role="status"
                aria-label="Cargando página"
            />

            <p className="mt-3">
                Cargando página...
            </p>

        </div>
    );
}

// Rutas de la aplicación

export default function AppRoutes() {

    return (

        <Suspense fallback={<CargandoPagina />}>

            <Routes>

                {/* TIENDA PÚBLICA */}

                <Route element={<TiendaLayout />}>

                    <Route
                        index
                        element={<Inicio />}
                    />

                    <Route
                        path="catalogo"
                        element={<Catalogo />}
                    />

                    <Route
                        path="producto/:id"
                        element={<DetalleProducto />}
                    />

                    <Route
                        path="carrito"
                        element={<Carrito />}
                    />

                    <Route
                        path="nosotros"
                        element={<Nosotros />}
                    />

                    <Route
                        path="contacto"
                        element={<Contacto />}
                    />

                    {/* AUTENTICACIÓN */}

                    <Route
                        path="login"
                        element={<Login />}
                    />

                    <Route
                        path="registro"
                        element={<Registro />}
                    />

                    <Route
                        path="recuperar"
                        element={<Recuperacion />}
                    />

                    <Route
                        path="personal/login"
                        element={<Login personal />}
                    />

                    {/* RUTAS PROTEGIDAS DEL CLIENTE */}

                    <Route element={<Protected />}>

                        <Route
                            path="finalizar-compra"
                            element={<FinalizarCompra />}
                        />

                        <Route
                            path="confirmacion/:id"
                            element={<Confirmacion />}
                        />

                        <Route
                            path="mi-cuenta"
                            element={<Perfil />}
                        />

                        <Route
                            path="mis-pedidos"
                            element={<MisPedidos />}
                        />

                    </Route>

                </Route>

                {/* PANEL ADMINISTRATIVO */}

                <Route element={<Protected personal />}>

                    <Route
                        path="panel"
                        element={<PanelLayout />}
                    >

                        <Route
                            index
                            element={
                                <Navigate
                                    to="dashboard"
                                    replace
                                />
                            }
                        />

                        {/* GENERAL */}

                        <Route
                            path="dashboard"
                            element={
                                <Protected personal permission="dashboard">
                                    <Dashboard />
                                </Protected>
                            }
                        />

                        <Route
                            path="notificaciones"
                            element={
                                <Protected personal permission="notificaciones">
                                    <Notificaciones />
                                </Protected>
                            }
                        />

                        {/* CATÁLOGO */}

                        <Route
                            path="productos"
                            element={
                                <Protected personal permission="productos">
                                    <Productos />
                                </Protected>
                            }
                        />

                        <Route
                            path="categorias"
                            element={
                                <Protected personal permission="categorias">
                                    <Categorias />
                                </Protected>
                            }
                        />

                        <Route
                            path="marcas"
                            element={
                                <Protected personal permission="marcas">
                                    <Marcas />
                                </Protected>
                            }
                        />

                        {/* ALMACÉN */}

                        <Route
                            path="inventario"
                            element={
                                <Protected personal permission="inventario">
                                    <Inventario />
                                </Protected>
                            }
                        />

                        <Route
                            path="movimientos"
                            element={
                                <Protected personal permission="movimientos">
                                    <Movimientos />
                                </Protected>
                            }
                        />

                        <Route
                            path="proveedores"
                            element={
                                <Protected personal permission="proveedores">
                                    <Proveedores />
                                </Protected>
                            }
                        />

                        {/* GESTIÓN COMERCIAL */}

                        <Route
                            path="clientes"
                            element={
                                <Protected personal permission="clientes">
                                    <Clientes />
                                </Protected>
                            }
                        />

                        <Route
                            path="ventas"
                            element={
                                <Protected personal permission="ventas">
                                    <Ventas />
                                </Protected>
                            }
                        />

                        <Route
                            path="pedidos"
                            element={
                                <Protected personal permission="pedidos">
                                    <Pedidos />
                                </Protected>
                            }
                        />

                        <Route
                            path="pagos"
                            element={
                                <Protected personal permission="pagos">
                                    <Pagos />
                                </Protected>
                            }
                        />

                        <Route
                            path="envios"
                            element={
                                <Protected personal permission="envios">
                                    <Envios />
                                </Protected>
                            }
                        />

                        {/* ADMINISTRACIÓN */}

                        <Route
                            path="usuarios"
                            element={
                                <Protected personal permission="usuarios">
                                    <Usuarios />
                                </Protected>
                            }
                        />

                        <Route
                            path="roles"
                            element={
                                <Protected personal permission="roles">
                                    <Roles />
                                </Protected>
                            }
                        />

                        <Route
                            path="reportes"
                            element={
                                <Protected personal permission="reportes">
                                    <Reportes />
                                </Protected>
                            }
                        />

                        <Route
                            path="logs"
                            element={
                                <Protected personal permission="logs">
                                    <Logs />
                                </Protected>
                            }
                        />

                        <Route
                            path="configuracion"
                            element={
                                <Protected personal permission="configuracion">
                                    <Configuracion />
                                </Protected>
                            }
                        />

                    </Route>

                </Route>

                {/* PÁGINA NO ENCONTRADA */}

                <Route
                    path="*"
                    element={
                        <div className="p-4">

                            <h1>Página no encontrada</h1>

                            <Link to="/">
                                Volver a la tienda
                            </Link>

                        </div>
                    }
                />

            </Routes>

        </Suspense>
    );
}