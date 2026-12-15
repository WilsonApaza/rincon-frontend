
import React from 'react';

import {
    Row,
    Col,
    Button,
    Carousel,
    Spinner,
    Alert
} from 'react-bootstrap';

import { Link } from 'react-router-dom';

import ProductCard from './ProductoCard.component.jsx';
import { useCatalogo } from './Catalogo.hook.js';
import { system } from '../../config/Sistema.config.js';

const collections = [

    {
        title: system.slogan,
        subtitle: 'Todas las marcas. Todos los estilos.',
        image: 'coleccion',
        url: '/catalogo',
        tag: 'DESCUBRE TU ESTILO'
    },

    {
        title: 'Tu día, tu estilo',
        subtitle: 'Prendas cómodas para cada aventura.',
        image: 'sudadera',
        url: '/catalogo?publico=Unisex',
        tag: 'MODA URBANA'
    },

    {
        title: 'Detalles que destacan',
        subtitle: 'Encuentra una prenda para cada ocasión.',
        image: 'vestido',
        url: '/catalogo?publico=Mujer',
        tag: 'INSPIRACIÓN'
    }
];

const categories = [
    ['Mujer', 'vestido'],
    ['Hombre', 'camisa'],
    ['Niños', 'polera'],
    ['Unisex', 'sudadera']
];

export default function Inicio() {

    const {
        productos,
        loading,
        error,
        cargar
    } = useCatalogo();

    return (

        <>

            <Carousel
                interval={null}
                className="collection-carousel"
                aria-label="Colecciones"
            >

                {collections.map(c => (

                    <Carousel.Item key={c.tag}>

                        <section className="hero">

                            <div className="hero-copy">

                                <small className="eyebrow">
                                    {c.tag} · LA PAZ
                                </small>

                                <h1>{c.title}</h1>

                                <p>{c.subtitle}</p>

                                <Button
                                    as={Link}
                                    to={c.url}
                                    size="lg"
                                >
                                    Explorar colección →
                                </Button>

                            </div>

                            <div className="hero-art">

                                <img
                                    src={`/imagenes/prendas/${c.image}.svg`}
                                    alt="Ilustración de la colección"
                                />

                            </div>

                        </section>

                    </Carousel.Item>

                ))}

            </Carousel>

            <div className="benefit-strip">
                <span>↗ Envíos a toda Bolivia</span>
                <span>▦ Pago mediante QR</span>
                <span>⌂ Retiro en La Paz</span>
            </div>

            <div className="section-heading">

                <small>ENCUENTRA TU FAVORITO</small>

                <h2>Estilos para todos</h2>

            </div>

            <div className="category-grid">

                {categories.map(([name, image]) => (

                    <Link
                        key={name}
                        className="category-tile"
                        to={`/catalogo?publico=${name}`}
                    >

                        <img
                            src={`/imagenes/prendas/${image}.svg`}
                            alt=""
                        />

                        <strong>
                            {name} <span>↗</span>
                        </strong>

                    </Link>

                ))}

            </div>

            <div className="page-heading section-heading">

                <div>

                    <small>EL RINCÓN DE LA ROPA</small>

                    <h2>Descubre nuestras prendas</h2>

                </div>

                <Link
                    className="catalog-link"
                    to="/catalogo"
                >
                    Ver catálogo completo →
                </Link>

            </div>

            {loading ? (

                <div className="text-center py-4">

                    <Spinner animation="border"/>

                    <p>Cargando prendas…</p>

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

                    {!productos.length && (

                        <Alert variant="info">
                            Próximamente tendremos nuevas prendas.
                        </Alert>

                    )}

                    <Row
                        xs={2}
                        md={3}
                        lg={4}
                        className="g-3 product-grid"
                    >

                        {productos.slice(0, 8).map(p => (

                            <Col key={p.id}>

                                <ProductCard product={p}/>

                            </Col>

                        ))}

                    </Row>

                </>

            )}

            <section className="closing-banner">

                <div>

                    <small>MODA SIN FRONTERAS</small>

                    <h2>Desde La Paz, para toda Bolivia.</h2>

                    <p>Elige tu próxima prenda favorita.</p>

                </div>

                <Button as={Link} to="/catalogo">

                    Seguir explorando →

                </Button>

            </section>

        </>

    );
}
