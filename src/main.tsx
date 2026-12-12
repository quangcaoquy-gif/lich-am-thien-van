import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ThemeProvider } from './hooks/useTheme.tsx';
import { syncDueWebReminders } from './services/nativeBridge.ts';
import './index.css';

if (import.meta.env.PROD) {
  registerSW({ immediate: true });
}

void syncDueWebReminders();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
);
