
import React, { useState } from 'react';

import {
    Card,
    Alert,
    Form,
    Button,
    Row,
    Col
} from 'react-bootstrap';

import { Link } from 'react-router-dom';

import { useAuth } from '../../context/Auth.context.jsx';
import { UsuariosService } from '../usuarios/Usuarios.service.js';

export default function Perfil() {

    const { user, actualizarUsuario } = useAuth();

    const [nombre, setNombre] = useState(
        user?.nombre || ''
    );

    const [telefono, setTelefono] = useState(
        user?.telefono || ''
    );

    const [message, setMessage] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('info');
    const [busy, setBusy] = useState(false);

    async function guardar(e) {

        e.preventDefault();

        if (busy) return;

        setBusy(true);
        setMessage('');

        try {

            if (!nombre.trim()) {
                throw Error('Introduce tu nombre.');
            }

            const perfil =
                await UsuariosService.actualizarPerfil({
                    nombre: nombre.trim(),
                    telefono: telefono.trim() || null
                });

            actualizarUsuario(perfil);

            setNombre(perfil.nombre);
            setTelefono(perfil.telefono || '');

            setMessage(
                'Perfil actualizado correctamente.'
            );

            setTipoMensaje('success');

        } catch (error) {

            const mensaje = error.response?.data?.message;

            setMessage(
                Array.isArray(mensaje)
                    ? mensaje.join('. ')
                    : mensaje || error.message
            );

            setTipoMensaje('danger');

        } finally {

            setBusy(false);
        }
    }

    return (

        <Card>

            <Card.Body>

                <h1>Mi perfil</h1>

                <p className="text-muted">
                    Consulta y actualiza tus datos personales.
                </p>

                {message && (

                    <Alert variant={tipoMensaje}>
                        {message}
                    </Alert>

                )}

                <Form onSubmit={guardar}>

                    <Row className="g-3">

                        <Col md={6}>

                            <Form.Label>
                                Nombre completo
                            </Form.Label>

                            <Form.Control
                                required
                                maxLength={100}
                                disabled={busy}
                                value={nombre}
                                onChange={e =>
                                    setNombre(e.target.value)
                                }
                            />

                        </Col>

                        <Col md={6}>

                            <Form.Label>
                                Teléfono
                            </Form.Label>

                            <Form.Control
                                type="tel"
                                maxLength={30}
                                disabled={busy}
                                value={telefono}
                                onChange={e =>
                                    setTelefono(e.target.value)
                                }
                            />

                        </Col>

                        <Col md={12}>

                            <Form.Label>
                                Correo electrónico
                            </Form.Label>

                            <Form.Control
                                type="email"
                                value={user?.correo || ''}
                                readOnly
                            />

                            <Form.Text>
                                El correo electrónico no puede
                                modificarse desde este formulario.
                            </Form.Text>

                        </Col>

                    </Row>

                    <Button
                        type="submit"
                        variant="primary"
                        className="mt-3"
                        disabled={busy}
                    >
                        {busy
                            ? 'Guardando…'
                            : 'Guardar cambios'}
                    </Button>

                </Form>

                <hr/>

                <h5>Seguridad de la cuenta</h5>

                <Link to="/recuperar">
                    Cambiar contraseña mediante recuperación
                </Link>

            </Card.Body>

        </Card>

    );
}
