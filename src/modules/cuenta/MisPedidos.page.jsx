import React from 'react';

import {
    Card, Alert, Button, Spinner, Badge
} from 'react-bootstrap';

import { usePedidos } from '../pedidos/Pedidos.hook.js';
import { money, date } from '../../shared/utils/Formato.js';

export default function MisPedidos() {

    const { pedidos, loading, error, cargar } = usePedidos();

    return (
        <>
            <div className="page-heading">

                <h1>Mis pedidos</h1>

                <Button
                    variant="outline-secondary"
                    disabled={loading}
                    onClick={cargar}
                >
                    Actualizar
                </Button>

            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            {loading ? <Spinner animation="border"/> : (
                <>
                    {!pedidos.length && (
                        <Alert>Aún no tienes pedidos.</Alert>
                    )}

                    {pedidos.map(o => (

                        <Card key={o.id} className="mb-3">
                            <Card.Body>

                                <h3>{o.numero}</h3>

                                <Badge bg={
                                    o.estado === 'Rechazado'
                                        ? 'danger'
                                        : o.estado === 'Por verificar'
                                            ? 'warning'
                                            : 'success'
                                }>
                                    {o.estado}
                                </Badge>

                                <p className="mt-2">
                                    {date(o.fecha)} · {money(o.total)}
                                </p>

                                {o.lines.map((l, i) => (
                                    <p key={i}>
                                        {l.nombre} · {l.talla}
                                        {' · '}{l.color} × {l.quantity}
                                    </p>
                                ))}

                                <p>Envío: {money(o.shipping)}</p>

                                {o.estado === 'Por verificar' && (
                                    <Alert variant="info">
                                        Tu comprobante está pendiente
                                        de verificación.
                                    </Alert>
                                )}

                                {o.estado === 'Rechazado' && (
                                    <Alert variant="danger">
                                        El pago fue rechazado.
                                        Contacta con la tienda.
                                    </Alert>
                                )}

                                {o.tracking && (
                                    <>
                                        <p>
                                            Transporte: {o.tracking.empresa}
                                        </p>
                                        <p>Guía: {o.tracking.guia}</p>
                                    </>
                                )}

                            </Card.Body>
                        </Card>

                    ))}
                </>
            )}
        </>
    );
}