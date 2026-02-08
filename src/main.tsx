import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'sonner';
import App from './App.tsx';
import './index.css';
import './i18n/i18n'; // Initialize i18n

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <App />
                <Toaster position="top-right" richColors />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
);
