import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/Auth.context.jsx';
import { CartProvider } from './modules/carrito/Carrito.context.jsx';
import AppRoutes from './routes/App.routes.jsx';

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CartProvider>
                    <AppRoutes />
                </CartProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}