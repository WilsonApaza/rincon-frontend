import React, { useState } from 'react';

import {
    CCard, CCardBody, CButton,
    CAlert, CFormInput, CSpinner, CBadge
} from '@coreui/react';

import { useAuth } from '../../context/Auth.context.jsx';
import { PedidosApi } from './PedidosApi.service.js';
import { usePedidos } from './Pedidos.hook.js';
import { money, date } from '../../shared/utils/Formato.js';

const acciones = {
    'Pago confirmado': 'Preparar pedido',
    'Preparando': 'Registrar despacho / listo',
    'Enviado / listo para recoger': 'Marcar entregado'
};

export default function Pedidos({ shippingOnly = false }) {

    const { user } = useAuth();
    const { pedidos, loading, error, cargar } = usePedidos();

    const [message, M] = useState('');
    const [search, S] = useState('');
    const [busy, B] = useState(false);

    const autorizado = ['admin', 'vendedor'].includes(user?.rol);

    const orders = pedidos.filter(o =>

        (!shippingOnly ||
            !['Por verificar', 'Rechazado', 'Cancelado']
                .includes(o.estado)) &&

        `${o.numero} ${o.cliente}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    async function next(o) {

        if (busy || !autorizado) return;

        let tracking = {};

        if (
            o.estado === 'Preparando' &&
            o.delivery.tipo === 'envio'
        ) {

            const empresa = prompt('Transportadora:');
            if (!empresa?.trim()) return;

            const guia = prompt('Número de guía:');
            if (!guia?.trim()) return;

            tracking = {
                empresa: empresa.trim(),
                guia: guia.trim()
            };
        }

        if (!confirm(`¿${acciones[o.estado]}?`)) return;

        B(true);
        M('');

        try {

            await PedidosApi.avanzar(o.id, tracking);
            M('Pedido actualizado correctamente.');
            await cargar();

        } catch (e) {

            M(e.response?.data?.message || e.message);

        } finally {
            B(false);
        }
    }

    if (!autorizado) {
        return <CAlert color="danger">Sin permisos.</CAlert>;
    }

    return (
        <>
            <div className="page-heading">

                <h1>
                    {shippingOnly ? 'Envíos' : 'Pedidos online'}
                </h1>

                <CButton
                    color="secondary"
                    disabled={loading || busy}
                    onClick={cargar}
                >
                    Actualizar
                </CButton>

            </div>

            {message && <CAlert>{message}</CAlert>}

            {error && <CAlert color="danger">{error}</CAlert>}

            <CFormInput
                placeholder="Buscar pedido o cliente"
                className="mb-3"
                value={search}
                onChange={e => S(e.target.value)}
            />

            {loading ? <CSpinner/> : (
                <>
                    {!orders.length && <p>No hay pedidos.</p>}

                    {orders.map(o => (

                        <CCard className="mb-3" key={o.id}>
                            <CCardBody>

                                <div className="page-heading">
                                    <h3>{o.numero}</h3>
                                    <CBadge color="info">
                                        {o.estado}
                                    </CBadge>
                                </div>

                                <p>
                                    {o.cliente} · {date(o.fecha)}
                                    {' · '}{money(o.total)}
                                </p>

                                <p>
                                    Destinatario: {o.delivery.nombre}
                                    {' · '}{o.delivery.telefono}
                                </p>

                                <p>
                                    {o.delivery.tipo === 'retiro'
                                        ? 'Retiro en La Paz'
                                        : `${o.delivery.departamento},
                                           ${o.delivery.municipio} —
                                           ${o.delivery.direccion}`}
                                </p>

                                {o.delivery.observaciones && (
                                    <p>{o.delivery.observaciones}</p>
                                )}

                                {o.lines.map((l, i) => (
                                    <p key={i}>
                                        {l.nombre} · {l.talla}
                                        {' · '}{l.color} × {l.quantity}
                                    </p>
                                ))}

                                {o.tracking && (
                                    <p>
                                        Guía: {o.tracking.guia}
                                        {' · '}{o.tracking.empresa}
                                    </p>
                                )}

                                {acciones[o.estado] && (

                                    <CButton
                                        color="primary"
                                        disabled={busy || loading}
                                        onClick={() => next(o)}
                                    >
                                        {acciones[o.estado]}
                                    </CButton>

                                )}

                            </CCardBody>
                        </CCard>

                    ))}
                </>
            )}
        </>
    );
}