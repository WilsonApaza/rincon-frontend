
import React from 'react';

import Crud from '../../shared/components/Crud.component.jsx';

import { useAuth } from '../../context/Auth.context.jsx';

import { MarcasService } from './Marcas.service.js';

export default function Marcas() {

    const { user } = useAuth();

    const fields = [
        {
            key: 'nombre',
            label: 'Marca',
            type: 'text',
            required: true,
            maxLength: 150
        }
    ];

    return (

        <Crud
            title="Marcas"
            collection="marcas"
            fields={fields}
            editable={user?.rol === 'admin'}
            servicio={MarcasService}
        />

    );
}
