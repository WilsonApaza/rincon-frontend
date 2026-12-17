
import React from 'react';

import { CAlert } from '@coreui/react';

import Crud from '../../shared/components/Crud.component.jsx';

import { useAuth } from '../../context/Auth.context.jsx';

import { ProveedoresService } from './Proveedores.service.js';

export default function Proveedores() {

    const { user } = useAuth();

    const fields = [
        {
            key: 'nombre',
            label: 'Nombre',
            type: 'text',
            required: true,
            lettersOnly: true,
            maxLength: 150
        },
        {
            key: 'telefono',
            label: 'Teléfono',
            type: 'tel',
            required: false,
            numbersOnly: true,
            maxLength: 30
        },
        {
            key: 'correo',
            label: 'Correo',
            type: 'email',
            required: false
        }
    ];

    // Acceso exclusivo del administrador
    if (user?.rol !== 'admin') {

        return (

            <CAlert color="danger">
                No tienes permisos para acceder a este módulo.
            </CAlert>

        );
    }

    return (

        <Crud
            title="Proveedores"
            collection="proveedores"
            fields={fields}
            editable={true}
            servicio={ProveedoresService}
        />

    );
}
