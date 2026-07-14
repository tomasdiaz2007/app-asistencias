import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        <span style={{ fontSize: '1.5rem' }}>📋</span>
        Asistencia<span className="brand-dot">App</span>
      </Link>

      <div className="navbar-actions">
        {/* Links de navegación */}
        <Link
          to="/dashboard"
          className={`btn btn-sm ${isActive('/dashboard') ? 'btn-primary' : 'btn-ghost'}`}
          id="nav-dashboard"
        >
          🏠 Dashboard
        </Link>
        <Link
          to="/marcar"
          className={`btn btn-sm ${isActive('/marcar') ? 'btn-primary' : 'btn-ghost'}`}
          id="nav-marcar"
        >
          ✅ Marcar
        </Link>
        {usuario?.rol === 'admin' && (
          <Link
            to="/admin"
            className={`btn btn-sm ${isActive('/admin') ? 'btn-primary' : 'btn-ghost'}`}
            id="nav-admin"
          >
            ⚙️ Admin
          </Link>
        )}

        {/* Info usuario + logout */}
        <div className="flex items-center gap-3" style={{ marginLeft: '0.5rem', paddingLeft: '0.75rem', borderLeft: '1px solid var(--color-border)' }}>
          <div className="flex flex-col" style={{ lineHeight: 1.3 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-text)' }}>
              {usuario?.nombre}
            </span>
            <span className="text-xs text-muted">{usuario?.rol}</span>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-sm btn-ghost"
            id="btn-logout"
            title="Cerrar sesión"
          >
            🚪
          </button>
        </div>
      </div>
    </nav>
  );
}
