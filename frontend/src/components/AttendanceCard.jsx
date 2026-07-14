/**
 * Tarjeta de asistencia individual para el historial del usuario.
 */
const METODO_CONFIG = {
  QR:      { emoji: '📱', color: 'badge-primary',  label: 'Código QR' },
  FaceID:  { emoji: '🫠', color: 'badge-purple',   label: 'Face ID' },
  Huella:  { emoji: '👆', color: 'badge-cyan',     label: 'Huella Digital' },
  Manual:  { emoji: '✍️', color: 'badge-warning',  label: 'Manual' },
};

export default function AttendanceCard({ asistencia }) {
  const cfg = METODO_CONFIG[asistencia.metodo] || METODO_CONFIG.Manual;

  return (
    <div className="card animate-fadeinup" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
      {/* Icono método */}
      <div style={{
        width: 48, height: 48,
        borderRadius: 'var(--radius-md)',
        background: 'var(--color-surface-2)',
        border: '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.5rem', flexShrink: 0,
      }}>
        {cfg.emoji}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="flex items-center justify-between gap-2" style={{ flexWrap: 'wrap' }}>
          <div className="flex items-center gap-2">
            <span className="font-bold" style={{ fontSize: '0.95rem' }}>{asistencia.fecha}</span>
            <span className="text-muted">—</span>
            <span className="font-mono" style={{ color: 'var(--color-accent)', fontWeight: 600 }}>
              {asistencia.hora}
            </span>
          </div>
          <span className={`badge ${cfg.color}`}>{cfg.label}</span>
        </div>

        <div className="flex gap-3 mt-2" style={{ flexWrap: 'wrap' }}>
          <span className="text-xs text-muted">
            📍 {asistencia.latitud?.toFixed(4)}, {asistencia.longitud?.toFixed(4)}
          </span>
          {asistencia.direccion && asistencia.direccion !== 'Sin dirección' && (
            <span className="text-xs text-muted">{asistencia.direccion}</span>
          )}
        </div>

        <div className="flex items-center gap-2 mt-2">
          <span className={`badge ${asistencia.validado ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.65rem' }}>
            {asistencia.validado ? '✓ Validado' : '✗ Sin validar'}
          </span>
        </div>
      </div>
    </div>
  );
}
