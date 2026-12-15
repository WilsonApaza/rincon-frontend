import React, { useState, useEffect } from 'react';

import {
    Alert, Button, Card, Form,
    Row, Col, Spinner
} from 'react-bootstrap';

import { Link } from 'react-router-dom';

import { useAuth } from '../../context/Auth.context.jsx';
import { useCart } from '../carrito/Carrito.context.jsx';
import { useCarrito } from '../carrito/Carrito.hook.js';

import { PedidosApi } from '../pedidos/PedidosApi.service.js';
import { ConfiguracionService } from '../configuracion/Configuracion.service.js';

import PagoQR from '../pagos/PagoQR.component.jsx';
import { money } from '../../shared/utils/Formato.js';

export default function FinalizarCompra() {

    const { user } = useAuth();
    const { cart, clear } = useCart();

    const {
        lines, subtotalCentavos,
        valid, loading, error, cargar
    } = useCarrito();

    const [config, setConfig] = useState(null);
    const [configError, setConfigError] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [pedido, setPedido] = useState(null);

    const [reference, setReference] = useState('');
    const [archivo, setArchivo] = useState(null);

    const [delivery, setDelivery] = useState({
        tipo: 'retiro',
        departamento: 'La Paz',
        municipio: '',
        direccion: '',
        nombre: user?.nombre || '',
        telefono: user?.telefono || '',
        observaciones: ''
    });

    useEffect(() => {
        ConfiguracionService.obtener()
            .then(setConfig)
            .catch(() =>
                setConfigError(
                    'No se pudo cargar la configuración.'
                )
            );
    }, []);

    function set(key, value) {
        setDelivery(old => ({
            ...old,
            [key]: value
        }));
    }

    const tarifas = config?.tarifas || {};

    const envio = delivery.tipo === 'retiro'
        ? 0
        : Number(tarifas[delivery.departamento]);

    const envioValido =
        Number.isFinite(envio) && envio >= 0;

    const total = (
        subtotalCentavos +
        (envioValido ? Math.round(envio * 100) : 0)
    ) / 100;

    async function guardar(e) {

        e.preventDefault();

        if (busy || pedido) return;

        setMessage('');

        try {

            if (user?.rol !== 'cliente')
                throw Error('Inicia sesión como cliente.');

            if (!valid || !config || !envioValido)
                throw Error('Revisa el carrito y la entrega.');

            if (
                cart.length > 100 ||
                cart.some(x => x.quantity > 1000)
            ) {
                throw Error('El carrito excede el límite permitido.');
            }

            if (!delivery.nombre.trim() ||
                !delivery.telefono.trim()) {
                throw Error('Completa los datos del destinatario.');
            }

            if (
                delivery.tipo === 'envio' &&
                (!delivery.municipio.trim() ||
                 !delivery.direccion.trim())
            ) {
                throw Error('Completa los datos de envío.');
            }

            if (!reference.trim())
                throw Error('Introduce la referencia del pago.');

            if (!archivo)
                throw Error('Adjunta el comprobante.');

            if (archivo.size > 5 * 1024 * 1024)
                throw Error('Máximo 5 MB por comprobante.');

            setBusy(true);

            const resultado = await PedidosApi.crear(
                cart,
                delivery,
                reference.trim(),
                archivo
            );

            setPedido(resultado);
            clear();

        } catch (e) {

            const msg = e.response?.data?.message;

            setMessage(
                Array.isArray(msg)
                    ? msg.join('. ')
                    : msg || e.message
            );

        } finally {
            setBusy(false);
        }
    }

    
if (pedido) {

    const mensaje = [
        'Hola, El Rincon de la Ropa.',
        'Acabo de realizar el pago de mi pedido.',
        `Pedido: ${pedido.numero || pedido.id}`,
        `Total: ${money(pedido.total)}`,
        'Mi comprobante ya fue cargado en la tienda.',
        'Por favor, verifica mi pago. Gracias.'
    ].join('\n');

    const whatsappUrl =
        `https://wa.me/59161160808?text=${encodeURIComponent(mensaje)}`;

    return (
        <Alert variant="success">

            <h1>¡Pedido recibido!</h1>

            <h4>Pedido: {pedido.numero}</h4>

            <h4>Total: {money(pedido.total)}</h4>

            <p>
                Estado: {pedido.estado}
            </p>

            <p>
                Tu comprobante fue guardado correctamente.
                Ahora puedes avisarnos por WhatsApp.
            </p>

            <Button
                as="a"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="success"
                className="w-100 mb-2"
            >
                Enviar aviso por WhatsApp
            </Button>

            <p className="small text-muted">
                Si deseas enviar también la imagen del
                comprobante por WhatsApp, adjúntala
                manualmente en la conversación.
            </p>

            <Button
                as={Link}
                to="/mis-pedidos"
                variant="outline-secondary"
            >
                Mis pedidos
            </Button>

        </Alert>
    );
}


    if (user?.rol !== 'cliente') {
        return (
            <Alert variant="warning">
                Debes iniciar sesión como cliente.
                {' '}
                <Link to="/login">Ingresar</Link>
            </Alert>
        );
    }

    if (error || configError) {
        return (
            <Alert variant="danger">
                {error || configError}
                {' '}
                <Link to="/carrito">Volver al carrito</Link>
            </Alert>
        );
    }

    if (loading || !config) {
        return (
            <div className="text-center py-5">
                <Spinner animation="border"/>
                <p>Cargando compra...</p>
            </div>
        );
    }

    if (!valid) {
        return (
            <Alert variant="warning">
                Revisa los productos y cantidades.
                {' '}
                <Link to="/carrito">Volver al carrito</Link>
            </Alert>
        );
    }

    const campos = [
        ['nombre', 'Nombre del destinatario', 100],
        ['telefono', 'Teléfono', 30]
    ];

    return (
        <>
            <h1>Finalizar compra</h1>

            {message && (
                <Alert variant="danger">{message}</Alert>
            )}

           

            <Form onSubmit={guardar}>
                <fieldset disabled={busy}>

                    <Row className="g-4">

                        <Col lg={7}>

                            <Card className="mb-3">
                                <Card.Body>

                                    <h3>Datos de entrega</h3>

                                    <Form.Label>
                                        Tipo de entrega
                                    </Form.Label>

                                    <Form.Select
                                        value={delivery.tipo}
                                        onChange={e =>
                                            set('tipo', e.target.value)
                                        }
                                    >
                                        <option value="retiro">
                                            Retiro en tienda
                                        </option>

                                        <option value="envio">
                                            Envío nacional
                                        </option>
                                    </Form.Select>

                                    <Row className="g-3 mt-1">

                                        {campos.map(([key, label, max]) => (
                                            <Col md={6} key={key}>

                                                <Form.Label>{label}</Form.Label>

                                                <Form.Control
                                                    required
                                                    maxLength={max}
                                                    type={key === 'telefono'
                                                        ? 'tel' : 'text'}
                                                    value={delivery[key]}
                                                    onChange={e =>
                                                        set(key, e.target.value)
                                                    }
                                                />

                                            </Col>
                                        ))}

                                        {delivery.tipo === 'envio' ? (
                                            <>
                                                <Col md={6}>

                                                    <Form.Label>
                                                        Departamento
                                                    </Form.Label>

                                                    <Form.Select
                                                        required
                                                        value={delivery.departamento}
                                                        onChange={e =>
                                                            set('departamento',
                                                                e.target.value)
                                                        }
                                                    >
                                                        {Object.keys(tarifas).map(d => (
                                                            <option key={d}>{d}</option>
                                                        ))}
                                                    </Form.Select>

                                                </Col>

                                                <Col md={6}>

                                                    <Form.Label>Municipio</Form.Label>

                                                    <Form.Control
                                                        required
                                                        maxLength={100}
                                                        value={delivery.municipio}
                                                        onChange={e =>
                                                            set('municipio',
                                                                e.target.value)
                                                        }
                                                    />

                                                </Col>

                                                <Col xs={12}>

                                                    <Form.Label>
                                                        Dirección o agencia
                                                    </Form.Label>

                                                    <Form.Control
                                                        required
                                                        maxLength={250}
                                                        value={delivery.direccion}
                                                        onChange={e =>
                                                            set('direccion',
                                                                e.target.value)
                                                        }
                                                    />

                                                </Col>
                                            </>
                                        ) : (
                                            <Col xs={12}>
                                                <Alert variant="info">
                                                    Retiro: {config.direccion}
                                                </Alert>
                                            </Col>
                                        )}

                                        <Col xs={12}>

                                            <Form.Label>
                                                Observaciones (opcional)
                                            </Form.Label>

                                            <Form.Control
                                                as="textarea"
                                                maxLength={250}
                                                rows={2}
                                                value={delivery.observaciones}
                                                onChange={e =>
                                                    set('observaciones',
                                                        e.target.value)
                                                }
                                            />

                                        </Col>

                                    </Row>

                                </Card.Body>
                            </Card>

                            <Card>
                                <Card.Body>

                                    <PagoQR
    total={total}
    qr="/qr-pago.jpeg"
/>

                                    <Form.Label className="mt-3">
                                        Referencia de la transferencia
                                    </Form.Label>

                                    <Form.Control
                                        required
                                        maxLength={100}
                                        value={reference}
                                        onChange={e =>
                                            setReference(e.target.value)
                                        }
                                    />

                                    <Form.Label className="mt-3">
                                        Comprobante bancario
                                    </Form.Label>

                                    <Form.Control
                                        required
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,application/pdf"
                                        onChange={e =>
                                            setArchivo(
                                                e.target.files?.[0] || null
                                            )
                                        }
                                    />

                                    <Form.Text>
                                        JPG, PNG, WEBP o PDF. Máximo 5 MB.
                                    </Form.Text>

                                </Card.Body>
                            </Card>

                        </Col>

                        <Col lg={5}>

                            <Card>
                                <Card.Body>

                                    <h3>Resumen del pedido</h3>

                                    {lines.map(l => (
                                        <div
                                            className="mb-2"
                                            key={l.variantId}
                                        >
                                            {l.p?.nombre} × {l.quantity}
                                            <br/>
                                            <small>
                                                {l.v?.talla} · {l.v?.color}
                                            </small>

                                            <strong className="d-block">
                                                {money(l.total)}
                                            </strong>
                                        </div>
                                    ))}

                                    <hr/>

                                    <p>
                                        Subtotal: {
                                            money(subtotalCentavos / 100)
                                        }
                                    </p>

                                    <p>
                                        Envío: {
                                            envioValido
                                                ? money(envio)
                                                : 'No disponible'
                                        }
                                    </p>

                                    <h3>Total: {money(total)}</h3>

                                    <Button
                                        type="button"
                                        variant="outline-secondary"
                                        className="w-100 mb-2"
                                        onClick={cargar}
                                    >
                                        Actualizar existencias
                                    </Button>

                                    <Button
                                        type="submit"
                                        className="w-100"
                                        disabled={busy || !envioValido}
                                    >
                                        {busy
                                            ? 'Enviando pedido...'
                                            : 'Enviar comprobante y pedido'}
                                    </Button>

                                </Card.Body>
                            </Card>

                        </Col>

                    </Row>

                </fieldset>
            </Form>
        </>
    );
}