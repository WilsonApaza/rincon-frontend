import React, {
    lazy, Suspense, useState, useEffect, useCallback
} from 'react';

import {
    CCard, CCardBody, CRow, CCol,
    CButton, CAlert, CSpinner
} from '@coreui/react';

import { DashboardService } from './Dashboard.service.js';
import { CatalogoService } from '../tienda/Catalogo.service.js';

import { money } from '../../shared/utils/Formato.js';
import { system } from '../../config/Sistema.config.js';

const DashboardCharts = lazy(
    () => import('./DashboardCharts.component.jsx')
);

export default function Dashboard() {

    const [datos, setDatos] = useState(null);
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);

    const [loading, L] = useState(true);
    const [chartsLoading, setChartsLoading] = useState(true);
    const [error, E] = useState('');
    const [chartsError, setChartsError] = useState('');

    const cargar = useCallback(async () => {

        L(true);
        E('');
        setChartsLoading(true);
        setChartsError('');

        const dashboardRequest = DashboardService.obtener()
            .then(setDatos)
            .catch(e => {
                E(e.response?.data?.message || e.message);
            })
            .finally(() => L(false));

        const chartsRequest = Promise.all([
            CatalogoService.listar(),
            CatalogoService.categorias()
        ])
            .then(([p, c]) => {
                setProductos(p);
                setCategorias(c);
            })
            .catch(e => {
                setChartsError(e.response?.data?.message || e.message);
            })
            .finally(() => setChartsLoading(false));

        await Promise.all([dashboardRequest, chartsRequest]);

    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const stats = datos ? [

        ['Ingresos', money(datos.total)],
        ['Ventas', datos.ventas],
        ['Productos', datos.productos],
        ['Clientes', datos.clientes],
        ['Stock bajo', datos.stockBajo],
        ['Pedidos por verificar', datos.pendientes]

    ] : [];

    return (
        <>
            <div className="page-heading">

                <h1>Dashboard</h1>

                <CButton
                    color="secondary"
                    disabled={loading || chartsLoading}
                    onClick={cargar}
                >
                    Actualizar
                </CButton>

            </div>

            <section className="panel-welcome">

                <small>GESTIÓN COMERCIAL</small>

                <h2>Bienvenido a {system.name}</h2>

                <p>
                    Controla tus ventas, existencias
                    y pedidos en un solo lugar.
                </p>

            </section>

            {error && (
                <CAlert color="danger" className="mt-3">
                    {error}
                </CAlert>
            )}

            {loading ? (

                <div className="text-center py-5">
                    <CSpinner color="primary"/>
                </div>

            ) : datos && !error && (

                <>
                    <CRow className="g-3 my-2">

                        {stats.map(([label, value], index) => (

                            <CCol xs={6} lg={4} key={label}>

                                <CCard className="stat-card">
                                    <CCardBody>

                                        <span
                                            className="stat-icon"
                                            aria-hidden="true"
                                        >
                                            {[
                                                'Bs', '↗', '▦',
                                                '◎', '!', '◷'
                                            ][index]}
                                        </span>

                                        <small>{label}</small>

                                        <h3>{value}</h3>

                                    </CCardBody>
                                </CCard>

                            </CCol>

                        ))}

                    </CRow>

                    {chartsError && (
                        <CAlert color="warning" className="mt-3">
                            No se pudieron cargar los gráficos: {chartsError}
                        </CAlert>
                    )}

                    {chartsLoading ? (
                        <div className="text-center py-4" role="status">
                            <CSpinner color="primary"/>
                            <span className="visually-hidden">
                                Cargando gráficos...
                            </span>
                        </div>
                    ) : !chartsError && (
                        <Suspense fallback={
                            <div className="text-center py-4" role="status">
                                <CSpinner color="primary"/>
                                <span className="visually-hidden">
                                    Cargando gráficos...
                                </span>
                            </div>
                        }>
                            <DashboardCharts
                                datos={datos}
                                productos={productos}
                                categorias={categorias}
                            />
                        </Suspense>
                    )}
                </>

            )}
        </>
    );
}