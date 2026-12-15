import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { recoverApi, resetApi, errorMessage } from './AuthApi.service.js';
import { strength } from '../../shared/utils/Formato.js';
export default function Recuperacion() {
    const [email, E] = useState(''), [demo, D] = useState(false), [code, C] = useState(''), [password, P] = useState(''), [message, M] = useState(''), [done, S] = useState(false);
    return <Card className="auth-card"><Card.Body><h1>Recuperar contraseña</h1><Alert variant="warning">Si el backend usa MAIL_MODE=console, consulta el código en la terminal de NestJS. Si usa Brevo, revisa tu correo.</Alert>{message && <Alert>{message}</Alert>}<Form onSubmit={async (e) => {
            e.preventDefault();
            try {
                if (!demo) {
                    await recoverApi(email);
                    D(true);
                    M('Si la cuenta existe, se ha solicitado el código.');
                }
                else {
                    await resetApi(email, code, password);
                    S(true);
                    M('Contraseña actualizada.');
                }
            }
            catch (e) {
                M(errorMessage(e));
            }
        }}><Form.Label>Correo</Form.Label><Form.Control required type="email" value={email} readOnly={!!demo} onChange={e => E(e.target.value)}/>{demo && !done && <><p className="mt-3">Introduce el código de seis dígitos.</p><Form.Label>Código</Form.Label><Form.Control required value={code} onChange={e => C(e.target.value)}/><Form.Label>Nueva contraseña</Form.Label><Form.Control required type="password" value={password} onChange={e => P(e.target.value)}/><p>Fortaleza: {strength(password)}</p></>}{!done && <Button type="submit" className="mt-3">{demo ? 'Restablecer' : 'Solicitar código'}</Button>}</Form><div className="mt-3"><Link to="/login">Login cliente</Link> · <Link to="/personal/login">Login personal</Link></div></Card.Body></Card>;
}
