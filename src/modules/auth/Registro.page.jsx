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
            if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?: [A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/.test(form.nombre.trim()))
                throw Error('El nombre solo puede contener letras y espacios.');
            if (form.nombre.trim().length < 2)
                throw Error('El nombre debe tener al menos 2 caracteres.');
            if (!/^\d{8,15}$/.test(form.telefono))
                throw Error('El teléfono debe contener entre 8 y 15 dígitos.');
            if (strength(form.password) !== 'Fuerte')
                throw Error('La contraseña debe tener 12 caracteres, mayúscula, minúscula, número y símbolo.');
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
    return <Card className="auth-card"><Card.Body><h1>Crear cuenta</h1>{error && <Alert variant="danger">{error}</Alert>}<Form onSubmit={submit}>
        <Form.Group className="mb-3"><Form.Label>Nombre completo</Form.Label><Form.Control required minLength={2} maxLength={100} type="text" pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?: [A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*" value={form.nombre} onChange={e => F({ ...form, nombre: e.target.value.replace(/[0-9]/g, '') })}/></Form.Group>
        <Form.Group className="mb-3"><Form.Label>Correo</Form.Label><Form.Control required maxLength={254} type="email" value={form.correo} onChange={e => F({ ...form, correo: e.target.value.replace(/\s/g, '') })}/></Form.Group>
        <Form.Group className="mb-3"><Form.Label>Teléfono</Form.Label><Form.Control required minLength={8} maxLength={15} type="tel" inputMode="numeric" pattern="[0-9]{8,15}" value={form.telefono} onChange={e => F({ ...form, telefono: e.target.value.replace(/\D/g, '') })}/></Form.Group>
        <Form.Group className="mb-3"><Form.Label>Contraseña</Form.Label><Form.Control required minLength={12} maxLength={128} type="password" value={form.password} onChange={e => F({ ...form, password: e.target.value })}/></Form.Group>
        <p>Fortaleza: <strong>{strength(form.password)}</strong></p><small>12 caracteres, mayúscula, minúscula, número y símbolo.</small><Captcha key={attempt} action="registro" onToken={T}/><Button disabled={busy || !token} type="submit" className="w-100 mt-3">Registrarme</Button></Form><Link to="/login" state={loc.state}>Ya tengo cuenta</Link></Card.Body></Card>;
}
