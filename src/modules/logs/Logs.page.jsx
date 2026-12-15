import React, {
    useState, useEffect, useCallback
} from 'react';

import {
    CCard, CCardBody, CFormInput,
    CFormSelect, CButton, CAlert,
    CSpinner, CRow, CCol
} from '@coreui/react';

import Table from '../../shared/components/Tabla.component.jsx';
import { useAuth } from '../../context/Auth.context.jsx';
import { LogsService } from './Logs.service.js';

export default function Logs() {

    const { user } = useAuth();
    const admin = user?.rol === 'admin';

    const [logs, setLogs] = useState([]);
    const [search, S] = useState('');
    const [evento, E] = useState('');
    const [error, setError] = useState('');
    const [loading, L] = useState(true);

    const cargar = useCallback(async () => {

        if (!admin) return;

        L(true);
        setError('');

        try {

            setLogs(await LogsService.listar());

        } catch (e) {

            setError(
                e.response?.data?.message || e.message
            );

        } finally {

            L(false);
        }

    }, [admin]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const eventos = [
        ...new Set(logs.map(l => l.evento))
    ];

    const rows = logs.filter(l =>

        `${l.correo} ${l.evento} ${l.ip} ${l.navegador}`
            .toLowerCase()
            .includes(search.toLowerCase()) &&

        (!evento || l.evento === evento)
    );

    const columns = [
        {
            key: 'correo',
            label: 'Usuario'
        },
        {
            key: 'evento',
            label: 'Evento'
        },
        {
            key: 'ip',
            label: 'IP'
        },
        {
            key: 'navegador',
            label: 'Navegador'
        },
        {
            key: 'fecha',
            label: 'Fecha y hora',
            render: r =>
                new Date(r.fecha).toLocaleString('es-BO', {
                    timeZone: 'America/La_Paz'
                })
        }
    ];

    if (!admin) {
        return (
            <CAlert color="danger">
                No tienes permisos para consultar la bitácora.
            </CAlert>
        );
    }

    return (
        <>
            <div className="page-heading">

                <h1>Bitácora de eventos</h1>

                <CButton
                    color="secondary"
                    disabled={loading}
                    onClick={cargar}
                >
                    Actualizar
                </CButton>

            </div>

            <p>
                Auditoría de accesos y eventos registrados
                por NestJS. Últimos 500 registros.
            </p>

            {error && (
                <CAlert color="danger">
                    {error}
                </CAlert>
            )}

            <CCard>
                <CCardBody>

                    <CRow className="g-3 mb-3">

                        <CCol md={8}>

                            <CFormInput
                                placeholder="Buscar usuario, evento, IP o navegador"
                                value={search}
                                onChange={e => S(e.target.value)}
                            />

                        </CCol>

                        <CCol md={4}>

                            <CFormSelect
                                value={evento}
                                onChange={e => E(e.target.value)}
                            >
                                <option value="">
                                    Todos los eventos
                                </option>

                                {eventos.map(x => (
                                    <option key={x}>{x}</option>
                                ))}

                            </CFormSelect>

                        </CCol>

                    </CRow>

                    <p>Registros encontrados: {rows.length}</p>

                    {loading ? (

                        <CSpinner color="primary"/>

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