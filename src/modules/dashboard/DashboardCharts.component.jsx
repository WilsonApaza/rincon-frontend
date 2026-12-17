import React from 'react';
import {
    CCard, CCardBody, CRow, CCol
} from '@coreui/react';
import {
    ResponsiveContainer, BarChart, Bar,
    XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { money } from '../../shared/utils/Formato.js';
import { colors } from '../../config/Colores.config.js';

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

export default function DashboardCharts({ datos, productos, categorias }) {
    const chart = categorias.map(c => ({
        nombre: c.nombre,
        stock: productos
            .filter(p => p.categoriaId === c.id)
            .flatMap(p => p.variantes || [])
            .filter(v => v.activo)
            .reduce((s, v) => s + v.stock, 0)
    }));

    const sales = Array.from({ length: 7 }, (_, i) => {
        const day = new Date(Date.now() - (6 - i) * 86400000);
        const fecha = fechaBolivia(day);
        const registro = datos?.serie?.find(x => x.fecha === fecha);

        return {
            dia: day.toLocaleDateString('es-BO', {
                weekday: 'short',
                timeZone: 'America/La_Paz'
            }),
            total: registro?.total || 0
        };
    });

    return (
        <CRow className="g-3">
            <CCol lg={6}>
                <CCard>
                    <CCardBody>
                        <h3>Ventas últimos 7 días</h3>
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={sales}>
                                <CartesianGrid
                                    stroke={colors.border}
                                    strokeDasharray="3 3"
                                />
                                <XAxis dataKey="dia"/>
                                <YAxis/>
                                <Tooltip formatter={v => money(v)}/>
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
                        <ResponsiveContainer width="100%" height={260}>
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
    );
}
