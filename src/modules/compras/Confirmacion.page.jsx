import React from 'react';
import { Alert, Button, Spinner } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';

import { useAuth } from '../../context/Auth.context.jsx';
import { usePedidos } from '../pedidos/Pedidos.hook.js';
import { money } from '../../shared/utils/Formato.js';

export default function Confirmacion() {

    const { id } = useParams();
    const { user } = useAuth();
    const { pedidos, loading, error } = usePedidos();

    if (loading)
        return <Spinner animation="border"/>;

    if (error)
        return <Alert variant="danger">{error}</Alert>;

    const pedido = pedidos.find(
        o => o.id === id && o.userId === user?.id
    );

    if (!pedido)
        return <Alert>Pedido no encontrado.</Alert>;

    return (
        <Alert variant="success">

            <h1>Pedido registrado</h1>

            <p>{pedido.numero}</p>
            <p>Total: {money(pedido.total)}</p>
            <p>Estado: {pedido.estado}</p>

            <Button as={Link} to="/mis-pedidos">
                Mis pedidos
            </Button>

        </Alert>
    );
}