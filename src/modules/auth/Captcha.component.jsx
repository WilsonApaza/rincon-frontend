import React, { useState } from 'react';
import { Turnstile } from '@marsidev/react-turnstile';
import { Alert, Button } from 'react-bootstrap';

export default function Captcha({ action, onToken }) {
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState('');
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
    if (!siteKey) return <Alert variant="danger">Configura VITE_TURNSTILE_SITE_KEY en el archivo .env.</Alert>;
    function retry() {
        onToken('');
        setError('');
        setAttempt(n => n + 1);
    }
    return <div className="my-3">
        <Turnstile key={attempt} siteKey={siteKey}
            options={{ action, theme: 'light', language: 'es', size: 'flexible' }}
            onSuccess={token => { setError(''); onToken(token); }}
            onExpire={() => { onToken(''); setError('La verificación venció.'); }}
            onError={() => { onToken(''); setError('No se pudo verificar el CAPTCHA.'); }} />
        {error && <div role="alert" className="mt-2">{error} <Button size="sm" type="button" variant="outline-secondary" onClick={retry}>Reintentar</Button></div>}
    </div>;
}
