import {
    useState,
    useEffect,
    useCallback,
    useMemo
} from 'react';

import { useCart } from './Carrito.context.jsx';
import { CatalogoService } from '../tienda/Catalogo.service.js';

export function useCarrito() {

    const { cart } = useCart();

    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const cargar = useCallback(async () => {

        setLoading(true);
        setError('');

        try {

            const datos = await CatalogoService.listar();

            setProductos(datos);

        } catch (e) {

            const mensaje = e.response?.data?.message;

            setError(
                Array.isArray(mensaje)
                    ? mensaje.join('. ')
                    : mensaje ||
                        'No se pudo actualizar el carrito.'
            );

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {

        cargar();

    }, [cargar]);

    // Relacionar carrito con productos reales

    const lines = useMemo(() => {

        return cart.map(item => {

            const p = productos.find(x =>

                x.id === item.productId &&
                x.activo

            );

            const v = p?.variantes.find(x =>

                x.id === item.variantId &&
                x.activo

            );

            const precioCentavos = p

                ? Math.round(p.precio * 100)

                : 0;

            const totalCentavos = v

                ? precioCentavos * item.quantity

                : 0;

            const disponible = Boolean(

                p &&
                v &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0 &&
                item.quantity <= v.stock

            );

            return {
                ...item,
                p,
                v,
                disponible,
                precio: precioCentavos / 100,
                totalCentavos,
                total: totalCentavos / 100
            };

        });

    }, [cart, productos]);

    const subtotalCentavos = lines.reduce(

        (suma, linea) =>
            suma + linea.totalCentavos,

        0

    );

    const subtotal = subtotalCentavos / 100;

    const valid =

        !loading &&
        !error &&
        lines.length > 0 &&
        lines.every(l => l.disponible);

    return {
        lines,
        subtotal,
        subtotalCentavos,
        valid,
        loading,
        error,
        cargar
    };
}