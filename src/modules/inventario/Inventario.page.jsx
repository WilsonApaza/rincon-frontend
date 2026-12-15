
import React, {
    useState,
    useEffect,
    useCallback
} from 'react';

import {
    CCard,
    CCardBody,
    CForm,
    CFormInput,
    CFormSelect,
    CFormLabel,
    CFormTextarea,
    CButton,
    CAlert,
    CBadge,
    CSpinner,
    CRow,
    CCol
} from '@coreui/react';

import Table from '../../shared/components/Tabla.component.jsx';
import { useAuth } from '../../context/Auth.context.jsx';
import { system } from '../../config/Sistema.config.js';

import { InventarioService } from './Inventario.service.js';
import { ProductosService } from '../productos/Productos.service.js';

function obtenerError(error) {

    const mensaje = error.response?.data?.message;

    if (Array.isArray(mensaje)) {
        return mensaje.join('. ');
    }

    return mensaje || error.message || 'Error inesperado.';
}

export default function Inventario() {

    const { user } = useAuth();
    const admin = user?.rol === 'admin';

    const [registros, setRegistros] = useState([]);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('todos');

    const [message, setMessage] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('info');

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const [seleccionado, setSeleccionado] = useState(null);
    const [operacion, setOperacion] = useState('entrada');
    const [cantidad, setCantidad] = useState('');
    const [motivo, setMotivo] = useState('');

    function notificar(mensaje, tipo = 'success') {
        setMessage(mensaje);
        setTipoMensaje(tipo);
    }

    // Cargar productos y existencias reales

    const cargar = useCallback(async () => {

        setLoading(true);

        try {

            const [variantes, productos] = await Promise.all([
                InventarioService.listar(),
                ProductosService.gestion()
            ]);

            const productosPorId = new Map(
                productos.map(p => [p.id, p])
            );

            const datos = variantes
                .filter(v =>
                    v.activo &&
                    productosPorId.get(v.productoId)?.activo
                )
                .map(v => ({
                    ...v,
                    producto:
                        productosPorId.get(v.productoId)?.nombre
                        || 'Producto no disponible'
                }));

            setRegistros(datos);

        } catch (error) {

            setMessage(obtenerError(error));
            setTipoMensaje('danger');

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    // Abrir formulario de ajuste

    function abrirAjuste(registro) {

        setMessage('');
        setSeleccionado(registro);
        setOperacion('entrada');
        setCantidad('');
        setMotivo('');
    }

    function cerrarAjuste() {

        setSeleccionado(null);
        setCantidad('');
        setMotivo('');
    }

    // Calcular cantidad con signo

    const cantidadNumerica = Number(cantidad);

    const ajuste = operacion === 'entrada'
        ? cantidadNumerica
        : -cantidadNumerica;

    const stockFinal = seleccionado
        ? Number(seleccionado.stock) + ajuste
        : 0;

    // Guardar ajuste en PostgreSQL

    async function guardarAjuste(e) {

        e.preventDefault();

        if (!admin || busy || !seleccionado) return;

        if (
            !Number.isInteger(cantidadNumerica) ||
            cantidadNumerica <= 0 ||
            cantidadNumerica > 100000
        ) {

            notificar(
                'Introduce una cantidad entera válida.',
                'danger'
            );

            return;
        }

        if (!motivo.trim() || motivo.trim().length > 200) {

            notificar(
                'Introduce un motivo válido.',
                'danger'
            );

            return;
        }

        if (stockFinal < 0) {

            notificar(
                'Stock insuficiente.',
                'danger'
            );

            return;
        }

        setBusy(true);
        setMessage('');

        try {

            await InventarioService.ajustar(
                seleccionado.id,
                ajuste,
                motivo.trim()
            );

            cerrarAjuste();

            notificar(
                'Existencias actualizadas correctamente.'
            );

            await cargar();

        } catch (error) {

            notificar(
                obtenerError(error),
                'danger'
            );

        } finally {

            setBusy(false);
        }
    }

    // Buscar y filtrar registros

    const rows = registros.filter(v => {

        const coincide =
            `${v.producto} ${v.sku} ${v.color} ${v.talla}`
                .toLowerCase()
                .includes(search.toLowerCase());

        const estado =
            filter === 'todos' ||
            (
                filter === 'bajo' &&
                v.stock > 0 &&
                v.stock <= system.lowStock
            ) ||
            (
                filter === 'agotado' &&
                v.stock === 0
            );

        return coincide && estado;
    });

    const columns = [

        { key: 'sku', label: 'SKU' },

        { key: 'producto', label: 'Prenda' },

        { key: 'talla', label: 'Talla' },

        { key: 'color', label: 'Color' },

        { key: 'stock', label: 'Disponible' },

        {
            key: 'estado',
            label: 'Estado',

            render: r => (

                <CBadge color={
                    r.stock === 0
                        ? 'danger'
                        : r.stock <= system.lowStock
                            ? 'warning'
                            : 'success'
                }>

                    {r.stock === 0
                        ? 'Agotado'
                        : r.stock <= system.lowStock
                            ? 'Bajo'
                            : 'Disponible'}

                </CBadge>

            )
        },

        ...(admin ? [

            {
                key: 'ajuste',
                label: 'Ajustar',

                render: r => (

                    <CButton
                        type="button"
                        color="secondary"
                        size="sm"
                        disabled={busy || loading}
                        onClick={() => abrirAjuste(r)}
                    >
                        Ajustar
                    </CButton>

                )
            }

        ] : [])
    ];

    return (

        <>

            <div className="page-heading">

                <h1>Inventario</h1>

                <CButton
                    type="button"
                    color="secondary"
                    variant="outline"
                    disabled={loading || busy}
                    onClick={cargar}
                >
                    Actualizar
                </CButton>

            </div>

            <p>
                Existencias disponibles por talla y color.
            </p>

            {message && (

                <CAlert color={tipoMensaje}>
                    {message}
                </CAlert>

            )}

            {/* Formulario de ajuste */}

            {seleccionado && admin && (

                <CCard className="mb-3">

                    <CCardBody>

                        <h4>Ajustar inventario</h4>

                        <p className="mb-1">
                            {seleccionado.producto}
                        </p>

                        <p className="text-muted">

                            SKU: {seleccionado.sku}
                            {' | '}
                            Talla: {seleccionado.talla}
                            {' | '}
                            Color: {seleccionado.color}

                        </p>

                        <CForm onSubmit={guardarAjuste}>

                            <CRow className="g-3">

                                <CCol md={6}>

                                    <CFormLabel>
                                        Tipo de movimiento
                                    </CFormLabel>

                                    <CFormSelect
                                        disabled={busy}
                                        value={operacion}
                                        onChange={e =>
                                            setOperacion(
                                                e.target.value
                                            )
                                        }
                                    >

                                        <option value="entrada">
                                            Entrada de stock (+)
                                        </option>

                                        <option value="salida">
                                            Salida de stock (-)
                                        </option>

                                    </CFormSelect>

                                </CCol>

                                <CCol md={6}>

                                    <CFormLabel>
                                        Cantidad
                                    </CFormLabel>

                                    <CFormInput
                                        required
                                        type="number"
                                        min="1"
                                        max="100000"
                                        step="1"
                                        disabled={busy}
                                        value={cantidad}
                                        onChange={e =>
                                            setCantidad(
                                                e.target.value
                                            )
                                        }
                                    />

                                </CCol>

                                <CCol md={12}>

                                    <CFormLabel>
                                        Motivo del ajuste
                                    </CFormLabel>

                                    <CFormTextarea
                                        required
                                        rows={3}
                                        maxLength={200}
                                        disabled={busy}
                                        placeholder="Ej. Recepción de mercadería"
                                        value={motivo}
                                        onChange={e =>
                                            setMotivo(
                                                e.target.value
                                            )
                                        }
                                    />

                                </CCol>

                            </CRow>

                            <CAlert
                                className="mt-3"
                                color={
                                    stockFinal < 0
                                        ? 'danger'
                                        : 'info'
                                }
                            >

                                Stock actual: {seleccionado.stock}

                                <br/>

                                Stock resultante: {
                                    Number.isFinite(stockFinal)
                                        ? stockFinal
                                        : '—'
                                }

                            </CAlert>

                            <CButton
                                type="submit"
                                color="primary"
                                className="me-2"
                                disabled={busy}
                            >

                                {busy
                                    ? 'Guardando…'
                                    : 'Guardar ajuste'}

                            </CButton>

                            <CButton
                                type="button"
                                color="secondary"
                                disabled={busy}
                                onClick={cerrarAjuste}
                            >
                                Cancelar
                            </CButton>

                        </CForm>

                    </CCardBody>

                </CCard>

            )}

            {/* Tabla de inventario */}

            <CCard>

                <CCardBody>

                    <CRow className="g-2 mb-3">

                        <CCol md={8}>

                            <CFormInput
                                placeholder="Buscar SKU, prenda, talla…"
                                value={search}
                                onChange={e =>
                                    setSearch(e.target.value)
                                }
                            />

                        </CCol>

                        <CCol md={4}>

                            <CFormSelect
                                value={filter}
                                onChange={e =>
                                    setFilter(e.target.value)
                                }
                            >

                                <option value="todos">
                                    Todos
                                </option>

                                <option value="bajo">
                                    Stock bajo
                                </option>

                                <option value="agotado">
                                    Agotados
                                </option>

                            </CFormSelect>

                        </CCol>

                    </CRow>

                    {loading ? (

                        <div className="text-center py-4">

                            <CSpinner color="primary"/>

                            <p>Cargando inventario…</p>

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
