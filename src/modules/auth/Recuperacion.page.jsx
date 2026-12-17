import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { recoverApi, resetApi, errorMessage } from './AuthApi.service.js';
import { strength } from '../../shared/utils/Formato.js';
export default function Recuperacion() {
    const [email, E] = useState(''), [demo, D] = useState(false), [code, C] = useState(''), [password, P] = useState(''), [message, M] = useState(''), [done, S] = useState(false);
    return <Card className="auth-card"><Card.Body><h1>Recuperar contraseña</h1>{message && <Alert>{message}</Alert>}<Form onSubmit={async (e) => {
            e.preventDefault();
            try {
                if (!demo) {
                    await recoverApi(email);
                    D(true);
                    M('Si la cuenta existe, se ha solicitado el código.');
                }
                else {
                    if (!/^\d{6}$/.test(code))
                        throw Error('El código debe contener exactamente 6 dígitos.');
                    if (strength(password) !== 'Fuerte')
                        throw Error('La contraseña debe tener 12 caracteres, mayúscula, minúscula, número y símbolo.');
                    await resetApi(email, code, password);
                    S(true);
                    M('Contraseña actualizada.');
                }
            }
            catch (e) {
                M(errorMessage(e));
            }
        }}><Form.Label>Correo</Form.Label><Form.Control required maxLength={254} type="email" value={email} readOnly={!!demo} onChange={e => E(e.target.value)}/>{demo && !done && <><p className="mt-3">Introduce el código de seis dígitos.</p><Form.Label>Código</Form.Label><Form.Control required type="text" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} value={code} onChange={e => C(e.target.value.replace(/\D/g, '').slice(0, 6))}/><Form.Label>Nueva contraseña</Form.Label><Form.Control required type="password" minLength={12} maxLength={128} value={password} onChange={e => P(e.target.value)}/><p>Fortaleza: {strength(password)}</p></>}{!done && <Button type="submit" className="mt-3">{demo ? 'Restablecer' : 'Solicitar código'}</Button>}</Form><div className="mt-3"><Link to="/login">Login cliente</Link> · <Link to="/personal/login">Login personal</Link></div></Card.Body></Card>;
}
