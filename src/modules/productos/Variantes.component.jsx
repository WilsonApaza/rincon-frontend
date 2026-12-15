
import React from 'react';

import {
    CButton,
    CFormInput,
    CFormLabel,
    CRow,
    CCol
} from '@coreui/react';

let secuencia = 0;

export default function Variantes({
    variantes,
    onChange,
    disabled = false,
    admin = false
}) {

    function agregar() {

        onChange([
            ...variantes,
            {
                temporalId: `nueva-${++secuencia}`,
                sku: '',
                talla: '',
                color: '',
                stock: 0,
                activo: true
            }
        ]);
    }

    function modificar(indice, campo, valor) {

        onChange(
            variantes.map((v, i) =>
                i === indice
                    ? { ...v, [campo]: valor }
                    : v
            )
        );
    }

    function quitar(indice) {

        onChange(
            variantes.filter((_, i) => i !== indice)
        );
    }

    const campos = [
        { key: 'sku', label: 'SKU', max: 80 },
        { key: 'talla', label: 'Talla', max: 30 },
        { key: 'color', label: 'Color', max: 50 },
        { key: 'stock', label: 'Stock inicial' }
    ];

    return (

        <div className="mt-4">

            <div className="page-heading">

                <h3>Variantes</h3>

                <CButton
                    type="button"
                    color="secondary"
                    disabled={disabled}
                    onClick={agregar}
                >
                    + Variante
                </CButton>

            </div>

            {variantes.map((v, i) => (

                <div
                    key={v.id || v.temporalId}
                    className="border rounded p-3 mb-3"
                >

                    <CRow className="g-2">

                        {campos.map(campo => (

                            <CCol
                                xs={6}
                                md={3}
                                key={campo.key}
                            >

                                <CFormLabel>
                                    {campo.label}
                                </CFormLabel>

                                <CFormInput
                                    required
                                    type={campo.key === 'stock'
                                        ? 'number'
                                        : 'text'}
                                    min={campo.key === 'stock'
                                        ? 0
                                        : undefined}
                                    step={campo.key === 'stock'
                                        ? 1
                                        : undefined}
                                    maxLength={campo.max}
                                    disabled={disabled}
                                    readOnly={
                                        campo.key === 'stock'
                                        && Boolean(v.id)
                                    }
                                    value={v[campo.key] ?? ''}
                                    onChange={e => modificar(
                                        i,
                                        campo.key,
                                        e.target.value
                                    )}
                                />

                            </CCol>

                        ))}

                    </CRow>

                    <div className="mt-2">

                        {!v.id && (

                            <CButton
                                type="button"
                                color="danger"
                                size="sm"
                                disabled={disabled}
                                onClick={() => quitar(i)}
                            >
                                Quitar variante
                            </CButton>

                        )}

                        {v.id && admin && (

                            <CButton
                                type="button"
                                size="sm"
                                color={v.activo
                                    ? 'danger'
                                    : 'success'}
                                disabled={disabled}
                                onClick={() => modificar(
                                    i,
                                    'activo',
                                    !v.activo
                                )}
                            >
                                {v.activo
                                    ? 'Desactivar variante'
                                    : 'Reactivar variante'}
                            </CButton>

                        )}

                        <small className="ms-3 text-muted">
                            {v.activo ? 'Activa' : 'Inactiva'}
                        </small>

                    </div>

                </div>

            ))}

            <p className="text-muted">
                Las existencias de variantes guardadas
                se modifican desde Inventario.
            </p>

        </div>

    );
}
