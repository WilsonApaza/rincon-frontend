import React from 'react';
import { Alert, Button } from 'react-bootstrap';
import { money } from '../../shared/utils/Formato.js';

export default function PagoQR({ total, qr }) {

    return (
        <section className="qr-box">

            <h3>Pago por QR</h3>
            <h4>{money(total)}</h4>

            {qr ? (
                <>
                    <img
                        className="qr-image"
                        src={qr}
                        alt="QR bancario de la tienda"
                    />

                    <Button
                        as="a"
                        href={qr}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="secondary"
                    >
                        Abrir QR bancario
                    </Button>

                    <p>
                        Verifica el titular y el importe
                        antes de transferir.
                    </p>
                </>
            ) : (
                <Alert variant="warning">
                    QR bancario no configurado.
                    No transfieras dinero.
                    Utiliza un comprobante ficticio
                    únicamente para las pruebas.
                </Alert>
            )}

            <p>
                El propietario verificará manualmente
                el ingreso antes de confirmar el pedido.
            </p>

        </section>
    );
}