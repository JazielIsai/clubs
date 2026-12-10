import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

import 'flexlayout-react/style/light.css';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle';

// Estilos de la librería de tablas y, al final, el tema propio que ajusta ambos.
import '@isai_dev/data_table_lib/style.css';
// Tema visual propio: va después de Bootstrap para poder sobrescribirlo.
import './styles/theme.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
