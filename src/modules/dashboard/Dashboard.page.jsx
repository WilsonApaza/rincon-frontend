import React, {
    useState, useEffect, useCallback
} from 'react';

import {
    CCard, CCardBody, CRow, CCol,
    CButton, CAlert, CSpinner
} from '@coreui/react';

import {
    ResponsiveContainer, BarChart, Bar,
    XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

import { DashboardService } from './Dashboard.service.js';
import { CatalogoService } from '../tienda/Catalogo.service.js';

import { money } from '../../shared/utils/Formato.js';
import { colors } from '../../config/Colores.config.js';
import { system } from '../../config/Sistema.config.js';

function fechaBolivia(fecha) {

    const partes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/La_Paz',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(fecha);

    const obtener = tipo =>
        partes.find(p => p.type === tipo)?.value;

    return `${obtener('year')}-${obtener('month')}-${obtener('day')}`;
}

export default function Dashboard() {

    const [datos, setDatos] = useState(null);
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);

    const [loading, L] = useState(true);
    const [error, E] = useState('');

    const cargar = useCallback(async () => {

        L(true);
        E('');

        try {

            const [d, p, c] = await Promise.all([
                DashboardService.obtener(),
                CatalogoService.listar(),
                CatalogoService.categorias()
            ]);

            setDatos(d);
            setProductos(p);
            setCategorias(c);

        } catch (e) {

            E(e.response?.data?.message || e.message);

        } finally {

            L(false);
        }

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

    // Stock por categoría

    const chart = categorias.map(c => ({

        nombre: c.nombre,

        stock: productos
            .filter(p => p.categoriaId === c.id)
            .flatMap(p => p.variantes || [])
            .filter(v => v.activo)
            .reduce((s, v) => s + v.stock, 0)
    }));

    // Ventas de los últimos siete días

    const sales = Array.from({ length: 7 }, (_, i) => {

        const day = new Date(
            Date.now() - (6 - i) * 86400000
        );

        const fecha = fechaBolivia(day);

        const registro = datos?.serie?.find(
            x => x.fecha === fecha
        );

        return {

            dia: day.toLocaleDateString('es-BO', {
                weekday: 'short',
                timeZone: 'America/La_Paz'
            }),

            total: registro?.total || 0
        };
    });

    return (
        <>
            <div className="page-heading">

                <h1>Dashboard</h1>

                <CButton
                    color="secondary"
                    disabled={loading}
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

                    <CRow className="g-3">

                        <CCol lg={6}>

                            <CCard>
                                <CCardBody>

                                    <h3>Ventas últimos 7 días</h3>

                                    <ResponsiveContainer
                                        width="100%"
                                        height={260}
                                    >

                                        <BarChart data={sales}>

                                            <CartesianGrid
                                                stroke={colors.border}
                                                strokeDasharray="3 3"
                                            />

                                            <XAxis dataKey="dia"/>

                                            <YAxis/>

                                            <Tooltip
                                                formatter={v => money(v)}
                                            />

                                            <Bar
                                                dataKey="total"
                                                name="Ventas"
                                                fill={colors.primary}
                                                radius={[6, 6, 0, 0]}
                                            />

                                        </BarChart>

                                    </ResponsiveContainer>

                                </CCardBody>
                            </CCard>

                        </CCol>

                        <CCol lg={6}>

                            <CCard>
                                <CCardBody>

                                    <h3>Stock por categoría</h3>

                                    <ResponsiveContainer
                                        width="100%"
                                        height={260}
                                    >

                                        <BarChart
                                            data={chart}
                                            layout="vertical"
                                            margin={{ left: 12 }}
                                        >

                                            <XAxis type="number"/>

                                            <YAxis
                                                type="category"
                                                dataKey="nombre"
                                                width={95}
                                                tick={{ fontSize: 10 }}
                                            />

                                            <Tooltip/>

                                            <Bar
                                                dataKey="stock"
                                                name="Existencias"
                                                fill={colors.secondary}
                                                radius={[0, 6, 6, 0]}
                                            />

                                        </BarChart>

                                    </ResponsiveContainer>

                                </CCardBody>
                            </CCard>

                        </CCol>

                    </CRow>
                </>

            )}
        </>
    );
}