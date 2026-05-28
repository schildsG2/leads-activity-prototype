import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { resetState } from './store';
import Layout from './components/Layout';
import LeadsActivity from './pages/LeadsActivity';
import LeadDetails from './pages/LeadDetails';

export default function App() {
  useEffect(() => {
    const handler = (e) => {
      if (e.shiftKey && e.key === 'R') {
        if (window.confirm('Reset all prototype data?')) {
          resetState();
          window.location.href = './leads';
        }
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  return (
    <div elv="">
      <Routes>
        <Route element={<Layout />}>
          <Route path="/leads" element={<LeadsActivity />} />
          <Route path="/leads/details/:uuid" element={<LeadDetails />} />
          <Route path="*" element={<Navigate to="/leads" replace />} />
        </Route>
      </Routes>
    </div>
  );
}
