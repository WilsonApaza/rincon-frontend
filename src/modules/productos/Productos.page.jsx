
import React, {
    useState,
    useEffect,
    useCallback
} from 'react';

import {
    CButton,
    CCard,
    CCardBody,
    CForm,
    CFormInput,
    CFormSelect,
    CFormLabel,
    CFormTextarea,
    CRow,
    CCol,
    CAlert,
    CSpinner
} from '@coreui/react';

import Table from '../../shared/components/Tabla.component.jsx';
import { useAuth } from '../../context/Auth.context.jsx';
import { money } from '../../shared/utils/Formato.js';

import { ProductosService } from './Productos.service.js';
import { CategoriasService } from '../categorias/Categorias.service.js';
import { MarcasService } from '../marcas/Marcas.service.js';
import { ProveedoresService } from '../proveedores/Proveedores.service.js';
import { VariantesService } from '../variantes/Variantes.service.js';

import ImagenProducto from './ImagenProducto.component.jsx';
import Variantes from './Variantes.component.jsx';

const formularioVacio = () => ({
    nombre: '',
    categoriaId: '',
    marcaId: '',
    proveedorId: '',
    publico: 'Unisex',
    precio: '',
    descripcion: '',
    imagen: '',
    activo: true,
    variantes: []
});

function obtenerError(error) {

    const mensaje = error.response?.data?.message;

    if (Array.isArray(mensaje)) {
        return mensaje.join('. ');
    }

    return mensaje || error.message
        || 'Ocurrió un error inesperado.';
}

export default function Productos() {

    const { user } = useAuth();

    const admin = user?.rol === 'admin';

    const puedeEditar = admin
        || user?.rol === 'vendedor';

    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [marcas, setMarcas] = useState([]);
    const [proveedores, setProveedores] = useState([]);

    const [form, setForm] = useState(null);
    const [archivo, setArchivo] = useState(null);

    const [search, setSearch] = useState('');
    const [message, setMessage] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('info');

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    function notificar(mensaje, tipo = 'success') {

        setMessage(mensaje);
        setTipoMensaje(tipo);
    }

    const cargar = useCallback(async () => {

        if (!puedeEditar) {
            setLoading(false);
            return;
        }

        setLoading(true);

        try {

            const [p, c, m, pr] = await Promise.all([

                ProductosService.gestion(),

                CategoriasService.listar(),

                MarcasService.listar(),

                admin
                    ? ProveedoresService.gestion()
                    : Promise.resolve([])

            ]);

            setProductos(p);
            setCategorias(c);
            setMarcas(m);
            setProveedores(
                pr.filter(x => x.activo)
            );

        } catch (error) {

            setMessage(obtenerError(error));
            setTipoMensaje('danger');

        } finally {

            setLoading(false);
        }

    }, [admin, puedeEditar]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    function set(campo, valor) {

        setForm(old => ({
            ...old,
            [campo]: valor
        }));
    }

    function nuevo() {

        setArchivo(null);
        setMessage('');
        setForm(formularioVacio());
    }

    function editar(producto) {

        setArchivo(null);
        setMessage('');

        setForm({
            ...structuredClone(producto),
            proveedorId: producto.proveedorId || '',
            descripcion: producto.descripcion || '',
            precio: producto.precio
        });
    }

    function cancelar() {

        setForm(null);
        setArchivo(null);
    }

    function validar(formulario) {

        if (!formulario.nombre.trim()) {
            throw Error('Introduce el nombre del producto.');
        }

        if (!formulario.categoriaId) {
            throw Error('Selecciona una categoría.');
        }

        if (!formulario.marcaId) {
            throw Error('Selecciona una marca.');
        }

        const precio = Number(formulario.precio);

        if (!Number.isFinite(precio) || precio <= 0) {
            throw Error('El precio debe ser mayor a cero.');
        }

        if (!formulario.variantes.length) {
            throw Error('Registra al menos una variante.');
        }

        const skus = new Set();
        const combinaciones = new Set();

        for (const v of formulario.variantes) {

            if (
                !v.sku.trim() ||
                !v.talla.trim() ||
                !v.color.trim()
            ) {
                throw Error('Completa todas las variantes.');
            }

            const stock = Number(v.stock);

            if (!Number.isInteger(stock) || stock < 0) {
                throw Error('Stock inválido.');
            }

            const sku = v.sku.trim().toLowerCase();

            const combinacion =
                `${v.talla.trim().toLowerCase()}|` +
                `${v.color.trim().toLowerCase()}`;

            if (skus.has(sku)) {
                throw Error('SKU duplicado.');
            }

            if (combinaciones.has(combinacion)) {
                throw Error('Talla y color duplicados.');
            }

            skus.add(sku);
            combinaciones.add(combinacion);
        }
    }

    async function guardar(e) {

        e.preventDefault();

        if (busy || !form || !puedeEditar) return;

        setBusy(true);
        setMessage('');

        let trabajo = structuredClone(form);
        let productoGuardado = false;

        try {

            validar(trabajo);

            const datos = {
                nombre: trabajo.nombre.trim(),
                categoriaId: trabajo.categoriaId,
                marcaId: trabajo.marcaId,
                proveedorId: trabajo.proveedorId || null,
                publico: trabajo.publico,
                precio: Number(trabajo.precio),
                descripcion: trabajo.descripcion.trim()
            };

            // 1. Registrar o actualizar el producto

            const producto = trabajo.id

                ? await ProductosService.editar(
                    trabajo.id,
                    datos
                )

                : await ProductosService.crear(datos);

            productoGuardado = true;

            trabajo = {
                ...trabajo,
                ...producto,
                precio: datos.precio,
                descripcion: producto.descripcion || '',
                variantes: trabajo.variantes
            };

            // Conservar el ID para evitar duplicados
            // si falla una operación posterior.

            setForm(structuredClone(trabajo));

            // 2. Registrar o editar variantes

            const existentes =
                await VariantesService.listar();

            for (
                let i = 0;
                i < trabajo.variantes.length;
                i++
            ) {

                const v = trabajo.variantes[i];

                const anterior = existentes.find(
                    x => x.id === v.id
                );

                const datosVariante = {
                    productoId: producto.id,
                    sku: v.sku.trim(),
                    talla: v.talla.trim(),
                    color: v.color.trim(),
                    stock: Number(v.stock)
                };

                const cambios = !anterior
                    || anterior.sku !== datosVariante.sku
                    || anterior.talla !== datosVariante.talla
                    || anterior.color !== datosVariante.color;

                if (cambios) {

                    const guardada = v.id

                        ? await VariantesService.editar(
                            v.id,
                            datosVariante
                        )

                        : await VariantesService.crear(
                            datosVariante
                        );

                    trabajo.variantes[i] = {
                        ...guardada,
                        activo: v.activo
                    };

                    setForm(structuredClone(trabajo));
                }

                const actual = trabajo.variantes[i];

                // Desactivación y restauración lógica

                if (
                    admin &&
                    anterior &&
                    anterior.activo !== actual.activo
                ) {

                    if (actual.activo) {

                        await VariantesService.restaurar(
                            actual.id
                        );

                    } else {

                        await VariantesService.desactivar(
                            actual.id
                        );
                    }
                }
            }

            // 3. Subir imagen a Cloudinary

            if (archivo) {

                const actualizado =
                    await ProductosService.subirImagen(
                        producto.id,
                        archivo
                    );

                trabajo.imagen = actualizado.imagen;

                setArchivo(null);
            }

            setForm(null);

            notificar(
                'Producto guardado correctamente.'
            );

            await cargar();

        } catch (error) {

            if (productoGuardado) {

                setForm(structuredClone(trabajo));

                notificar(
                    'El producto se guardó, pero una operación ' +
                    'posterior falló. Puedes corregirla y ' +
                    'volver a guardar. ' +
                    obtenerError(error),
                    'danger'
                );

                await cargar();

            } else {

                notificar(
                    obtenerError(error),
                    'danger'
                );
            }

        } finally {

            setBusy(false);
        }
    }

    async function cambiarEstado(producto) {

        if (!admin || busy) return;

        if (!window.confirm(
            producto.activo
                ? '¿Desactivar producto?'
                : '¿Reactivar producto?'
        )) return;

        setBusy(true);

        try {

            if (producto.activo) {

                await ProductosService.desactivar(
                    producto.id
                );

            } else {

                await ProductosService.restaurar(
                    producto.id
                );
            }

            notificar(
                'Estado actualizado correctamente.'
            );

            await cargar();

        } catch (error) {

            notificar(obtenerError(error), 'danger');

        } finally {

            setBusy(false);
        }
    }

    // Conservar la relación actual al editar
    // aunque haya sido desactivada posteriormente.

    function opcionesRelacion(lista, idActual, etiqueta) {

        if (
            !idActual ||
            lista.some(x => x.id === idActual)
        ) {
            return lista;
        }

        return [
            ...lista,
            {
                id: idActual,
                nombre: etiqueta || 'Relación no disponible'
            }
        ];
    }

    const rows = productos.filter(p =>
        `${p.nombre} ${p.marca} ${p.categoria}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const columns = [

        {
            key: 'imagen',
            label: 'Imagen',
            render: p => (

                <img
                    className="thumb"
                    src={
                        p.imagen ||
                        '/imagenes/prendas/polera.svg'
                    }
                    alt={p.nombre}
                />

            )
        },

        { key: 'nombre', label: 'Prenda' },

        { key: 'categoria', label: 'Categoría' },

        { key: 'marca', label: 'Marca' },

        {
            key: 'precio',
            label: 'Precio',
            render: p => money(p.precio)
        },

        {
            key: 'stock',
            label: 'Stock',
            render: p => (p.variantes || [])
                .filter(v => v.activo)
                .reduce((s, v) => s + Number(v.stock), 0)
        },

        {
            key: 'activo',
            label: 'Estado',
            render: p => p.activo ? 'Activo' : 'Inactivo'
        },

        ...(puedeEditar ? [

            {
                key: 'acciones',
                label: 'Acciones',

                render: p => (

                    <div className="d-flex gap-2 flex-wrap">

                        <CButton
                            type="button"
                            size="sm"
                            color="secondary"
                            disabled={busy || !p.activo}
                            onClick={() => editar(p)}
                        >
                            Editar
                        </CButton>

                        {admin && (

                            <CButton
                                type="button"
                                size="sm"
                                disabled={busy}
                                color={
                                    p.activo
                                        ? 'danger'
                                        : 'success'
                                }
                                onClick={() => cambiarEstado(p)}
                            >
                                {p.activo
                                    ? 'Desactivar'
                                    : 'Reactivar'}
                            </CButton>

                        )}

                    </div>
                )
            }

        ] : [])
    ];

    if (!puedeEditar) {
        return (
            <CAlert color="danger">
                No tienes permisos para este módulo.
            </CAlert>
        );
    }

    return (

        <>

            <div className="page-heading">

                <h1>Productos</h1>

                <CButton
                    type="button"
                    color="primary"
                    disabled={busy || loading}
                    onClick={nuevo}
                >
                    + Nueva prenda
                </CButton>

            </div>

            {message && (

                <CAlert color={tipoMensaje}>
                    {message}
                </CAlert>

            )}

            {form && (

                <CCard className="mb-3">

                    <CCardBody>

                        <h4 className="mb-3">
                            {form.id
                                ? 'Editar producto'
                                : 'Nuevo producto'}
                        </h4>

                        <CForm onSubmit={guardar}>

                            <CRow className="g-3">

                                <CCol md={6}>

                                    <CFormLabel>
                                        Nombre
                                    </CFormLabel>

                                    <CFormInput
                                        required
                                        maxLength={150}
                                        disabled={busy}
                                        value={form.nombre}
                                        onChange={e => set(
                                            'nombre',
                                            e.target.value
                                        )}
                                    />

                                </CCol>

                                <CCol md={6}>

                                    <CFormLabel>
                                        Precio (Bs)
                                    </CFormLabel>

                                    <CFormInput
                                        required
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        disabled={busy}
                                        value={form.precio}
                                        onChange={e => set(
                                            'precio',
                                            e.target.value
                                        )}
                                    />

                                </CCol>

                                <CCol md={4}>

                                    <CFormLabel>
                                        Categoría
                                    </CFormLabel>

                                    <CFormSelect
                                        required
                                        disabled={busy}
                                        value={form.categoriaId}
                                        onChange={e => set(
                                            'categoriaId',
                                            e.target.value
                                        )}
                                    >

                                        <option value="">
                                            Selecciona
                                        </option>

                                        {opcionesRelacion(
                                            categorias,
                                            form.categoriaId,
                                            form.categoria
                                        ).map(c => (

                                            <option
                                                key={c.id}
                                                value={c.id}
                                            >
                                                {c.nombre}
                                            </option>

                                        ))}

                                    </CFormSelect>

                                </CCol>

                                <CCol md={4}>

                                    <CFormLabel>
                                        Marca
                                    </CFormLabel>

                                    <CFormSelect
                                        required
                                        disabled={busy}
                                        value={form.marcaId}
                                        onChange={e => set(
                                            'marcaId',
                                            e.target.value
                                        )}
                                    >

                                        <option value="">
                                            Selecciona
                                        </option>

                                        {opcionesRelacion(
                                            marcas,
                                            form.marcaId,
                                            form.marca
                                        ).map(m => (

                                            <option
                                                key={m.id}
                                                value={m.id}
                                            >
                                                {m.nombre}
                                            </option>

                                        ))}

                                    </CFormSelect>

                                </CCol>

                                <CCol md={4}>

                                    <CFormLabel>
                                        Público
                                    </CFormLabel>

                                    <CFormSelect
                                        required
                                        disabled={busy}
                                        value={form.publico}
                                        onChange={e => set(
                                            'publico',
                                            e.target.value
                                        )}
                                    >

                                        {[
                                            'Mujer',
                                            'Hombre',
                                            'Niños',
                                            'Unisex'
                                        ].map(p => (

                                            <option key={p}>
                                                {p}
                                            </option>

                                        ))}

                                    </CFormSelect>

                                </CCol>

                                {admin && (

                                    <CCol md={6}>

                                        <CFormLabel>
                                            Proveedor (opcional)
                                        </CFormLabel>

                                        <CFormSelect
                                            disabled={busy}
                                            value={
                                                form.proveedorId
                                                || ''
                                            }
                                            onChange={e => set(
                                                'proveedorId',
                                                e.target.value
                                            )}
                                        >

                                            <option value="">
                                                Sin proveedor
                                            </option>

                                            {opcionesRelacion(
                                                proveedores,
                                                form.proveedorId,
                                                'Proveedor no activo'
                                            ).map(p => (

                                                <option
                                                    key={p.id}
                                                    value={p.id}
                                                >
                                                    {p.nombre}
                                                </option>

                                            ))}

                                        </CFormSelect>

                                    </CCol>

                                )}

                                <CCol md={12}>

                                    <CFormLabel>
                                        Descripción
                                    </CFormLabel>

                                    <CFormTextarea
                                        rows={3}
                                        maxLength={1000}
                                        disabled={busy}
                                        value={
                                            form.descripcion || ''
                                        }
                                        onChange={e => set(
                                            'descripcion',
                                            e.target.value
                                        )}
                                    />

                                </CCol>

                                <CCol md={12}>

                                    <ImagenProducto
                                        imagen={form.imagen}
                                        archivo={archivo}
                                        onChange={setArchivo}
                                        disabled={busy}
                                    />

                                </CCol>

                            </CRow>

                            <Variantes
                                variantes={form.variantes}
                                onChange={v => set('variantes', v)}
                                disabled={busy}
                                admin={admin}
                            />

                            <CButton
                                type="submit"
                                color="primary"
                                className="me-2"
                                disabled={busy}
                            >
                                {busy
                                    ? 'Guardando…'
                                    : 'Guardar producto'}
                            </CButton>

                            <CButton
                                type="button"
                                color="secondary"
                                disabled={busy}
                                onClick={cancelar}
                            >
                                Cancelar
                            </CButton>

                        </CForm>

                    </CCardBody>

                </CCard>

            )}

            <CCard>

                <CCardBody>

                    <div className="d-flex gap-2 mb-3">

                        <CFormInput
                            placeholder="Buscar por prenda o marca"
                            value={search}
                            onChange={e =>
                                setSearch(e.target.value)
                            }
                        />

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

                    {loading ? (

                        <div className="text-center py-4">

                            <CSpinner color="primary"/>

                            <p>Cargando productos…</p>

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
