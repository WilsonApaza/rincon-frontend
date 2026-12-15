import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { registerApi, errorMessage } from './AuthApi.service.js';
import Captcha from './Captcha.component.jsx';
import { strength } from '../../shared/utils/Formato.js';
export default function Registro() {
    const [form, F] = useState({ nombre: '', correo: '', telefono: '', password: '' }), [error, E] = useState(''), [busy, B] = useState(false);
    const [token, T] = useState(''), [attempt, A] = useState(0);
    const nav = useNavigate(), loc = useLocation();
    async function submit(e) {
        e.preventDefault();
        B(true);
        E('');
        try {
            if (!form.nombre.trim() || !/^\d{8,15}$/.test(form.telefono))
                throw Error('Revisa nombre y teléfono.');
            if (!token) throw Error('Completa el CAPTCHA.');
            await registerApi(form, token);
            nav('/login', { state: loc.state });
        }
        catch (e) {
            E(errorMessage(e));
            T('');
            A(n => n + 1);
        }
        finally {
            B(false);
        }
    }
    return <Card className="auth-card"><Card.Body><h1>Crear cuenta</h1>{error && <Alert variant="danger">{error}</Alert>}<Form onSubmit={submit}>{[['nombre', 'Nombre completo', 'text'], ['correo', 'Correo', 'email'], ['telefono', 'Teléfono', 'tel'], ['password', 'Contraseña', 'password']].map(([key, label, type]) => <Form.Group key={key} className="mb-3"><Form.Label>{label}</Form.Label><Form.Control required type={type} value={form[key]} onChange={e => F({ ...form, [key]: e.target.value })}/></Form.Group>)}<p>Fortaleza: <strong>{strength(form.password)}</strong></p><small>12 caracteres, mayúscula, minúscula, número y símbolo.</small><Captcha key={attempt} action="registro" onToken={T}/><Button disabled={busy || !token} type="submit" className="w-100 mt-3">Registrarme</Button></Form><Link to="/login" state={loc.state}>Ya tengo cuenta</Link></Card.Body></Card>;
}
