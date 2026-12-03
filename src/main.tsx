import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Registra el Service Worker de la PWA con actualización automática
registerSW({immediate: true});

createRoot(document.getElementById('root')!).render(<App />);
