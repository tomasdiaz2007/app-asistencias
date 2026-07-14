import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

/**
 * Escáner de QR usando la cámara del dispositivo.
 * Llama a onScan(token) cuando detecta un código válido.
 */
export default function QRScanner({ onScan, onError }) {
  const [activo, setActivo] = useState(false);
  const [iniciando, setIniciando] = useState(false);
  const scannerRef = useRef(null);
  const containerId = 'qr-scanner-container';

  const iniciar = async () => {
    setIniciando(true);
    try {
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          // QR detectado
          detener();
          onScan(decodedText);
        },
        undefined
      );
      setActivo(true);
    } catch (err) {
      console.error('Error cámara:', err);
      if (onError) onError('No se pudo acceder a la cámara. Verificá los permisos.');
    } finally {
      setIniciando(false);
    }
  };

  const detener = async () => {
    if (scannerRef.current && activo) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (_) {}
    }
    setActivo(false);
  };

  useEffect(() => {
    return () => {
      detener();
    };
  }, []);

  return (
    <div className="qr-container">
      {/* Viewport del escáner */}
      <div
        id={containerId}
        style={{
          width: '100%',
          maxWidth: 300,
          minHeight: activo ? 300 : 0,
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          border: activo ? '2px solid var(--color-primary)' : 'none',
          transition: 'all 0.3s ease',
        }}
      />

      {!activo ? (
        <button
          id="btn-iniciar-camara"
          className="btn btn-primary btn-lg"
          onClick={iniciar}
          disabled={iniciando}
        >
          {iniciando ? (
            <><div className="spinner" /> Iniciando cámara...</>
          ) : (
            <><span>📷</span> Activar Cámara</>
          )}
        </button>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-muted" style={{ animation: 'pulse 1.5s infinite' }}>
            🔍 Apuntá al código QR...
          </p>
          <button
            id="btn-detener-camara"
            className="btn btn-ghost btn-sm"
            onClick={detener}
          >
            Cancelar
          </button>
        </div>
      )}
    </div>
  );
}
