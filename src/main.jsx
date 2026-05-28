import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/theme-vars.css';
import './styles/elevate.css';
import './styles/vendor-shell.css';
import './styles/leads.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename="/leads-activity-prototype">
      <App />
    </BrowserRouter>
  </StrictMode>
);
