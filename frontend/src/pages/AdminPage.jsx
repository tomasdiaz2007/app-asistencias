import { useState, useEffect } from 'react';
import { adminService, qrService } from '../services/api';
import Navbar from '../components/Navbar';

const METODO_BADGE = {
  QR:     'badge-primary',
  FaceID: 'badge-purple',
  Huella: 'badge-cyan',
  Manual: 'badge-warning',
};

export default function AdminPage() {
  const [asistencias, setAsistencias] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('asistencias'); // asistencias | usuarios | qr
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState({ dni: '', metodo: '' });

  // QR
  const [qrData, setQrData] = useState(null);
  const [qrTimer, setQrTimer] = useState(0);
  const [generandoQR, setGenerandoQR] = useState(false);

  useEffect(() => {
    Promise.all([
      adminService.asistencias(),
      adminService.usuarios(),
      adminService.estadisticas(),
    ])
      .then(([a, u, s]) => {
        setAsistencias(a.asistencias);
        setUsuarios(u.usuarios);
        setStats(s);
      })
      .catch(() => {})
      .finally(() => setCargando(false));
  }, []);

  const generarQR = async () => {
    setGenerandoQR(true);
    try {
      const data = await qrService.generar();
      setQrData(data);
      // Countdown timer
      let segundos = data.expiraEn || 300;
      setQrTimer(segundos);
      const interval = setInterval(() => {
        segundos -= 1;
        setQrTimer(segundos);
        if (segundos <= 0) {
          clearInterval(interval);
          setQrData(null);
        }
      }, 1000);
    } catch (err) {
      alert(err.response?.data?.error || 'Error al generar QR');
    } finally {
      setGenerandoQR(false);
    }
  };

  const asistenciasFiltradas = asistencias.filter((a) => {
    if (filtro.dni && !a.dni.includes(filtro.dni)) return false;
    if (filtro.metodo && a.metodo !== filtro.metodo) return false;
    return true;
  });

  const formatTimer = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <>
      <Navbar />
      <main className="page-container">
        <div className="page-header">
          <h1>⚙️ Panel de Administración</h1>
          <p>Gestión de usuarios, asistencias y generación de QR</p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid-4 mb-6">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--color-primary-dim)' }}>👥</div>
              <div className="stat-value" style={{ color: 'var(--color-primary)' }}>{stats.totalUsuarios}</div>
              <div className="stat-label">Usuarios</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>📊</div>
              <div className="stat-value" style={{ color: 'var(--color-success)' }}>{stats.totalAsistencias}</div>
              <div className="stat-label">Total asistencias</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>📅</div>
              <div className="stat-value" style={{ color: 'var(--color-warning)' }}>{stats.asistenciasHoy}</div>
              <div className="stat-label">Hoy</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(139,92,246,0.15)' }}>🏆</div>
              <div className="stat-value" style={{ color: 'var(--color-secondary)', fontSize: '1.1rem' }}>
                {stats.porMetodo?.[0]?._id || '—'}
              </div>
              <div className="stat-label">Método top</div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6" style={{ background: 'var(--color-surface-2)', padding: '4px', borderRadius: 'var(--radius-md)', width: 'fit-content' }}>
          {[
            { id: 'asistencias', label: '📋 Asistencias' },
            { id: 'usuarios',    label: '👥 Usuarios' },
            { id: 'qr',          label: '📱 Generar QR' },
          ].map((t) => (
            <button
              key={t.id}
              id={`tab-admin-${t.id}`}
              className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-ghost'}`}
              style={{ border: 'none' }}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {cargando ? (
          <div className="flex justify-center" style={{ padding: '3rem' }}>
            <div className="spinner spinner-lg spinner-primary" />
          </div>
        ) : (
          <>
            {/* ── Tab: Asistencias ── */}
            {tab === 'asistencias' && (
              <>
                {/* Filtros */}
                <div className="flex gap-3 mb-4" style={{ flexWrap: 'wrap' }}>
                  <input
                    id="filtro-dni"
                    className="input"
                    style={{ maxWidth: 200 }}
                    placeholder="Filtrar por DNI"
                    value={filtro.dni}
                    onChange={(e) => setFiltro((f) => ({ ...f, dni: e.target.value }))}
                  />
                  <select
                    id="filtro-metodo"
                    className="input"
                    style={{ maxWidth: 180 }}
                    value={filtro.metodo}
                    onChange={(e) => setFiltro((f) => ({ ...f, metodo: e.target.value }))}
                  >
                    <option value="">Todos los métodos</option>
                    <option value="QR">QR</option>
                    <option value="FaceID">Face ID</option>
                    <option value="Huella">Huella</option>
                    <option value="Manual">Manual</option>
                  </select>
                  <span className="badge badge-primary" style={{ alignSelf: 'center' }}>
                    {asistenciasFiltradas.length} registros
                  </span>
                </div>

                <div className="table-wrapper">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Nombre</th>
                        <th>DNI</th>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Método</th>
                        <th>Ubicación</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {asistenciasFiltradas.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>
                            Sin registros
                          </td>
                        </tr>
                      ) : (
                        asistenciasFiltradas.map((a) => (
                          <tr key={a._id}>
                            <td style={{ fontWeight: 600 }}>{a.nombre}</td>
                            <td className="font-mono text-sm">{a.dni}</td>
                            <td>{a.fecha}</td>
                            <td className="font-mono" style={{ color: 'var(--color-accent)' }}>{a.hora}</td>
                            <td>
                              <span className={`badge ${METODO_BADGE[a.metodo] || 'badge-primary'}`}>
                                {a.metodo}
                              </span>
                            </td>
                            <td className="text-xs text-muted">
                              {a.latitud?.toFixed(3)}, {a.longitud?.toFixed(3)}
                            </td>
                            <td>
                              <span className={`badge ${a.validado ? 'badge-success' : 'badge-danger'}`}>
                                {a.validado ? '✓' : '✗'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ── Tab: Usuarios ── */}
            {tab === 'usuarios' && (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>DNI</th>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Estado</th>
                      <th>Registrado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((u) => (
                      <tr key={u._id}>
                        <td style={{ fontWeight: 600 }}>{u.nombre} {u.apellido}</td>
                        <td className="font-mono text-sm">{u.dni}</td>
                        <td className="text-sm">{u.email}</td>
                        <td>
                          <span className={`badge ${u.rol === 'admin' ? 'badge-warning' : 'badge-primary'}`}>
                            {u.rol}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${u.activo ? 'badge-success' : 'badge-danger'}`}>
                            {u.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td className="text-xs text-muted">
                          {new Date(u.createdAt).toLocaleDateString('es-AR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* ── Tab: QR ── */}
            {tab === 'qr' && (
              <div className="card text-center" style={{ maxWidth: 420, margin: '0 auto' }}>
                <h3 className="mb-2">Generar QR de Asistencia</h3>
                <p className="text-sm mb-6">
                  Generá un código QR dinámico que expira en 5 minutos.<br />
                  Los alumnos lo escanean para registrar su asistencia.
                </p>

                {qrData ? (
                  <div className="qr-container animate-fadein">
                    <img src={qrData.qrDataURL} alt="Código QR de asistencia" className="qr-image" />
                    <div className="qr-timer" id="qr-countdown">
                      ⏱ {formatTimer(qrTimer)}
                    </div>
                    {qrTimer <= 60 && (
                      <div className="badge badge-warning">⚠️ Menos de 1 minuto</div>
                    )}
                    {qrTimer <= 0 && (
                      <div className="alert alert-error">QR expirado. Generá uno nuevo.</div>
                    )}
                    <button
                      id="btn-regenerar-qr"
                      className="btn btn-ghost btn-sm"
                      onClick={generarQR}
                    >
                      🔄 Regenerar
                    </button>
                  </div>
                ) : (
                  <button
                    id="btn-generar-qr"
                    className="btn btn-primary btn-lg btn-full animate-glow-pulse"
                    onClick={generarQR}
                    disabled={generandoQR}
                  >
                    {generandoQR ? (
                      <><div className="spinner" /> Generando...</>
                    ) : (
                      '📱 Generar Código QR'
                    )}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
