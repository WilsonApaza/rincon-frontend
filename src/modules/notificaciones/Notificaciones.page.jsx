import React, {
    useState, useEffect, useCallback
} from 'react';

import {
    CCard, CCardBody, CButton,
    CAlert, CSpinner, CBadge
} from '@coreui/react';

import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/Auth.context.jsx';
import { NotificacionesService } from './Notificaciones.service.js';
import { date } from '../../shared/utils/Formato.js';

// Compatibilidad temporal con el panel anterior.
export function visibleNotifications(data, user) {

    return data.notificaciones.filter(n =>
        n.role === user?.rol ||
        n.role === user?.id
    );
}

export default function Notificaciones() {

    const { user } = useAuth();
    const navigate = useNavigate();

    const [rows, setRows] = useState([]);
    const [message, M] = useState('');
    const [loading, L] = useState(true);
    const [busy, B] = useState(false);

    const cargar = useCallback(async () => {

        L(true);

        try {

            setRows(
                await NotificacionesService.listar()
            );

        } catch (e) {

            M(e.response?.data?.message || e.message);

        } finally {

            L(false);
        }

    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const pendientes = rows.filter(
        n => !n.leido
    ).length;

    async function marcarTodas() {

        if (busy) return;

        B(true);
        M('');

        try {

            const resultados =
                await NotificacionesService.leerTodas(rows);

            M(resultados.some(r => r.status === 'rejected')
                ? 'Algunas notificaciones no pudieron actualizarse.'
                : 'Todas las notificaciones fueron leídas.'
            );

            await cargar();

        } finally {

            B(false);
        }
    }

    async function abrir(n) {

        if (busy) return;

        B(true);

        try {

            if (!n.leido) {
                await NotificacionesService.leer(n.id);
            }

            if (user?.rol === 'cliente') {

                navigate('/mis-pedidos');

            } else if (
                user?.rol === 'admin' &&
                n.titulo === 'Comprobante recibido'
            ) {

                navigate('/panel/pagos');

            } else {

                navigate('/panel/pedidos');

            }

        } catch (e) {

            M(e.response?.data?.message || e.message);

        } finally {

            B(false);
        }
    }

    return (
        <>
            <div className="page-heading">

                <h1>
                    Notificaciones {' '}
                    <CBadge color="primary">
                        {pendientes}
                    </CBadge>
                </h1>

                <div className="d-flex flex-wrap gap-2">

                    <CButton
                        color="secondary"
                        disabled={loading || busy}
                        onClick={cargar}
                    >
                        Actualizar
                    </CButton>

                    <CButton
                        color="primary"
                        disabled={
                            busy || loading || !pendientes
                        }
                        onClick={marcarTodas}
                    >
                        Marcar todas leídas
                    </CButton>

                </div>

            </div>

            {message && <CAlert>{message}</CAlert>}

            {loading ? <CSpinner/> : (
                <>
                    {!rows.length && (
                        <p>No tienes notificaciones.</p>
                    )}

                    {rows.map(n => (

                        <CCard
                            key={n.id}
                            className="mb-2"
                        >
                            <CCardBody>

                                <strong>

                                    {!n.leido && '● '}

                                    {n.titulo}

                                </strong>

                                {' '}

                                {!n.leido && (
                                    <CBadge color="primary">
                                        Nueva
                                    </CBadge>
                                )}

                                <p className="mt-2">

                                    {n.detalle}

                                </p>

                                <p className="text-muted">

                                    {date(n.fecha)}

                                </p>

                                <CButton
                                    size="sm"
                                    color="secondary"
                                    disabled={busy}
                                    onClick={() => abrir(n)}
                                >
                                    Ver pedido
                                </CButton>

                            </CCardBody>
                        </CCard>

                    ))}
                </>
            )}
        </>
    );
}