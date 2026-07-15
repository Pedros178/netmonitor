import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MetricsProvider } from './contexts/MetricsContext.jsx';
import { AlertsProvider } from './contexts/AlertsContext.jsx';
import Layout from './components/layout/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProcessesPage from './pages/ProcessesPage.jsx';
import NetworkPage from './pages/NetworkPage.jsx';
import DevicesPage from './pages/DevicesPage.jsx';
import AlertsPage from './pages/AlertsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <MetricsProvider>
        <AlertsProvider>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="processes" element={<ProcessesPage />} />
              <Route path="network" element={<NetworkPage />} />
              <Route path="devices" element={<DevicesPage />} />
              <Route path="alerts" element={<AlertsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </AlertsProvider>
      </MetricsProvider>
    </BrowserRouter>
  );
}
