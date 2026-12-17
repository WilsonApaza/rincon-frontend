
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
    CAlert,
    CBadge,
    CSpinner,
    CRow,
    CCol
} from '@coreui/react';

import Table from '../../shared/components/Tabla.component.jsx';
import { useAuth } from '../../context/Auth.context.jsx';
import { strength } from '../../shared/utils/Formato.js';
import { UsuariosService } from './Usuarios.service.js';

const formularioVacio = () => ({
    nombre: '',
    correo: '',
    telefono: '',
    rol: 'vendedor',
    clave: ''
});

const nombresRoles = {
    admin: 'Administrador',
    vendedor: 'Vendedor',
    cliente: 'Cliente'
};

function obtenerError(error) {
    const mensaje = error.response?.data?.message;

    return Array.isArray(mensaje)
        ? mensaje.join('. ')
        : mensaje || error.message;
}

export default function Usuarios() {

    const { user } = useAuth();
    const admin = user?.rol === 'admin';

    const [usuarios, setUsuarios] = useState([]);
    const [form, setForm] = useState(null);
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

        if (!admin) {
            setLoading(false);
            return;
        }

        setLoading(true);

        try {

            setUsuarios(await UsuariosService.listar());

        } catch (error) {

            setMessage(obtenerError(error));
            setTipoMensaje('danger');

        } finally {

            setLoading(false);
        }

    }, [admin]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    function set(campo, valor) {
        setForm(old => ({
            ...old,
            [campo]: valor
        }));
    }

    async function guardar(e) {

        e.preventDefault();

        if (!admin || busy || !form) return;

        setBusy(true);
        setMessage('');

        try {

            const correo = form.correo
                .trim()
                .toLowerCase();

            if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?: [A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/.test(form.nombre.trim())) {
                throw Error('El nombre solo puede contener letras y espacios.');
            }

            if (!correo) {
                throw Error('Completa los datos.');
            }

            if (form.telefono && !/^\d{8,15}$/.test(form.telefono)) {
                throw Error('El teléfono debe contener entre 8 y 15 dígitos.');
            }

            if (usuarios.some(u =>
                u.correo.toLowerCase() === correo
            )) {
                throw Error('Correo duplicado.');
            }

            if (strength(form.clave) !== 'Fuerte') {
                throw Error('Contraseña fuerte requerida.');
            }

            await UsuariosService.crear({
                nombre: form.nombre.trim(),
                correo,
                telefono: form.telefono.trim() || null,
                rol: form.rol,
                clave: form.clave
            });

            setForm(null);

            notificar('Usuario registrado correctamente.');

            await cargar();

        } catch (error) {

            notificar(obtenerError(error), 'danger');

        } finally {

            setBusy(false);
        }
    }

    async function cambiarEstado(usuario) {

        if (
            !admin ||
            busy ||
            usuario.id === user.id
        ) return;

        const pregunta = usuario.activo
            ? '¿Desactivar esta cuenta?'
            : '¿Reactivar esta cuenta?';

        if (!window.confirm(pregunta)) return;

        setBusy(true);

        try {

            await UsuariosService.cambiarEstado(
                usuario.id,
                !usuario.activo
            );

            notificar(
                usuario.activo
                    ? 'Usuario desactivado correctamente.'
                    : 'Usuario reactivado correctamente.'
            );

            await cargar();

        } catch (error) {

            notificar(obtenerError(error), 'danger');

        } finally {

            setBusy(false);
        }
    }

    const fortaleza = strength(form?.clave || '');

    const rows = usuarios.filter(u =>
        `${u.nombre} ${u.correo} ${u.rol}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const columns = [

        { key: 'nombre', label: 'Nombre' },

        { key: 'correo', label: 'Correo' },

        {
            key: 'telefono',
            label: 'Teléfono',
            render: r => r.telefono || '—'
        },

        {
            key: 'rol',
            label: 'Rol',
            render: r => nombresRoles[r.rol] || r.rol
        },

        {
            key: 'activo',
            label: 'Estado',
            render: r => (

                <CBadge color={
                    r.activo ? 'success' : 'danger'
                }>
                    {r.activo ? 'Activo' : 'Inactivo'}
                </CBadge>

            )
        },

        {
            key: 'acciones',
            label: 'Acciones',

            render: r => (

                <CButton
                    type="button"
                    size="sm"
                    color={r.activo ? 'danger' : 'success'}
                    disabled={busy || r.id === user.id}
                    onClick={() => cambiarEstado(r)}
                >
                    {r.activo ? 'Desactivar' : 'Reactivar'}
                </CButton>

            )
        }
    ];

    if (!admin) {

        return (
            <CAlert color="danger">
                No tienes permisos para gestionar usuarios.
            </CAlert>
        );
    }

    return (

        <>

            <div className="page-heading">

                <h1>Usuarios</h1>

                <CButton
                    type="button"
                    color="primary"
                    disabled={busy || loading}
                    onClick={() => {
                        setMessage('');
                        setForm(formularioVacio());
                    }}
                >
                    + Usuario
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

                        <h4>Registrar personal</h4>

                        <CForm onSubmit={guardar}>

                            <CRow className="g-3">

                                <CCol md={6}>

                                    <CFormLabel>Nombre</CFormLabel>

                                    <CFormInput
                                        required
                                        maxLength={100}
                                        disabled={busy}
                                        value={form.nombre}
                                        onChange={e =>
                                            set('nombre', e.target.value.replace(/[0-9]/g, ''))
                                        }
                                    />

                                </CCol>

                                <CCol md={6}>

                                    <CFormLabel>Correo</CFormLabel>

                                    <CFormInput
                                        required
                                        type="email"
                                        maxLength={254}
                                        disabled={busy}
                                        value={form.correo}
                                        onChange={e =>
                                            set('correo', e.target.value.replace(/\s/g, ''))
                                        }
                                    />

                                </CCol>

                                <CCol md={6}>

                                    <CFormLabel>
                                        Teléfono (opcional)
                                    </CFormLabel>

                                    <CFormInput
                                        type="tel"
                                        inputMode="numeric"
                                        pattern="[0-9]{8,15}"
                                        minLength={8}
                                        maxLength={15}
                                        disabled={busy}
                                        value={form.telefono}
                                        onChange={e =>
                                            set('telefono', e.target.value.replace(/\D/g, '').slice(0, 15))
                                        }
                                    />

                                </CCol>

                                <CCol md={6}>

                                    <CFormLabel>Rol</CFormLabel>

                                    <CFormSelect
                                        disabled={busy}
                                        value={form.rol}
                                        onChange={e =>
                                            set('rol', e.target.value)
                                        }
                                    >

                                        <option value="admin">
                                            Administrador
                                        </option>

                                        <option value="vendedor">
                                            Vendedor
                                        </option>

                                    </CFormSelect>

                                </CCol>

                                <CCol md={12}>

                                    <CFormLabel>
                                        Contraseña
                                    </CFormLabel>

                                    <CFormInput
                                        required
                                        type="password"
                                        autoComplete="new-password"
                                        minLength={8}
                                        disabled={busy}
                                        value={form.clave}
                                        onChange={e =>
                                            set('clave', e.target.value)
                                        }
                                    />

                                    <div className="mt-2">

                                        Fortaleza: {' '}

                                        <CBadge color={
                                            fortaleza === 'Fuerte'
                                                ? 'success'
                                                : fortaleza === 'Intermedia'
                                                    ? 'warning'
                                                    : 'danger'
                                        }>
                                            {fortaleza}
                                        </CBadge>

                                    </div>

                                </CCol>

                            </CRow>

                            <CButton
                                type="submit"
                                color="primary"
                                className="mt-3 me-2"
                                disabled={busy}
                            >
                                {busy ? 'Guardando…' : 'Guardar'}
                            </CButton>

                            <CButton
                                type="button"
                                color="secondary"
                                className="mt-3"
                                disabled={busy}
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
                            placeholder="Buscar nombre, correo o rol…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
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
                            <p>Cargando usuarios…</p>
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
