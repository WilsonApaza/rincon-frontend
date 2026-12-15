import { useState, useEffect, useCallback } from 'react';
import { PedidosApi } from './PedidosApi.service.js';

export function usePedidos() {

    const [pedidos, setPedidos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const cargar = useCallback(async () => {

        setLoading(true);
        setError('');

        try {
            setPedidos(await PedidosApi.listar());
        } catch (e) {
            setError(
                e.response?.data?.message ||
                'No se pudieron cargar los pedidos.'
            );
        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    return { pedidos, loading, error, cargar };
}