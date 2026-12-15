import React, {
    useState, useEffect, useCallback
} from 'react';

import {
    CCard, CCardBody, CFormSelect,
    CFormInput, CButton, CAlert,
    CSpinner, CBadge
} from '@coreui/react';

import Table from '../../shared/components/Tabla.component.jsx';

import { useAuth } from '../../context/Auth.context.jsx';
import { CatalogoService } from '../tienda/Catalogo.service.js';
import { ClientesService } from '../clientes/Clientes.service.js';
import { VentasService } from './Ventas.service.js';

import { money, date } from '../../shared/utils/Formato.js';

export default function Ventas() {

    const { user } = useAuth();

    const autorizado = ['admin', 'vendedor']
        .includes(user?.rol);

    const [clientes, setClientes] = useState([]);
    const [productos, setProductos] = useState([]);
    const [ventas, setVentas] = useState([]);

    const [client, C] = useState('');
    const [variant, V] = useState('');
    const [quantity, Q] = useState(1);
    const [cart, S] = useState([]);

    const [message, M] = useState('');
    const [tipo, setTipo] = useState('info');

    const [loading, L] = useState(true);
    const [busy, B] = useState(false);
    const [errorCarga, setErrorCarga] = useState(false);

    function notificar(mensaje, color = 'success') {
        M(mensaje);
        setTipo(color);
    }

    function obtenerError(e) {
        const msg = e.response?.data?.message;

        return Array.isArray(msg)
            ? msg.join('. ')
            : msg || e.message;
    }

    const cargar = useCallback(async () => {

        if (!autorizado) return;

        L(true);
        setErrorCarga(false);

        try {

            const [c, p, v] = await Promise.all([
                ClientesService.gestion(),
                CatalogoService.listar(),
                VentasService.listar()
            ]);

            setClientes(c.filter(x => x.activo));
            setProductos(p);
            setVentas(v);

        } catch (e) {

            M(obtenerError(e));
            setTipo('danger');
            setErrorCarga(true);

        } finally {

            L(false);
        }

    }, [autorizado]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const variantes = productos.flatMap(p =>

        p.variantes
            .filter(v => v.activo && v.stock > 0)
            .map(v => ({ ...v, p }))

    );

    const lines = cart.map(item => {

        const p = productos.find(
            x => x.id === item.productId
        );

        const v = p?.variantes.find(
            x => x.id === item.variantId && x.activo
        );

        const centavos = p
            ? Math.round(p.precio * 100) * item.quantity
            : 0;

        return {
            ...item,
            p,
            v,
            centavos,
            total: centavos / 100,
            disponible: Boolean(
                p && v && item.quantity <= v.stock
            )
        };
    });

    const totalVenta = lines.reduce(
        (s, l) => s + l.centavos,
        0
    ) / 100;

    const valido =
        !loading &&
        !errorCarga &&
        clientes.some(c => c.id === client) &&
        lines.length > 0 &&
        lines.length <= 100 &&
        lines.every(l =>
            l.disponible && l.quantity <= 1000
        );

    function agregar() {

        const v = variantes.find(
            x => x.id === variant
        );

        const old = cart.find(
            x => x.variantId === variant
        );

        const nuevaCantidad =
            quantity + (old?.quantity || 0);

        if (
            !v ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            nuevaCantidad > v.stock ||
            nuevaCantidad > 1000
        ) {
            notificar(
                'Cantidad o variante no válida.',
                'danger'
            );

            return;
        }

        S(old

            ? cart.map(x =>
                x.variantId === variant
                    ? { ...x, quantity: nuevaCantidad }
                    : x
            )

            : [...cart, {
                productId: v.p.id,
                variantId: v.id,
                quantity
            }]
        );

        Q(1);
        V('');
        M('');
    }

    async function registrar() {

        if (!valido || busy) return;

        if (!confirm(
            `¿Registrar venta por ${money(totalVenta)}?`
        )) return;

        B(true);

        try {

            const venta = await VentasService.crear(
                client,
                cart
            );

            S([]);

            notificar(
                'Venta registrada: ' + venta.numero
            );

            await cargar();

        } catch (e) {

            notificar(obtenerError(e), 'danger');

        } finally {

            B(false);
        }
    }

    if (!autorizado) {

        return (
            <CAlert color="danger">
                No tienes permisos para gestionar ventas.
            </CAlert>
        );
    }

    return (
        <>
            <div className="page-heading">

                <h1>Ventas</h1>

                <CButton
                    color="secondary"
                    disabled={loading || busy}
                    onClick={cargar}
                >
                    Actualizar
                </CButton>

            </div>

            {message && (
                <CAlert color={tipo}>{message}</CAlert>
            )}

            {loading ? <CSpinner/> : (
                <>
                    <CCard className="mb-4">
                        <CCardBody>

                            <h3>Nueva venta presencial</h3>

                            <CFormSelect
                                value={client}
                                disabled={busy || errorCarga}
                                onChange={e => C(e.target.value)}
                            >
                                <option value="">
                                    Selecciona un cliente
                                </option>

                                {clientes.map(c => (
                                    <option
                                        key={c.id}
                                        value={c.id}
                                    >
                                        {c.nombre}
                                    </option>
                                ))}
                            </CFormSelect>

                            <div className="d-flex flex-wrap gap-2 my-3">

                                <CFormSelect
                                    className="flex-grow-1"
                                    disabled={busy || errorCarga}
                                    value={variant}
                                    onChange={e =>
                                        V(e.target.value)
                                    }
                                >
                                    <option value="">
                                        Selecciona prenda / variante
                                    </option>

                                    {variantes.map(v => (
                                        <option
                                            key={v.id}
                                            value={v.id}
                                        >
                                            {v.p.nombre}
                                            {' · '}{v.talla}
                                            {' · '}{v.color}
                                            {' · '}{money(v.p.precio)}
                                            {' — Stock: '}{v.stock}
                                        </option>
                                    ))}
                                </CFormSelect>

                                <CFormInput
                                    className="quantity"
                                    type="number"
                                    min="1"
                                    max="1000"
                                    step="1"
                                    disabled={busy}
                                    value={quantity}
                                    onChange={e =>
                                        Q(Number(e.target.value))
                                    }
                                />

                                <CButton
                                    color="secondary"
                                    disabled={busy || errorCarga}
                                    onClick={agregar}
                                >
                                    Agregar
                                </CButton>

                            </div>

                            <Table
                                rows={lines}
                                columns={[
                                    {
                                        key: 'prenda',
                                        label: 'Prenda',
                                        render: r =>
                                            r.p?.nombre ||
                                            'No disponible'
                                    },
                                    {
                                        key: 'variante',
                                        label: 'Talla / color',
                                        render: r =>
                                            `${r.v?.talla || '—'} / ${r.v?.color || '—'}`
                                    },
                                    {
                                        key: 'quantity',
                                        label: 'Cantidad'
                                    },
                                    {
                                        key: 'total',
                                        label: 'Subtotal',
                                        render: r => money(r.total)
                                    },
                                    {
                                        key: 'estado',
                                        label: 'Estado',
                                        render: r => (
                                            <CBadge color={
                                                r.disponible
                                                    ? 'success'
                                                    : 'danger'
                                            }>
                                                {r.disponible
                                                    ? 'Disponible'
                                                    : 'Sin stock'}
                                            </CBadge>
                                        )
                                    },
                                    {
                                        key: 'remove',
                                        label: 'Acción',
                                        render: r => (
                                            <CButton
                                                color="danger"
                                                size="sm"
                                                disabled={busy}
                                                onClick={() =>
                                                    S(cart.filter(x =>
                                                        x.variantId !== r.variantId
                                                    ))
                                                }
                                            >
                                                Quitar
                                            </CButton>
                                        )
                                    }
                                ]}
                            />

                            <h3 className="mt-3">
                                Total: {money(totalVenta)}
                            </h3>

                            <CButton
                                color="primary"
                                disabled={!valido || busy}
                                onClick={registrar}
                            >
                                {busy
                                    ? 'Registrando...'
                                    : 'Registrar venta'}
                            </CButton>

                        </CCardBody>
                    </CCard>

                    <h2>Historial de ventas</h2>

                    <Table
                        rows={ventas}
                        columns={[
                            {
                                key: 'numero',
                                label: 'Venta'
                            },
                            {
                                key: 'fecha',
                                label: 'Fecha',
                                render: r => date(r.fecha)
                            },
                            {
                                key: 'cliente',
                                label: 'Cliente'
                            },
                            {
                                key: 'canal',
                                label: 'Canal',
                                render: r => (
                                    <CBadge color={
                                        r.canal === 'Web'
                                            ? 'info'
                                            : 'success'
                                    }>
                                        {r.canal}
                                    </CBadge>
                                )
                            },
                            {
                                key: 'total',
                                label: 'Total',
                                render: r => money(r.total)
                            },
                            {
                                key: 'detalle',
                                label: 'Detalle',
                                render: r => r.lines.map(l =>
                                    `${l.nombre} × ${l.quantity}`
                                ).join(', ')
                            }
                        ]}
                    />
                </>
            )}
        </>
    );
}