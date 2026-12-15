import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginApi, errorMessage } from './AuthApi.service.js';
import Captcha from './Captcha.component.jsx';
import { useAuth } from '../../context/Auth.context.jsx';
export default function Login({ personal = false }) {
    const [email, E] = useState(''), [password, P] = useState(''), [token, T] = useState(''), [attempt, A] = useState(0), [error, S] = useState(''), [busy, B] = useState(false);
    const { enter } = useAuth();
    const nav = useNavigate(), location = useLocation();
    async function submit(e) {
        e.preventDefault();
        B(true);
        S('');
        try {
            if (!token) throw Error('Completa el CAPTCHA.');
            const session = await loginApi(email, password, personal, token);
            enter(session);
            nav(personal ? '/panel/dashboard' : location.state?.next || '/catalogo', { replace: true });
        }
        catch (e) {
            S(errorMessage(e));
            T('');
            A(n => n + 1);
        }
        finally {
            B(false);
        }
    }
    return <Card className="auth-card"><Card.Body><h1>{personal ? 'Acceso del personal' : 'Iniciar sesión'}</h1><p className="text-muted">{personal ? 'Administradores y vendedores' : 'Accede a tu cuenta para completar tu compra.'}</p>{error && <Alert variant="danger">{error}</Alert>}<Form onSubmit={submit}><Form.Group className="mb-3"><Form.Label>Correo</Form.Label><Form.Control type="email" required value={email} onChange={e => E(e.target.value)}/></Form.Group><Form.Group className="mb-3"><Form.Label>Contraseña</Form.Label><Form.Control type="password" required value={password} onChange={e => P(e.target.value)}/></Form.Group><Captcha key={attempt} action="login" onToken={T}/><Button className="w-100 mt-3" type="submit" disabled={busy || !token}>{busy ? 'Ingresando…' : 'Ingresar'}</Button></Form><div className="mt-3 d-flex flex-wrap gap-3"><Link to="/recuperar">Olvidé mi contraseña</Link>{!personal && <Link to="/registro" state={location.state}>Crear cuenta</Link>}<Link to="/">Volver a la tienda</Link></div><small className="d-block mt-3">Autenticación real con NestJS. Los módulos comerciales siguen en demostración.</small></Card.Body></Card>;
}
