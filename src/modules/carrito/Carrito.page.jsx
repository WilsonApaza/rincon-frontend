import React, { useState } from 'react';

import {
    Button,
    Table,
    Form,
    Alert,
    Card,
    Spinner
} from 'react-bootstrap';

import { Link } from 'react-router-dom';

import { useCart } from './Carrito.context.jsx';
import { useCarrito } from './Carrito.hook.js';

import { money } from '../../shared/utils/Formato.js';

export default function Carrito() {

    const {
        change,
        remove,
        clear
    } = useCart();

    const {
        lines,
        subtotal,
        valid,
        loading,
        error,
        cargar
    } = useCarrito();

    const [message, setMessage] = useState('');

    const imagenDefault =
        '/imagenes/prendas/polera.svg';

    function cambiarCantidad(linea, cantidad) {

        setMessage('');

        try {

            if (!linea.v) {
                throw Error('Variante no disponible.');
            }

            change(
                linea.variantId,
                cantidad,
                linea.v.stock
            );

        } catch (e) {

            setMessage(e.message);

        }
    }

    function vaciarCarrito() {

        if (window.confirm('¿Vaciar todo el carrito?')) {

            clear();
            setMessage('');

        }
    }

    return (

        <>

            <div className="page-heading">

                <h1>Mi carrito</h1>

                <Button
                    variant="outline-secondary"
                    disabled={loading}
                    onClick={cargar}
                >
                    Actualizar
                </Button>

            </div>

            {message && (

                <Alert
                    variant="warning"
                    dismissible
                    onClose={() => setMessage('')}
                >
                    {message}
                </Alert>

            )}

            {loading ? (

                <div className="text-center py-5">

                    <Spinner animation="border"/>

                    <p>Consultando existencias…</p>

                </div>

            ) : error ? (

                <Alert variant="danger">

                    {error}

                    <Button
                        size="sm"
                        className="ms-2"
                        onClick={cargar}
                    >
                        Reintentar
                    </Button>

                </Alert>

            ) : !lines.length ? (

                <Alert variant="info">

                    Tu carrito está vacío.

                    {' '}

                    <Link to="/catalogo">

                        Ver prendas

                    </Link>

                </Alert>

            ) : (

                <>

                    <Table responsive align="middle">

                        <thead>

                            <tr>
                                <th>Prenda</th>
                                <th>Talla / color</th>
                                <th>Precio</th>
                                <th>Cantidad</th>
                                <th>Subtotal</th>
                                <th>Acciones</th>
                            </tr>

                        </thead>

                        <tbody>

                            {lines.map(l => (

                                <tr key={l.variantId}>

                                    <td>

                                        <div className="d-flex gap-2 align-items-center">

                                            <img
                                                src={
                                                    l.p?.imagen ||
                                                    imagenDefault
                                                }
                                                alt={
                                                    l.p?.nombre ||
                                                    'Prenda'
                                                }
                                                style={{
                                                    width: '65px',
                                                    height: '65px',
                                                    objectFit: 'contain'
                                                }}
                                                className="rounded border"
                                                onError={e => {

                                                    if (
                                                        e.currentTarget
                                                            .getAttribute('src')
                                                        !== imagenDefault
                                                    ) {

                                                        e.currentTarget.src =
                                                            imagenDefault;

                                                    }
                                                }}
                                            />

                                            <div>

                                                {l.p ? (

                                                    <Link
                                                        to={`/producto/${l.p.id}`}
                                                    >
                                                        {l.p.nombre}
                                                    </Link>

                                                ) : (

                                                    <span>
                                                        Producto no disponible
                                                    </span>

                                                )}

                                                <div className="text-muted small">
                                                    {l.p?.marca}
                                                </div>

                                                {!l.disponible && (

                                                    <small className="text-danger">
                                                        Revisa disponibilidad
                                                    </small>

                                                )}

                                            </div>

                                        </div>

                                    </td>

                                    <td>

                                        {l.v
                                            ? `${l.v.talla} / ${l.v.color}`
                                            : 'No disponible'}

                                    </td>

                                    <td>

                                        {l.v
                                            ? money(l.precio)
                                            : '—'}

                                    </td>

                                    <td>

                                        <Form.Control
                                            className="quantity"
                                            aria-label="Cantidad"
                                            type="number"
                                            min="1"
                                            max={l.v?.stock || 1}
                                            step="1"
                                            disabled={
                                                !l.v ||
                                                l.v.stock === 0
                                            }
                                            value={l.quantity}
                                            onChange={e => {

                                                const q =
                                                    Number(e.target.value);

                                                if (
                                                    Number.isInteger(q) &&
                                                    q > 0
                                                ) {

                                                    cambiarCantidad(l, q);

                                                }
                                            }}
                                        />

                                        {l.v && (

                                            <small className="text-muted">

                                                Stock: {l.v.stock}

                                            </small>

                                        )}

                                    </td>

                                    <td>

                                        {l.v
                                            ? money(l.total)
                                            : '—'}

                                    </td>

                                    <td>

                                        <Button
                                            size="sm"
                                            variant="outline-danger"
                                            onClick={() =>
                                                remove(l.variantId)
                                            }
                                        >

                                            Quitar

                                        </Button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </Table>

                    {!valid && (

                        <Alert variant="warning">

                            Revisa las cantidades o elimina
                            las prendas no disponibles.

                        </Alert>

                    )}

                    <Card>

                        <Card.Body>

                            <h3>

                                Subtotal: {money(subtotal)}

                            </h3>

                            <p>

                                El costo del envío se calculará
                                al finalizar la compra.

                            </p>

                            <div className="d-flex flex-wrap gap-2">

                                <Button
                                    as={valid ? Link : 'button'}
                                    to={
                                        valid
                                            ? '/finalizar-compra'
                                            : undefined
                                    }
                                    disabled={!valid}
                                >

                                    Finalizar compra

                                </Button>

                                <Button
                                    as={Link}
                                    to="/catalogo"
                                    variant="outline-secondary"
                                >

                                    Seguir comprando

                                </Button>

                                <Button
                                    variant="outline-danger"
                                    onClick={vaciarCarrito}
                                >

                                    Vaciar carrito

                                </Button>

                            </div>

                        </Card.Body>

                    </Card>

                </>

            )}

        </>

    );
}