import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LocaleProvider } from './context/LocaleContext';
import { CookieProvider } from './context/CookieContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { StoreDataProvider } from './context/StoreDataContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <LocaleProvider>
        <CookieProvider>
          <ToastProvider>
            <AuthProvider>
              <StoreDataProvider>
                <App />
              </StoreDataProvider>
            </AuthProvider>
          </ToastProvider>
        </CookieProvider>
      </LocaleProvider>
    </ErrorBoundary>
  </StrictMode>
);
