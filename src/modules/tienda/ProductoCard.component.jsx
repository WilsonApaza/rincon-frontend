
import React from 'react';

import {
    Card,
    Button
} from 'react-bootstrap';

import { Link } from 'react-router-dom';

import { money } from '../../shared/utils/Formato.js';

export default function ProductCard({ product: p }) {

    const disponibles = (p.variantes || []).filter(
        v => v.activo && v.stock > 0
    );

    const tallas = [
        ...new Set(disponibles.map(v => v.talla))
    ];

    const imagenDefault = '/imagenes/prendas/polera.svg';

    return (

        <Card className="product-card h-100">

            <Link
                className="product-picture"
                to={`/producto/${p.id}`}
            >

                <Card.Img
                    variant="top"
                    src={p.imagen || imagenDefault}
                    alt={p.nombre}
                    loading="lazy"
                    onError={e => {

                        if (
                            e.currentTarget.getAttribute('src')
                            !== imagenDefault
                        ) {
                            e.currentTarget.src = imagenDefault;
                        }

                    }}
                />

                <span className="product-label">

                    {p.marca}

                </span>

                <span
                    className="product-arrow"
                    aria-hidden="true"
                >
                    ↗
                </span>

            </Link>

            <Card.Body className="d-flex flex-column">

                <small className="text-muted">

                    {p.categoria} · {p.publico}

                </small>

                <Card.Title>

                    {p.nombre}

                </Card.Title>

                <strong className="price">

                    {money(p.precio)}

                </strong>

                <div
                    className="size-preview"
                    aria-label="Tallas disponibles"
                >

                    {tallas.slice(0, 4).map(talla => (

                        <span key={talla}>

                            {talla}

                        </span>

                    ))}

                    {!tallas.length && (

                        <small>Agotado</small>

                    )}

                </div>

                <Button
                    as={Link}
                    to={`/producto/${p.id}`}
                    className="mt-auto"
                >

                    Ver producto →

                </Button>

            </Card.Body>

        </Card>

    );
}
