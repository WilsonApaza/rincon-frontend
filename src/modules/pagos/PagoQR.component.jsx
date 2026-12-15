
import React from 'react';
import { Alert, Button } from 'react-bootstrap';
import { money } from '../../shared/utils/Formato.js';

export default function PagoQR({ total, qr = '/qr-pago.jpg' }) {
    return (
        <section className="qr-box">

            <h3>Pago mediante Yape</h3>

            <h4>{money(total)}</h4>

            <div className="text-center my-3">
                <img
                    className="qr-image img-fluid"
                    src={qr}
                    alt="Código QR de pago Yape"
                    style={{
                        maxWidth: '350px',
                        width: '100%',
                        height: 'auto',
                        objectFit: 'contain'
                    }}
                />
            </div>

            <Button
                as="a"
                href={qr}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline-primary"
                className="w-100"
            >
                Ampliar código QR
            </Button>

            <Alert variant="info" className="mt-3">
                Escanea el QR desde tu aplicación bancaria.
                Verifica el titular y realiza el pago por el
                importe indicado.
            </Alert>

            <p className="text-muted">
                Titular: Wilson Apaza Choque.
                El pago será verificado manualmente.
            </p>

        </section>
    );
}
