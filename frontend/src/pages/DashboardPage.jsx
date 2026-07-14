import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { asistenciaService } from '../services/api';
import Navbar from '../components/Navbar';
import AttendanceCard from '../components/AttendanceCard';

export default function DashboardPage() {
  const { usuario } = useAuth();
  const [asistencias, setAsistencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    asistenciaService.misAsistencias()
      .then((data) => setAsistencias(data.asistencias))
      .catch(() => setError('No se pudo cargar el historial. ¿El backend está corriendo?'))
      .finally(() => setCargando(false));
  }, []);

  // Calcular racha
  const totalAsistencias = asistencias.length;
  const hoy = new Date();
  const fechaHoy = `${String(hoy.getDate()).padStart(2, '0')}/${String(hoy.getMonth() + 1).padStart(2, '0')}/${hoy.getFullYear()}`;
  const marcadoHoy = asistencias.some((a) => a.fecha === fechaHoy);

  const metodosMas = asistencias.reduce((acc, a) => {
    acc[a.metodo] = (acc[a.metodo] || 0) + 1;
    return acc;
  }, {});
  const metodoFavorito = Object.entries(metodosMas).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  return (
    <>
      <Navbar />
      <main className="page-container">
        {/* Header */}
        <div className="page-header">
          <h1>
            ¡Hola, <span style={{ color: 'var(--color-primary)' }}>{usuario?.nombre}</span>! 👋
          </h1>
          <p>{usuario?.email} · <span className={`badge ${usuario?.rol === 'admin' ? 'badge-warning' : 'badge-primary'}`}>{usuario?.rol}</span></p>
        </div>

        {/* Stats */}
        <div className="grid-3 mb-6">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'var(--color-primary-dim)' }}>📊</div>
            <div className="stat-value" style={{ color: 'var(--color-primary)' }}>{totalAsistencias}</div>
            <div className="stat-label">Total asistencias</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: marcadoHoy ? 'rgba(16,185,129,0.15)' : 'var(--color-danger-dim)' }}>
              {marcadoHoy ? '✅' : '❌'}
            </div>
            <div className="stat-value" style={{ color: marcadoHoy ? 'var(--color-success)' : 'var(--color-danger)', fontSize: '1.4rem' }}>
              {marcadoHoy ? 'Sí' : 'No'}
            </div>
            <div className="stat-label">Asistencia hoy</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(139,92,246,0.15)' }}>⭐</div>
            <div className="stat-value" style={{ color: 'var(--color-secondary)', fontSize: '1.3rem' }}>{metodoFavorito}</div>
            <div className="stat-label">Método favorito</div>
          </div>
        </div>

        {/* CTA si no marcó hoy */}
        {!marcadoHoy && (
          <div className="card card-glow mb-6" style={{
            background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))',
            border: '1px solid rgba(59,130,246,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem'
          }}>
            <div>
              <h3 style={{ color: 'var(--color-text)' }}>⏰ Todavía no registraste asistencia hoy</h3>
              <p className="text-sm">Hacelo ahora antes de que sea tarde.</p>
            </div>
            <Link to="/marcar" id="btn-marcar-ahora" className="btn btn-primary btn-lg">
              ✅ Marcar Asistencia
            </Link>
          </div>
        )}

        {/* Historial */}
        <div>
          <h2 className="mb-4">📅 Historial de asistencias</h2>

          {cargando ? (
            <div className="flex justify-center" style={{ padding: '3rem' }}>
              <div className="spinner spinner-lg spinner-primary" />
            </div>
          ) : error ? (
            <div className="alert alert-error">{error}</div>
          ) : asistencias.length === 0 ? (
            <div className="card text-center" style={{ padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
              <h3>Sin registros aún</h3>
              <p className="text-sm mt-2">¡Marcá tu primera asistencia!</p>
              <Link to="/marcar" className="btn btn-primary mt-4" id="btn-primera-asistencia">
                Marcar ahora
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {asistencias.map((a) => (
                <AttendanceCard key={a._id} asistencia={a} />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
