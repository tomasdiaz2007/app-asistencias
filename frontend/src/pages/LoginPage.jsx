import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';

export default function LoginPage() {
  const [modo, setModo] = useState('login'); // login | registro
  const [form, setForm] = useState({ dni: '', nombre: '', apellido: '', email: '', password: '' });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');
    try {
      let data;
      if (modo === 'login') {
        data = await authService.login(form.email, form.password);
      } else {
        data = await authService.registro(form);
      }
      login(data.token, data.usuario);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <span className="logo-icon">📋</span>
          <h1 style={{ fontSize: '1.6rem' }}>
            Asistencia<span style={{ color: 'var(--color-primary)' }}>App</span>
          </h1>
          <p className="text-sm text-muted">Sistema de Control de Asistencias</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6" style={{ background: 'var(--color-surface-2)', padding: '4px', borderRadius: 'var(--radius-md)' }}>
          <button
            id="tab-login"
            className={`btn btn-sm ${modo === 'login' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ flex: 1, border: 'none' }}
            onClick={() => { setModo('login'); setError(''); }}
          >
            Iniciar Sesión
          </button>
          <button
            id="tab-registro"
            className={`btn btn-sm ${modo === 'registro' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ flex: 1, border: 'none' }}
            onClick={() => { setModo('registro'); setError(''); }}
          >
            Registrarse
          </button>
        </div>

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {modo === 'registro' && (
            <>
              <div className="input-group">
                <label htmlFor="dni">DNI</label>
                <input
                  id="dni"
                  name="dni"
                  className="input"
                  type="text"
                  placeholder="Ej: 40123456"
                  value={form.dni}
                  onChange={handleChange}
                  maxLength={8}
                  required
                />
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label htmlFor="nombre">Nombre</label>
                  <input
                    id="nombre"
                    name="nombre"
                    className="input"
                    type="text"
                    placeholder="Juan"
                    value={form.nombre}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="apellido">Apellido</label>
                  <input
                    id="apellido"
                    name="apellido"
                    className="input"
                    type="text"
                    placeholder="Pérez"
                    value={form.apellido}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </>
          )}

          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              className="input"
              type="email"
              placeholder="juan@ejemplo.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              name="password"
              className="input"
              type="password"
              placeholder={modo === 'registro' ? 'Mínimo 6 caracteres' : '••••••••'}
              value={form.password}
              onChange={handleChange}
              minLength={6}
              required
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>⚠️</span> {error}
            </div>
          )}

          <button
            id="btn-submit-auth"
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={cargando}
            style={{ marginTop: '0.5rem' }}
          >
            {cargando ? (
              <><div className="spinner" /> {modo === 'login' ? 'Iniciando sesión...' : 'Registrando...'}</>
            ) : (
              modo === 'login' ? '🔑 Iniciar Sesión' : '✨ Crear Cuenta'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="auth-footer">
          {modo === 'login' ? (
            <>¿No tenés cuenta? <button className="btn btn-ghost btn-sm" onClick={() => setModo('registro')}>Registrate</button></>
          ) : (
            <>¿Ya tenés cuenta? <button className="btn btn-ghost btn-sm" onClick={() => setModo('login')}>Iniciá sesión</button></>
          )}
        </div>

        {/* Demo hint */}
        <div className="alert alert-info mt-4" style={{ fontSize: '0.78rem' }}>
          <span>💡</span>
          <div>
            <strong>Demo:</strong> Registrate con cualquier email/contraseña.<br />
            Para ser admin, cambiá el rol desde MongoDB.
          </div>
        </div>
      </div>
    </div>
  );
}
