import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { asistenciaService, qrService } from '../services/api';
import Navbar from '../components/Navbar';
import GPSIndicator from '../components/GPSIndicator';
import QRScanner from '../components/QRScanner';
import BiometricButton from '../components/BiometricButton';

const METODOS = [
  { id: 'QR',     emoji: '📱', titulo: 'Código QR',      desc: 'Escaneá el QR del aula o empresa' },
  { id: 'FaceID', emoji: '🫠', titulo: 'Face ID',         desc: 'Verificación facial del dispositivo' },
  { id: 'Huella', emoji: '👆', titulo: 'Huella Digital',  desc: 'Usá el sensor de huellas' },
];

export default function MarcarAsistenciaPage() {
  const navigate = useNavigate();
  const [metodoSeleccionado, setMetodoSeleccionado] = useState(null);
  const [ubicacion, setUbicacion] = useState(null);
  const [tokenQR, setTokenQR] = useState(null);
  const [biometriaOk, setBiometriaOk] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState(null); // { ok, mensaje }
  const [errorQR, setErrorQR] = useState('');

  const handleUbicacion = useCallback((lat, lon) => {
    setUbicacion({ lat, lon });
  }, []);

  const handleQRScan = async (texto) => {
    setErrorQR('');
    try {
      await qrService.verificar(texto);
      setTokenQR(texto);
    } catch (err) {
      setErrorQR(err.response?.data?.error || 'QR inválido o expirado.');
    }
  };

  const handleBiometria = (metodo) => {
    setBiometriaOk(true);
  };

  const handleRegistrar = async () => {
    if (!ubicacion) {
      setResultado({ ok: false, mensaje: 'Necesitamos tu ubicación GPS antes de registrar.' });
      return;
    }
    setCargando(true);
    setResultado(null);
    try {
      const payload = {
        latitud: ubicacion.lat,
        longitud: ubicacion.lon,
        metodo: metodoSeleccionado,
        tokenQR: tokenQR || undefined,
        biometriaValidada: biometriaOk,
      };
      await asistenciaService.registrar(payload);
      setResultado({ ok: true, mensaje: '¡Asistencia registrada correctamente! ✅' });
      setTimeout(() => navigate('/dashboard'), 2500);
    } catch (err) {
      setResultado({ ok: false, mensaje: err.response?.data?.error || 'Error al registrar asistencia.' });
    } finally {
      setCargando(false);
    }
  };

  const puedeRegistrar = () => {
    if (!ubicacion || !metodoSeleccionado) return false;
    if (metodoSeleccionado === 'QR' && !tokenQR) return false;
    if ((metodoSeleccionado === 'FaceID' || metodoSeleccionado === 'Huella') && !biometriaOk) return false;
    return true;
  };

  return (
    <>
      <Navbar />
      <main className="page-container" style={{ maxWidth: 700 }}>
        <div className="page-header">
          <h1>Marcar Asistencia</h1>
          <p>Elegí un método y confirmá tu presencia</p>
        </div>

        {/* GPS Status */}
        <div className="mb-6">
          <GPSIndicator onUbicacion={handleUbicacion} />
        </div>

        {/* Resultado final */}
        {resultado && (
          <div className={`alert ${resultado.ok ? 'alert-success' : 'alert-error'} mb-6`} role="alert">
            <span>{resultado.ok ? '✅' : '⚠️'}</span>
            <span>{resultado.mensaje}</span>
          </div>
        )}

        {!resultado?.ok && (
          <>
            {/* Selección de método */}
            <h2 className="mb-4" style={{ fontSize: '1.1rem' }}>¿Cómo querés registrar?</h2>
            <div className="grid-3 mb-6">
              {METODOS.map((m) => (
                <button
                  key={m.id}
                  id={`btn-metodo-${m.id.toLowerCase()}`}
                  className={`method-card ${metodoSeleccionado === m.id ? 'method-active' : ''}`}
                  onClick={() => {
                    setMetodoSeleccionado(m.id);
                    setTokenQR(null);
                    setBiometriaOk(false);
                    setResultado(null);
                    setErrorQR('');
                  }}
                >
                  <span className="method-icon">{m.emoji}</span>
                  <h3>{m.titulo}</h3>
                  <p>{m.desc}</p>
                </button>
              ))}
            </div>

            {/* Panel del método seleccionado */}
            {metodoSeleccionado && (
              <div className="card mb-6 animate-fadeinup" style={{ minHeight: 200 }}>

                {/* ── QR ── */}
                {metodoSeleccionado === 'QR' && (
                  <div className="flex flex-col items-center gap-4">
                    <h3 className="text-center">Escaneá el código QR</h3>
                    {tokenQR ? (
                      <div className="flex flex-col items-center gap-3 animate-fadein">
                        <div style={{ fontSize: '3rem', filter: 'drop-shadow(0 0 16px var(--color-success))' }}>✅</div>
                        <p style={{ color: 'var(--color-success)', fontWeight: 600 }}>QR válido detectado</p>
                        <button className="btn btn-ghost btn-sm" id="btn-qr-reset" onClick={() => setTokenQR(null)}>
                          Escanear de nuevo
                        </button>
                      </div>
                    ) : (
                      <>
                        <QRScanner onScan={handleQRScan} onError={setErrorQR} />
                        {errorQR && <div className="alert alert-error w-full">{errorQR}</div>}
                      </>
                    )}
                  </div>
                )}

                {/* ── Biometría ── */}
                {(metodoSeleccionado === 'FaceID' || metodoSeleccionado === 'Huella') && (
                  <div className="flex flex-col items-center gap-4">
                    <h3 className="text-center">
                      {metodoSeleccionado === 'FaceID' ? '🫠 Verificación Facial' : '👆 Huella Digital'}
                    </h3>
                    <BiometricButton
                      metodo={metodoSeleccionado}
                      onValidado={handleBiometria}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Botón final */}
            {metodoSeleccionado && (
              <button
                id="btn-confirmar-asistencia"
                className={`btn btn-full btn-lg ${puedeRegistrar() ? 'btn-success' : 'btn-secondary'}`}
                onClick={handleRegistrar}
                disabled={!puedeRegistrar() || cargando}
              >
                {cargando ? (
                  <><div className="spinner" /> Registrando asistencia...</>
                ) : puedeRegistrar() ? (
                  '✅ Confirmar Asistencia'
                ) : (
                  '⏳ Completá el paso anterior'
                )}
              </button>
            )}
          </>
        )}
      </main>
    </>
  );
}
