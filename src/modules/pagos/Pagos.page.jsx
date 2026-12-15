import React, {
    useState, useEffect, useCallback
} from 'react';

import {
    CCard, CCardBody, CButton,
    CAlert, CSpinner, CBadge
} from '@coreui/react';

import { useAuth } from '../../context/Auth.context.jsx';
import { PagosService } from './Pagos.service.js';
import { money, date } from '../../shared/utils/Formato.js';

export default function Pagos() {

    const { user } = useAuth();

    const admin = user?.rol === 'admin';

    const [pagos, setPagos] = useState([]);
    const [message, M] = useState('');
    const [loading, L] = useState(true);
    const [busy, B] = useState(false);

    const cargar = useCallback(async () => {

        if (!admin) return;

        L(true);

        try {
            setPagos(await PagosService.listar());
        } catch (e) {
            M(e.response?.data?.message || e.message);
        } finally {
            L(false);
        }

    }, [admin]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    async function descargar(pago) {

        try {

            await PagosService.descargar(
                pago.id,
                pago.pedido?.numero || pago.id
            );

        } catch {
            M('No se pudo descargar el comprobante.');
        }
    }

    async function decidir(pago, aprobado) {

        if (!admin || busy) return;

        let motivo = '';

        if (aprobado) {

            if (!confirm(
                'Confirma únicamente si verificaste el ingreso ' +
                'en tu aplicación bancaria. ' +
                'En pruebas utiliza pedidos ficticios.'
            )) return;

        } else {

            motivo = prompt('Motivo del rechazo:');

            if (!motivo?.trim()) return;
        }

        B(true);
        M('');

        try {

            await PagosService.decidir(
                pago.id,
                aprobado,
                motivo
            );

            M(
                aprobado
                    ? 'Pago confirmado correctamente.'
                    : 'Pago rechazado. Reserva liberada.'
            );

            await cargar();

        } catch (e) {

            M(e.response?.data?.message || e.message);

        } finally {
            B(false);
        }
    }

    if (!admin) {
        return (
            <CAlert color="danger">
                Solo el administrador puede verificar pagos.
            </CAlert>
        );
    }

    return (
        <>
            <div className="page-heading">

                <h1>Verificación de pagos</h1>

                <CButton
                    color="secondary"
                    disabled={loading || busy}
                    onClick={cargar}
                >
                    Actualizar
                </CButton>

            </div>

            <CAlert color="warning">
                La verificación es manual. El sistema no consulta
                automáticamente ninguna entidad bancaria.
            </CAlert>

            {message && <CAlert>{message}</CAlert>}

            {loading ? <CSpinner/> : (
                <>
                    {!pagos.length && <p>No hay comprobantes.</p>}

                    {pagos.map(pago => (

                        <CCard className="mb-3" key={pago.id}>
                            <CCardBody>

                                <div className="page-heading">

                                    <h3>
                                        {pago.pedido?.numero || 'Pedido'}
                                    </h3>

                                    <CBadge color={
                                        pago.estado === 'Pago confirmado'
                                            ? 'success'
                                            : pago.estado === 'Rechazado'
                                                ? 'danger'
                                                : 'warning'
                                    }>
                                        {pago.estado}
                                    </CBadge>

                                </div>

                                <p>
                                    Cliente: {pago.pedido?.cliente}
                                </p>

                                <h4>
                                    {money(pago.pedido?.total || 0)}
                                </h4>

                                <p>Referencia: {pago.reference}</p>
                                <p>Recibido: {date(pago.fecha)}</p>

                                <CButton
                                    color="secondary"
                                    className="mb-3"
                                    onClick={() => descargar(pago)}
                                >
                                    Descargar comprobante
                                </CButton>

                                {pago.estado === 'Por verificar' && (
                                    <div className="d-flex flex-wrap gap-2">

                                        <CButton
                                            color="success"
                                            disabled={busy}
                                            onClick={() =>
                                                decidir(pago, true)
                                            }
                                        >
                                            Confirmar pago
                                        </CButton>

                                        <CButton
                                            color="danger"
                                            disabled={busy}
                                            onClick={() =>
                                                decidir(pago, false)
                                            }
                                        >
                                            Rechazar pago
                                        </CButton>

                                    </div>
                                )}

                                {pago.revision && (
                                    <div className="mt-3">
                                        <p>
                                            Revisado por: {pago.revision.usuario}
                                        </p>
                                        <p>
                                            {date(pago.revision.fecha)}
                                        </p>
                                        <p>{pago.revision.motivo}</p>
                                    </div>
                                )}

                            </CCardBody>
                        </CCard>

                    ))}
                </>
            )}
        </>
    );
}