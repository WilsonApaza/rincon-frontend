
import React, { useState } from 'react';

import {
    Row,
    Col,
    Form,
    Button,
    Alert,
    Spinner
} from 'react-bootstrap';

import { useSearchParams } from 'react-router-dom';

import ProductCard from './ProductoCard.component.jsx';
import { useCatalogo } from './Catalogo.hook.js';

export default function Catalogo() {

    const {
        productos,
        categorias,
        marcas,
        loading,
        error,
        cargar
    } = useCatalogo();

    const [params, setParams] = useSearchParams();

    const [query, Q] = useState('');
    const [size, S] = useState('');
    const [color, C] = useState('');
    const [max, M] = useState('');
    const [sort, O] = useState('');

    const filtros = [

        [
            'publico',
            'Para',
            ['Mujer', 'Hombre', 'Niños', 'Unisex']
        ],

        [
            'categoria',
            'Categoría',
            categorias.map(x => x.nombre)
        ],

        [
            'marca',
            'Marca',
            marcas.map(x => x.nombre)
        ]
    ];

    // Variantes disponibles

    const variantes = productos.flatMap(p =>
        (p.variantes || []).filter(v =>
            v.activo && v.stock > 0
        )
    );

    const tallas = [
        ...new Set(variantes.map(v => v.talla))
    ];

    const colores = [
        ...new Set(variantes.map(v => v.color))
    ];

    // Aplicar filtros

    let products = productos.filter(p => {

        const coincideBusqueda =
            [p.nombre, p.marca, p.categoria]
                .join(' ')
                .toLowerCase()
                .includes(query.trim().toLowerCase());

        const coincideFiltros = filtros.every(([key]) =>
            !params.get(key) ||
            p[key] === params.get(key)
        );

        const coincidePrecio =
            !max || p.precio <= Number(max);

        const disponible = (p.variantes || []).some(v =>

            v.activo &&
            v.stock > 0 &&
            (!size || v.talla === size) &&
            (!color || v.color === color)

        );

        return p.activo &&
            coincideBusqueda &&
            coincideFiltros &&
            coincidePrecio &&
            disponible;
    });

    // Ordenar por precio

    if (sort) {

        products.sort((a, b) =>

            sort === 'asc'
                ? a.precio - b.precio
                : b.precio - a.precio

        );
    }

    function cambiarFiltro(key, value) {

        const next = new URLSearchParams(params);

        if (value) {
            next.set(key, value);
        } else {
            next.delete(key);
        }

        setParams(next);
    }

    function limpiar() {

        setParams({});

        Q('');
        S('');
        C('');
        M('');
        O('');
    }

    return (

        <>

            <div className="catalog-banner">

                <small>EXPLORA LA COLECCIÓN</small>

                <h1>Encuentra tu próxima prenda</h1>

                <p>
                    Filtra por marca, talla, color y precio.
                </p>

            </div>

            <Row className="g-2 mb-4 catalog-filters">

                <Col xs={12} md={4}>

                    <Form.Control
                        placeholder="Buscar prenda o marca…"
                        value={query}
                        onChange={e => Q(e.target.value)}
                    />

                </Col>

                {filtros.map(([key, label, options]) => (

                    <Col xs={6} md={2} key={key}>

                        <Form.Select
                            aria-label={label}
                            value={params.get(key) || ''}
                            onChange={e =>
                                cambiarFiltro(key, e.target.value)
                            }
                        >

                            <option value="">
                                {label}: todos
                            </option>

                            {options.map(o => (

                                <option key={o} value={o}>
                                    {o}
                                </option>

                            ))}

                        </Form.Select>

                    </Col>

                ))}

                <Col xs={6} md={2}>

                    <Form.Select
                        aria-label="Talla"
                        value={size}
                        onChange={e => S(e.target.value)}
                    >

                        <option value="">Tallas</option>

                        {tallas.map(x => (

                            <option key={x}>{x}</option>

                        ))}

                    </Form.Select>

                </Col>

                <Col xs={6} md={3}>

                    <Form.Select
                        aria-label="Color"
                        value={color}
                        onChange={e => C(e.target.value)}
                    >

                        <option value="">Colores</option>

                        {colores.map(x => (

                            <option key={x}>{x}</option>

                        ))}

                    </Form.Select>

                </Col>

                <Col xs={6} md={3}>

                    <Form.Control
                        type="number"
                        min="0"
                        placeholder="Precio máximo (Bs)"
                        value={max}
                        onChange={e => M(e.target.value)}
                    />

                </Col>

                <Col xs={6} md={3}>

                    <Form.Select
                        aria-label="Ordenar"
                        value={sort}
                        onChange={e => O(e.target.value)}
                    >

                        <option value="">Ordenar</option>

                        <option value="asc">
                            Menor precio
                        </option>

                        <option value="desc">
                            Mayor precio
                        </option>

                    </Form.Select>

                </Col>

                <Col xs={12} md={3}>

                    <Button
                        variant="outline-secondary"
                        className="w-100"
                        onClick={limpiar}
                    >
                        Limpiar filtros
                    </Button>

                </Col>

            </Row>

            {loading ? (

                <div className="text-center py-5">

                    <Spinner animation="border"/>

                    <p>Cargando catálogo…</p>

                </div>

            ) : error ? (

                <Alert variant="danger">

                    {error}

                    <Button
                        className="ms-2"
                        size="sm"
                        onClick={cargar}
                    >
                        Reintentar
                    </Button>

                </Alert>

            ) : (

                <>

                    <p role="status">

                        {products.length} productos disponibles

                    </p>

                    {!products.length && (

                        <div className="empty-catalog">

                            No encontramos prendas con esos
                            filtros. Prueba otra búsqueda.

                        </div>

                    )}

                    <Row
                        xs={2}
                        md={3}
                        lg={4}
                        className="g-3"
                    >

                        {products.map(p => (

                            <Col key={p.id}>

                                <ProductCard product={p}/>

                            </Col>

                        ))}

                    </Row>

                </>

            )}

        </>

    );
}
