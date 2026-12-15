import { useState, useEffect, useCallback } from 'react';
import { CatalogoService } from './Catalogo.service.js';

export function useCatalogo() {

    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [marcas, setMarcas] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const cargar = useCallback(async () => {

        setLoading(true);
        setError('');

        try {

            const [p, c, m] = await Promise.all([
                CatalogoService.listar(),
                CatalogoService.categorias(),
                CatalogoService.marcas()
            ]);

            setProductos(p);
            setCategorias(c);
            setMarcas(m);

        } catch (e) {

            const mensaje = e.response?.data?.message;

            setError(
                Array.isArray(mensaje)
                    ? mensaje.join('. ')
                    : mensaje || 'No se pudo cargar el catálogo.'
            );

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    return {
        productos,
        categorias,
        marcas,
        loading,
        error,
        cargar
    };
}