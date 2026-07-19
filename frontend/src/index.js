import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { BrowserRouter } from 'react-router-dom';

const root = ReactDOM.createRoot(document.getElementById('root'));

// Suppress specific React Router future-flag warnings in development console
if (process.env.NODE_ENV !== 'production') {
  const _origWarn = console.warn.bind(console);
  console.warn = (...args) => {
    try {
      const msg = args[0] && args[0].toString();
      if (msg && msg.includes('React Router Future Flag Warning')) return;
    } catch (e) {
      // ignore
    }
    _origWarn(...args);
  };
}

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
