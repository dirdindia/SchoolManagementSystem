import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { AlertConfirmProvider } from './context/AlertConfirmContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AlertConfirmProvider>
      <App />
    </AlertConfirmProvider>
  </React.StrictMode>
);
