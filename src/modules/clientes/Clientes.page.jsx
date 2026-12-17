
import React from 'react';
import { CAlert, CBadge } from '@coreui/react';

import Crud from '../../shared/components/Crud.component.jsx';
import { useAuth } from '../../context/Auth.context.jsx';
import { ClientesService } from './Clientes.service.js';

export default function Clientes() {

    const { user } = useAuth();

    const autorizado =
        user?.rol === 'admin' ||
        user?.rol === 'vendedor';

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

    if (!autorizado) {

        return (
            <CAlert color="danger">
                No tienes permisos para gestionar clientes.
            </CAlert>
        );
    }

    return (

        <>

            <CAlert color="info">
                Los clientes vinculados a una cuenta pueden
                actualizar sus datos desde Mi perfil.
            </CAlert>

            <Crud
                title="Clientes"
                collection="clientes"
                fields={fields}
                editable={autorizado}
                servicio={ClientesService}
                permiteEditarRegistro={r => !r.usuarioId}
                extraColumns={[
                    {
                        key: 'tipo',
                        label: 'Tipo de cliente',

                        render: r => (

                            <CBadge color={
                                r.usuarioId ? 'info' : 'secondary'
                            }>

                                {r.usuarioId
                                    ? 'Cuenta registrada'
                                    : 'Cliente manual'}

                            </CBadge>

                        )
                    }
                ]}
            />

        </>

    );
}
