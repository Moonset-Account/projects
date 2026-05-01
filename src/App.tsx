import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ExpiryAlertPage from './pages/ExpiryAlertPage';
import WasteDashboardPage from './pages/WasteDashboardPage';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/expiry-alert" replace />} />
          <Route path="/expiry-alert" element={<ExpiryAlertPage />} />
          <Route path="/waste-dashboard" element={<WasteDashboardPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
