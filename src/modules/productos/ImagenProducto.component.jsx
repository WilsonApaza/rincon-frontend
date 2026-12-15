
import React, {
    useRef,
    useState,
    useEffect
} from 'react';

import {
    CButton,
    CFormLabel,
    CAlert
} from '@coreui/react';

export default function ImagenProducto({
    imagen,
    archivo,
    onChange,
    disabled = false
}) {

    const galeria = useRef(null);
    const camara = useRef(null);

    const [preview, setPreview] = useState('');
    const [error, setError] = useState('');

    // Vista previa del archivo seleccionado
    useEffect(() => {

        if (!archivo) {
            setPreview('');
            return;
        }

        const url = URL.createObjectURL(archivo);

        setPreview(url);

        return () => URL.revokeObjectURL(url);

    }, [archivo]);

    function seleccionar(e) {

        const file = e.target.files?.[0];

        e.target.value = '';

        if (!file) return;

        setError('');

        const formatos = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!formatos.includes(file.type)) {
            setError('Selecciona una imagen JPG, PNG o WEBP.');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('La imagen no puede superar los 5 MB.');
            return;
        }

        onChange(file);
    }

    const fuente = preview || imagen;

    return (

        <div>

            <CFormLabel>
                Fotografía del producto (opcional)
            </CFormLabel>

            {error && (
                <CAlert color="danger">
                    {error}
                </CAlert>
            )}

            {fuente && (

                <div className="mb-3">

                    <img
                        src={fuente}
                        alt="Fotografía del producto"
                        className="img-fluid rounded border"
                        style={{
                            width: '100%',
                            maxWidth: '240px',
                            height: '200px',
                            objectFit: 'contain'
                        }}
                    />

                </div>

            )}

            {/* Seleccionar desde la galería */}

            <input
                ref={galeria}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                disabled={disabled}
                onChange={seleccionar}
            />

            {/* Tomar fotografía desde la cámara */}

            <input
                ref={camara}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                disabled={disabled}
                onChange={seleccionar}
            />

            <div className="d-flex flex-wrap gap-2">

                <CButton
                    type="button"
                    color="primary"
                    variant="outline"
                    disabled={disabled}
                    onClick={() => galeria.current?.click()}
                >
                    Seleccionar imagen
                </CButton>

                <CButton
                    type="button"
                    color="secondary"
                    disabled={disabled}
                    onClick={() => camara.current?.click()}
                >
                    Tomar fotografía
                </CButton>

                {archivo && (

                    <CButton
                        type="button"
                        color="danger"
                        variant="outline"
                        disabled={disabled}
                        onClick={() => {
                            onChange(null);
                            setError('');
                        }}
                    >
                        Quitar selección
                    </CButton>

                )}

            </div>

            <small className="text-muted">
                JPG, PNG o WEBP. Máximo 5 MB.
            </small>

        </div>

    );
}
