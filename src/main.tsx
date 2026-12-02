import { createRoot } from 'react-dom/client';
import '@fontsource/press-start-2p/400.css';
import '@fontsource/vt323/400.css';
import './styles/global.css';
import { App } from './App';
import { AppStoreProvider } from './hooks/useAppStore';

// Sem React.StrictMode de propósito: o Phaser não deve ser criado/destruído
// duas vezes na montagem em desenvolvimento.
createRoot(document.getElementById('root')!).render(
  <AppStoreProvider>
    <App />
  </AppStoreProvider>,
);
