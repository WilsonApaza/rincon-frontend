
import React from 'react';

import Crud from '../../shared/components/Crud.component.jsx';

import { useAuth } from '../../context/Auth.context.jsx';

import { CategoriasService } from './Categorias.service.js';

export default function Categorias() {

    const { user } = useAuth();

    const fields = [
        {
            key: 'nombre',
            label: 'Nombre',
            type: 'text',
            required: true,
            maxLength: 150
        }
    ];

    return (

        <Crud
            title="Categorías"
            collection="categorias"
            fields={fields}
            editable={user?.rol === 'admin'}
            servicio={CategoriasService}
        />

    );
}
