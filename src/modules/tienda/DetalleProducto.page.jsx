
import React, { useState, useEffect } from 'react';

import {
    Row,
    Col,
    Form,
    Button,
    Alert,
    Spinner
} from 'react-bootstrap';

import { Link, useParams } from 'react-router-dom';

import { CatalogoService } from './Catalogo.service.js';
import { useCart } from '../carrito/Carrito.context.jsx';
import { money } from '../../shared/utils/Formato.js';

export default function DetalleProducto() {

    const { id } = useParams();
    const { add } = useCart();

    const [producto, setProducto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [variant, V] = useState('');
    const [quantity, Q] = useState(1);

    const [message, M] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('success');

    // Consultar producto real

    useEffect(() => {

        let vigente = true;

        setLoading(true);
        setProducto(null);
        setError('');

        V('');
        Q(1);
        M('');

        CatalogoService.buscar(id)

            .then(datos => {

                if (vigente) {
                    setProducto(datos);
                }

            })

            .catch(e => {

                if (!vigente) return;

                if (e.response?.status === 404) {

                    setError('Producto no disponible.');

                } else {

                    setError(
                        'No se pudo consultar el producto.'
                    );

                }
            })

            .finally(() => {

                if (vigente) {
                    setLoading(false);
                }

            });

        return () => {
            vigente = false;
        };

    }, [id]);

    if (loading) {

        return (

            <div className="text-center py-5">

                <Spinner animation="border"/>

                <p>Cargando producto…</p>

            </div>

        );
    }

    if (error || !producto || !producto.activo) {

        return (

            <Alert variant="warning">

                {error || 'Producto no disponible.'}

                {' '}

                <Link to="/catalogo">

                    Volver al catálogo

                </Link>

            </Alert>

        );
    }

    const p = producto;

    const variantes = (p.variantes || []).filter(
        v => v.activo
    );

    const v = variantes.find(
        x => x.id === variant
    );

    const cantidadValida =
        Number.isInteger(quantity) &&
        quantity >= 1 &&
        quantity <= (v?.stock || 0);

    const imagenDefault = '/imagenes/prendas/polera.svg';

    async function agregarCarrito() {

        M('');

        try {

            if (!v || !cantidadValida) {
                throw Error('Selecciona una cantidad válida.');
            }

            // Consultar nuevamente el stock real

            const actualizado =
                await CatalogoService.buscar(id);

            setProducto(actualizado);

            const varianteActual =
                (actualizado.variantes || []).find(
                    x => x.id === variant && x.activo
                );

            if (
                !actualizado.activo ||
                !varianteActual ||
                varianteActual.stock < quantity
            ) {

                throw Error(
                    'La cantidad solicitada ya no está disponible.'
                );
            }

            add(
                actualizado,
                varianteActual,
                quantity
            );

            M('Producto agregado al carrito.');

            setTipoMensaje('success');

        } catch (e) {

            const mensaje = e.response?.data?.message;

            M(
                Array.isArray(mensaje)
                    ? mensaje.join('. ')
                    : mensaje || e.message
            );

            setTipoMensaje('danger');
        }
    }

    return (

        <>

            <Link to="/catalogo">

                ← Catálogo

            </Link>

            <Row className="g-4 mt-1">

                <Col md={6}>

                    <img
                        className="detail-image"
                        src={p.imagen || imagenDefault}
                        alt={p.nombre}
                        onError={e => {

                            if (
                                e.currentTarget.getAttribute('src')
                                !== imagenDefault
                            ) {
                                e.currentTarget.src = imagenDefault;
                            }

                        }}
                    />

                </Col>

                <Col md={6}>

                    <small>

                        {p.marca} · {p.categoria}

                    </small>

                    <h1>{p.nombre}</h1>

                    <h2 className="price">

                        {money(p.precio)}

                    </h2>

                    <p>{p.descripcion}</p>

                    <Form.Label>

                        Talla y color

                    </Form.Label>

                    <Form.Select
                        value={variant}
                        onChange={e => {

                            V(e.target.value);
                            Q(1);
                            M('');

                        }}
                    >

                        <option value="">

                            Selecciona una variante

                        </option>

                        {variantes.map(x => (

                            <option
                                disabled={x.stock <= 0}
                                key={x.id}
                                value={x.id}
                            >

                                {x.talla} · {x.color}

                                {' — '}

                                {x.stock > 0
                                    ? `${x.stock} disponibles`
                                    : 'Agotado'}

                            </option>

                        ))}

                    </Form.Select>

                    {!variantes.some(x => x.stock > 0) && (

                        <Alert
                            variant="warning"
                            className="mt-3"
                        >

                            Este producto está agotado.

                        </Alert>

                    )}

                    <Form.Label className="mt-3">

                        Cantidad

                    </Form.Label>

                    <Form.Control
                        type="number"
                        min={1}
                        max={v?.stock || 1}
                        disabled={!v || v.stock <= 0}
                        value={quantity}
                        onChange={e =>
                            Q(Number(e.target.value))
                        }
                    />

                    <Button
                        className="w-100 mt-3"
                        disabled={!v || !cantidadValida}
                        onClick={agregarCarrito}
                    >

                        Agregar al carrito

                    </Button>

                    {message && (

                        <Alert
                            className="mt-3"
                            variant={tipoMensaje}
                        >

                            {message}

                            {tipoMensaje === 'success' && (

                                <>

                                    {' '}

                                    <Link to="/carrito">

                                        Ver carrito

                                    </Link>

                                </>

                            )}

                        </Alert>

                    )}

                    <p className="mt-4">

                        Envíos nacionales · Retiro en La Paz
                        · Pago mediante QR

                    </p>

                </Col>

            </Row>

        </>

    );
}
