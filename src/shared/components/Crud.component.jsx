import React, { useState, useEffect, useCallback } from 'react';

import {
    CButton, CCard, CCardBody,
    CForm, CFormInput, CFormSelect,
    CFormLabel, CRow, CCol,
    CAlert, CSpinner
} from '@coreui/react';

import Table from './Tabla.component.jsx';

function obtenerError(error) {
    const mensaje = error.response?.data?.message;

    return Array.isArray(mensaje)
        ? mensaje.join('. ')
        : mensaje || error.message || 'Error inesperado.';
}

export default function Crud({
    title,
    collection,
    fields,
    editable = true,
    extraColumns = [],
    servicio,
    permiteEditarRegistro = () => true
}) {

    const [registros, setRegistros] = useState([]);
    const [form, setForm] = useState(null);
    const [search, setSearch] = useState('');
    const [message, setMessage] = useState('');
    const [tipo, setTipo] = useState('info');

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [errorCarga, setErrorCarga] = useState(false);

    const bloqueado = cargando || guardando || errorCarga;

    function notificar(mensaje, color = 'success') {
        setMessage(mensaje);
        setTipo(color);
    }

    // Consultar registros de NestJS
    const cargarRegistros = useCallback(async () => {

        setCargando(true);
        setErrorCarga(false);

        try {

            if (!servicio) {
                throw Error('Servicio API no configurado.');
            }

            const datos = editable
                ? await servicio.gestion()
                : await servicio.listar();

            if (!Array.isArray(datos)) {
                throw Error('Respuesta inválida.');
            }

            setRegistros(datos);

        } catch (error) {

            setErrorCarga(true);
            notificar(obtenerError(error), 'danger');

        } finally {

            setCargando(false);
        }

    }, [servicio, editable]);

    useEffect(() => {
        cargarRegistros();
    }, [cargarRegistros]);

    // Nuevo registro
    function nuevoRegistro() {

        setMessage('');

        setForm(Object.fromEntries(
            fields.map(f => [f.key, ''])
        ));
    }

    // Editar registro
    function editarRegistro(registro) {

        if (!editable || !permiteEditarRegistro(registro)) {
            return;
        }

        setMessage('');
        setForm({ ...registro });
    }

    // Guardar registro
    async function guardar(e) {

        e.preventDefault();

        if (bloqueado || !form || !editable) return;

        setGuardando(true);
        setMessage('');

        try {

            const datos = {};

            for (const f of fields) {

                let valor = form[f.key];

                if (typeof valor === 'string') {
                    valor = valor.trim();
                }

                if (
                    f.required !== false &&
                    (valor === '' || valor == null)
                ) {
                    throw Error('Completa ' + f.label);
                }

                if (
                    f.maxLength &&
                    typeof valor === 'string' &&
                    valor.length > f.maxLength
                ) {
                    throw Error(f.label + ' supera el límite.');
                }

                if (f.lettersOnly && typeof valor === 'string' &&
                    !/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?: [A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/.test(valor)) {
                    throw Error(f.label + ' solo puede contener letras y espacios.');
                }

                if (f.numbersOnly && typeof valor === 'string' && valor !== '' &&
                    !/^\d+$/.test(valor)) {
                    throw Error(f.label + ' solo puede contener números.');
                }

                datos[f.key] = valor;
            }

            if (['categorias', 'marcas'].includes(collection)) {

                const duplicado = registros.some(r =>
                    r.id !== form.id &&
                    r.nombre?.trim().toLowerCase() ===
                    datos.nombre?.trim().toLowerCase()
                );

                if (duplicado) {
                    throw Error('Nombre duplicado.');
                }
            }

            if (form.id) {

                const original = registros.find(
                    r => r.id === form.id
                );

                if (!original || !permiteEditarRegistro(original)) {
                    throw Error('Registro no editable.');
                }

                await servicio.editar(form.id, datos);

            } else {

                await servicio.crear(datos);
            }

            setForm(null);

            notificar('Registro guardado correctamente.');

            await cargarRegistros();

        } catch (error) {

            notificar(obtenerError(error), 'danger');

        } finally {

            setGuardando(false);
        }
    }

    // Eliminación lógica y restauración
    async function cambiarEstado(registro) {

        if (bloqueado || !editable) return;

        if (!confirm(
            registro.activo
                ? '¿Desactivar registro?'
                : '¿Reactivar registro?'
        )) return;

        setGuardando(true);
        setMessage('');

        try {

            if (registro.activo) {

                await servicio.desactivar(registro.id);

            } else {

                await servicio.restaurar(registro.id);
            }

            notificar(
                registro.activo
                    ? 'Registro desactivado.'
                    : 'Registro reactivado.'
            );

            await cargarRegistros();

        } catch (error) {

            notificar(obtenerError(error), 'danger');

        } finally {

            setGuardando(false);
        }
    }

    // Buscador
    const rows = registros.filter(r =>
        JSON.stringify(r)
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    // Columnas
    const columns = [

        ...fields.map(f => ({
            key: f.key,
            label: f.label
        })),

        ...extraColumns,

        {
            key: 'activo',
            label: 'Estado',
            render: r => r.activo ? 'Activo' : 'Inactivo'
        },

        ...(editable ? [{
            key: 'actions',
            label: 'Acciones',

            render: r => (

                <div className="d-flex gap-2 flex-wrap">

                    <CButton
                        size="sm"
                        color="secondary"
                        disabled={
                            bloqueado ||
                            !permiteEditarRegistro(r)
                        }
                        onClick={() => editarRegistro(r)}
                    >
                        Editar
                    </CButton>

                    <CButton
                        size="sm"
                        color={r.activo ? 'danger' : 'success'}
                        disabled={bloqueado}
                        onClick={() => cambiarEstado(r)}
                    >
                        {r.activo ? 'Desactivar' : 'Reactivar'}
                    </CButton>

                </div>
            )
        }] : [])
    ];

    return (
        <>
            <div className="page-heading">

                <h1>{title}</h1>

                {editable && (

                    <CButton
                        color="primary"
                        disabled={bloqueado}
                        onClick={nuevoRegistro}
                    >
                        + Nuevo registro
                    </CButton>

                )}

            </div>

            {message && (
                <CAlert color={tipo}>
                    {message}
                </CAlert>
            )}

            {form && editable && (

                <CCard className="mb-3">

                    <CCardBody>

                        <h5>
                            {form.id
                                ? 'Editar registro'
                                : 'Nuevo registro'}
                        </h5>

                        <CForm onSubmit={guardar}>

                            <CRow className="g-3">

                                {fields.map(f => (

                                    <CCol md={6} key={f.key}>

                                        <CFormLabel>
                                            {f.label}
                                        </CFormLabel>

                                        {f.options ? (

                                            <CFormSelect
                                                required={f.required !== false}
                                                disabled={bloqueado}
                                                value={form[f.key] ?? ''}
                                                onChange={e => setForm({
                                                    ...form,
                                                    [f.key]: e.target.value
                                                })}
                                            >

                                                <option value="">
                                                    Selecciona
                                                </option>

                                                {f.options.map(v => (
                                                    <option key={v} value={v}>
                                                        {v}
                                                    </option>
                                                ))}

                                            </CFormSelect>

                                        ) : (

                                            <CFormInput
                                                type={f.type || 'text'}
                                                required={f.required !== false}
                                                maxLength={f.maxLength}
                                                disabled={bloqueado}
                                                value={form[f.key] ?? ''}
                                                onChange={e => setForm({
                                                    ...form,
                                                    [f.key]: f.lettersOnly
                                                        ? e.target.value.replace(/[0-9]/g, '')
                                                        : f.numbersOnly
                                                            ? e.target.value.replace(/\D/g, '')
                                                            : e.target.value
                                                })}
                                            />

                                        )}

                                    </CCol>

                                ))}

                            </CRow>

                            <CButton
                                type="submit"
                                color="primary"
                                className="mt-3 me-2"
                                disabled={bloqueado}
                            >
                                {guardando
                                    ? 'Guardando...'
                                    : 'Guardar'}
                            </CButton>

                            <CButton
                                type="button"
                                color="secondary"
                                className="mt-3"
                                disabled={guardando}
                                onClick={() => setForm(null)}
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
                            placeholder="Buscar..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />

                        <CButton
                            color="secondary"
                            disabled={cargando || guardando}
                            onClick={() => {
                                setMessage('');
                                cargarRegistros();
                            }}
                        >
                            Actualizar
                        </CButton>

                    </div>

                    {cargando ? (

                        <div className="text-center py-4">
                            <CSpinner color="primary"/>
                            <p>Cargando registros...</p>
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