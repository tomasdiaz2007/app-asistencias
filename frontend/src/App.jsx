import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MarcarAsistenciaPage from './pages/MarcarAsistenciaPage';
import AdminPage from './pages/AdminPage';

function RutaProtegida({ children }) {
  const { usuario, cargando } = useAuth();
  if (cargando) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner spinner-lg spinner-primary" />
      </div>
    );
  }
  return usuario ? children : <Navigate to="/login" replace />;
}

function RutaAdmin({ children }) {
  const { usuario } = useAuth();
  return usuario?.rol === 'admin' ? children : <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  const { usuario } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={usuario ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/dashboard" element={<RutaProtegida><DashboardPage /></RutaProtegida>} />
      <Route path="/marcar" element={<RutaProtegida><MarcarAsistenciaPage /></RutaProtegida>} />
      <Route path="/admin" element={<RutaProtegida><RutaAdmin><AdminPage /></RutaAdmin></RutaProtegida>} />
      <Route path="*" element={<Navigate to={usuario ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
