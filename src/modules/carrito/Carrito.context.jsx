import React, {
    createContext,
    useContext,
    useState,
    useRef
} from 'react';

const Context = createContext(null);
const CART_KEY = 'rincon-cart';

function cargarCarrito() {

    try {

        const datos = JSON.parse(
            localStorage.getItem(CART_KEY)
        );

        if (!Array.isArray(datos)) return [];

        const items = new Map();

        for (const item of datos) {

            if (
                typeof item?.productId !== 'string' ||
                typeof item?.variantId !== 'string' ||
                !Number.isSafeInteger(item.quantity) ||
                item.quantity <= 0
            ) continue;

            const anterior = items.get(item.variantId);

            if (anterior) {

                const cantidad =
                    anterior.quantity + item.quantity;

                if (Number.isSafeInteger(cantidad)) {
                    anterior.quantity = cantidad;
                }

            } else {

                items.set(item.variantId, {
                    productId: item.productId,
                    variantId: item.variantId,
                    quantity: item.quantity
                });

            }
        }

        return [...items.values()];

    } catch {
        return [];
    }
}

export function CartProvider({ children }) {

    const [cart, setCart] = useState(cargarCarrito);

    const referencia = useRef(cart);

    function update(fn) {

        const next = fn(referencia.current);

        referencia.current = next;

        setCart(next);

        try {

            localStorage.setItem(
                CART_KEY,
                JSON.stringify(next)
            );

        } catch (error) {

            console.warn(
                'No se pudo almacenar el carrito.',
                error
            );
        }
    }

    // Agregar producto

    function add(product, variant, quantity) {

        if (
            !product?.activo ||
            !variant?.activo ||
            variant.productoId !== product.id
        ) {
            throw Error('Producto no disponible.');
        }

        if (
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            throw Error('Cantidad inválida.');
        }

        const anterior = referencia.current.find(
            x => x.variantId === variant.id
        );

        const nuevaCantidad =
            (anterior?.quantity || 0) + quantity;

        if (nuevaCantidad > variant.stock) {
            throw Error('No hay suficientes unidades.');
        }

        update(items => anterior

            ? items.map(x =>

                x.variantId === variant.id

                    ? {
                        ...x,
                        quantity: nuevaCantidad
                    }

                    : x

            )

            : [
                ...items,
                {
                    productId: product.id,
                    variantId: variant.id,
                    quantity
                }
            ]
        );
    }

    // Modificar cantidad

    function change(id, quantity, stock) {

        if (
            !Number.isInteger(quantity) ||
            quantity < 0
        ) {
            throw Error('Cantidad inválida.');
        }

        if (
            quantity > 0 &&
            stock !== undefined &&
            quantity > stock
        ) {
            throw Error('Stock insuficiente.');
        }

        update(items =>

            items.map(x =>

                x.variantId === id

                    ? { ...x, quantity }

                    : x

            ).filter(x => x.quantity > 0)

        );
    }

    // Eliminar producto

    function remove(id) {

        update(items =>
            items.filter(x => x.variantId !== id)
        );
    }

    // Vaciar carrito

    function clear() {
        update(() => []);
    }

    return (

        <Context.Provider value={{
            cart,
            add,
            change,
            remove,
            clear
        }}>

            {children}

        </Context.Provider>

    );
}

export const useCart = () => useContext(Context);