import React, { useEffect, useState } from 'react';
import { ConfiguracionService } from '../configuracion/Configuracion.service.js';

export default function Contacto() {

    const [config, setConfig] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        ConfiguracionService.obtener()
            .then(setConfig)
            .catch(() => {
                setError('No se pudo consultar los datos de contacto.');
            })
            .finally(() => setLoading(false));

    }, []);

    return (
        <article className="info-page">

            <h1>Contacto</h1>

            {loading && <p>Cargando información...</p>}

            {error && <p>{error}</p>}

            {config && (
                <>
                    <h3>Dirección de la tienda</h3>

                    <p>{config.direccion}</p>

                    <p>Realizamos envíos a toda Bolivia.</p>

                    <p>Número de contacto pendiente de configuración.</p>
                </>
            )}

        </article>
    );
}