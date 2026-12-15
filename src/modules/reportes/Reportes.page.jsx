import React, { useState } from 'react';

import {
    CButton, CCard, CCardBody,
    CFormInput, CFormLabel, CAlert,
    CRow, CCol
} from '@coreui/react';

import { useAuth } from '../../context/Auth.context.jsx';
import { ReportesService } from './Reportes.service.js';

export default function Reportes() {

    const { user } = useAuth();

    const [from, F] = useState('');
    const [to, T] = useState('');
    const [busy, B] = useState('');
    const [message, M] = useState('');
    const [color, C] = useState('info');

    async function generate(tipo) {

        if (busy || user?.rol !== 'admin') return;

        if (
            tipo === 'ventas' &&
            from && to && from > to
        ) {

            M('El rango de fechas es inválido.');
            C('danger');

            return;
        }

        B(tipo);
        M('');

        try {

            await ReportesService.descargar(
                tipo,
                tipo === 'ventas' ? from : '',
                tipo === 'ventas' ? to : ''
            );

            M('Reporte generado correctamente.');
            C('success');

        } catch (e) {

            let mensaje = 'No se pudo descargar el reporte.';

            try {

                if (e.response?.data instanceof Blob) {

                    const datos = JSON.parse(
                        await e.response.data.text()
                    );

                    mensaje = datos.message || mensaje;
                }

            } catch {}

            M(mensaje);
            C('danger');

        } finally {

            B('');
        }
    }

    if (user?.rol !== 'admin') {

        return (
            <CAlert color="danger">
                No tienes permisos para generar reportes.
            </CAlert>
        );
    }

    return (
        <>
            <h1>Reportes PDF</h1>

            {message && (
                <CAlert color={color}>
                    {message}
                </CAlert>
            )}

            <CCard className="mb-3">
                <CCardBody>

                    <h3>Reporte de ventas</h3>

                    <p>
                        Consulta ventas web y presenciales
                        por rango de fechas.
                    </p>

                    <CRow className="g-3">

                        <CCol md={6}>

                            <CFormLabel>Desde</CFormLabel>

                            <CFormInput
                                type="date"
                                value={from}
                                max={to || undefined}
                                disabled={!!busy}
                                onChange={e =>
                                    F(e.target.value)
                                }
                            />

                        </CCol>

                        <CCol md={6}>

                            <CFormLabel>Hasta</CFormLabel>

                            <CFormInput
                                type="date"
                                value={to}
                                min={from || undefined}
                                disabled={!!busy}
                                onChange={e =>
                                    T(e.target.value)
                                }
                            />

                        </CCol>

                    </CRow>

                    <CButton
                        color="primary"
                        className="mt-3 me-2"
                        disabled={
                            !!busy ||
                            (!!from && !!to && from > to)
                        }
                        onClick={() => generate('ventas')}
                    >
                        {busy === 'ventas'
                            ? 'Generando...'
                            : 'Descargar PDF de ventas'}
                    </CButton>

                    <CButton
                        color="secondary"
                        className="mt-3"
                        disabled={!!busy}
                        onClick={() => {
                            F('');
                            T('');
                        }}
                    >
                        Limpiar fechas
                    </CButton>

                </CCardBody>
            </CCard>

            <CCard className="mb-3">
                <CCardBody>

                    <h3>Reporte de inventario</h3>

                    <p>
                        Existencias por SKU, talla y color.
                    </p>

                    <CButton
                        color="primary"
                        disabled={!!busy}
                        onClick={() => generate('inventario')}
                    >
                        {busy === 'inventario'
                            ? 'Generando...'
                            : 'Descargar PDF de inventario'}
                    </CButton>

                </CCardBody>
            </CCard>

            <CCard>
                <CCardBody>

                    <h3>Reporte de pedidos</h3>

                    <p>
                        Historial de pedidos y sus estados.
                    </p>

                    <CButton
                        color="primary"
                        disabled={!!busy}
                        onClick={() => generate('pedidos')}
                    >
                        {busy === 'pedidos'
                            ? 'Generando...'
                            : 'Descargar PDF de pedidos'}
                    </CButton>

                </CCardBody>
            </CCard>
        </>
    );
}