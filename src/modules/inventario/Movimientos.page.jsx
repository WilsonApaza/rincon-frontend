
import React, {
    useState,
    useEffect,
    useCallback
} from 'react';

import {
    CCard,
    CCardBody,
    CButton,
    CAlert,
    CBadge,
    CFormInput,
    CSpinner
} from '@coreui/react';

import Table from '../../shared/components/Tabla.component.jsx';
import { useAuth } from '../../context/Auth.context.jsx';
import { date } from '../../shared/utils/Formato.js';

import { InventarioService } from './Inventario.service.js';
import { ProductosService } from '../productos/Productos.service.js';

export default function Movimientos() {

    const { user } = useAuth();

    const admin = user?.rol === 'admin';

    const [movimientos, setMovimientos] = useState([]);
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    // Cargar historial real

    const cargar = useCallback(async () => {

        if (!admin) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError('');

        try {

            const [historial, productos] = await Promise.all([

                InventarioService.movimientos(),

                ProductosService.gestion()

            ]);

            // Relacionar variantes con productos

            const variantes = new Map();

            for (const producto of productos) {

                for (const variante of producto.variantes || []) {

                    variantes.set(variante.id, {
                        ...variante,
                        producto: producto.nombre
                    });

                }
            }

            const datos = historial.map(movimiento => {

                const variante = variantes.get(
                    movimiento.varianteId
                );

                return {

                    ...movimiento,

                    sku: variante?.sku
                        || movimiento.varianteId,

                    producto: variante?.producto
                        || 'Producto no disponible',

                    talla: variante?.talla || '—',

                    color: variante?.color || '—'

                };
            });

            setMovimientos(datos);

        } catch (e) {

            const mensaje = e.response?.data?.message;

            setError(
                Array.isArray(mensaje)
                    ? mensaje.join('. ')
                    : mensaje || e.message
            );

        } finally {

            setLoading(false);
        }

    }, [admin]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    if (!admin) {

        return (

            <CAlert color="danger">
                No tienes permisos para consultar movimientos.
            </CAlert>

        );
    }

    const rows = movimientos.filter(r =>

        `${r.sku} ${r.producto} ${r.motivo} ${r.talla} ${r.color}`
            .toLowerCase()
            .includes(search.toLowerCase())

    );

    const columns = [

        {
            key: 'fecha',
            label: 'Fecha',
            render: r => date(r.fecha)
        },

        {
            key: 'sku',
            label: 'SKU / variante'
        },

        {
            key: 'producto',
            label: 'Prenda'
        },

        {
            key: 'talla',
            label: 'Talla'
        },

        {
            key: 'color',
            label: 'Color'
        },

        {
            key: 'cantidad',
            label: 'Cantidad',

            render: r => (

                <CBadge color={
                    r.cantidad > 0
                        ? 'success'
                        : 'danger'
                }>

                    {r.cantidad > 0
                        ? `+${r.cantidad}`
                        : r.cantidad}

                </CBadge>

            )
        },

        {
            key: 'motivo',
            label: 'Motivo'
        }

    ];

    return (

        <>

            <div className="page-heading">

                <h1>Movimientos de inventario</h1>

                <CButton
                    type="button"
                    color="secondary"
                    variant="outline"
                    disabled={loading}
                    onClick={cargar}
                >
                    Actualizar
                </CButton>

            </div>

            {error && (

                <CAlert color="danger">
                    {error}
                </CAlert>

            )}

            <CCard>

                <CCardBody>

                    <CFormInput
                        className="mb-3"
                        placeholder="Buscar producto, SKU o motivo…"
                        value={search}
                        onChange={e =>
                            setSearch(e.target.value)
                        }
                    />

                    {loading ? (

                        <div className="text-center py-4">

                            <CSpinner color="primary"/>

                            <p>Cargando movimientos…</p>

                        </div>

                    ) : (

                        <Table
                            rows={rows}
                            columns={columns}
                        />

                    )}

                </CCardBody>

            </CCard>

        </>

    );
}
