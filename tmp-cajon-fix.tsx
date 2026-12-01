import { createRoot } from 'react-dom/client';
import './src/index.css';
import './src/estilos/cuerda.css';
import './src/estilos/juegos.css';
import { I18nProvider } from './src/i18n';
import { AlCajon } from './src/components/juegos/AlCajon';
const q = new URLSearchParams(location.search).get('clase');
const clase = q ? JSON.parse(q) : null;
createRoot(document.getElementById('root')!).render(<I18nProvider><AlCajon clase={clase} onClose={() => {}} /></I18nProvider>);
