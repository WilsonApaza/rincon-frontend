import React, {
    useState, useEffect, useCallback
} from 'react';

import {
    CCard, CCardBody, CForm,
    CFormLabel, CFormInput,
    CButton, CAlert, CSpinner
} from '@coreui/react';

import { useAuth } from '../../context/Auth.context.jsx';
import { ConfiguracionService } from './Configuracion.service.js';

export default function Configuracion() {

    const { user } = useAuth();
    const admin = user?.rol === 'admin';

    const [form, F] = useState(null);
    const [message, M] = useState('');
    const [color, C] = useState('info');

    const [loading, L] = useState(true);
    const [busy, B] = useState(false);

    const cargar = useCallback(async () => {

        if (!admin) return;

        L(true);

        try {

            const datos =
                await ConfiguracionService.obtener();

            F(datos);

        } catch (e) {

            M(e.response?.data?.message || e.message);
            C('danger');

        } finally {

            L(false);
        }

    }, [admin]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    async function guardar(e) {

        e.preventDefault();

        if (busy || !admin || !form) return;

        M('');
        B(true);

        try {

            if (!form.direccion.trim()) {
                throw Error('Introduce la dirección.');
            }

            const tarifas = Object.fromEntries(
                Object.entries(form.tarifas).map(
                    ([key, value]) => {

                        const numero = Number(value);

                        if (
                            String(value).trim() === '' ||
                            !Number.isFinite(numero) ||
                            numero < 0
                        ) {
                            throw Error(
                                'Tarifa inválida: ' + key
                            );
                        }

                        return [key, numero];
                    }
                )
            );

            await ConfiguracionService.guardar({
                direccion: form.direccion.trim(),
                tarifas
            });

            M('Configuración guardada correctamente.');
            C('success');

            await cargar();

        } catch (e) {

            M(e.response?.data?.message || e.message);
            C('danger');

        } finally {

            B(false);
        }
    }

    if (!admin) {

        return (
            <CAlert color="danger">
                No tienes permisos para modificar la configuración.
            </CAlert>
        );
    }

    return (
        <>
            <div className="page-heading">

                <h1>Configuración</h1>

                <CButton
                    color="secondary"
                    disabled={loading || busy}
                    onClick={cargar}
                >
                    Actualizar
                </CButton>

            </div>

            {message && (
                <CAlert color={color}>
                    {message}
                </CAlert>
            )}

            {loading ? (

                <CSpinner color="primary"/>

            ) : form && (

                <>

                    <CCard className="mb-3">
                        <CCardBody>

                            <CForm onSubmit={guardar}>

                                <h3>Datos de la tienda</h3>

                                <CFormLabel>
                                    Dirección
                                </CFormLabel>

                                <CFormInput
                                    required
                                    maxLength={300}
                                    disabled={busy}
                                    value={form.direccion}
                                    onChange={e => F({
                                        ...form,
                                        direccion: e.target.value
                                    })}
                                />

                                <h3 className="mt-4">

                                    Tarifas nacionales (Bs)

                                </h3>

                                <div className="role-grid">

                                    {Object.entries(
                                        form.tarifas
                                    ).map(([key, value]) => (

                                        <label key={key}>

                                            {key}

                                            <CFormInput
                                                required
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                disabled={busy}
                                                value={value}
                                                onChange={e => F({
                                                    ...form,
                                                    tarifas: {
                                                        ...form.tarifas,
                                                        [key]: e.target.value
                                                    }
                                                })}
                                            />

                                        </label>

                                    ))}

                                </div>

                                <CButton
                                    color="primary"
                                    type="submit"
                                    className="mt-3"
                                    disabled={busy}
                                >
                                    {busy
                                        ? 'Guardando...'
                                        : 'Guardar configuración'}
                                </CButton>

                            </CForm>

                        </CCardBody>
                    </CCard>

                    <CCard className="mb-3">
                        <CCardBody>

                            <h3>Pago QR bancario</h3>

                            {form.qr ? (

                                <>
                                    <CAlert color="success">
                                        QR bancario configurado.
                                    </CAlert>

                                    <img
                                        src={form.qr}
                                        alt="QR bancario"
                                        className="img-fluid rounded border"
                                        style={{
                                            maxWidth: '220px'
                                        }}
                                    />

                                </>

                            ) : (

                                <CAlert color="warning">
                                    QR bancario no configurado.
                                    No realices pagos reales.
                                </CAlert>

                            )}

                            <p className="mt-3">

                                La imagen se configura mediante
                                QR_IMAGE_URL en el backend.

                            </p>

                            <p>
                                Verificación bancaria manual
                                por el administrador.
                            </p>

                            <small className="text-muted">
                                Integración de WhatsApp pendiente.
                            </small>

                        </CCardBody>
                    </CCard>

                </>

            )}
        </>
    );
}