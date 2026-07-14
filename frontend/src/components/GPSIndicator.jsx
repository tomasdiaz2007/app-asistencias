import { useState, useEffect, useRef } from 'react';

/**
 * Indicador de GPS en tiempo real.
 * Obtiene la ubicación del usuario y verifica si está en rango.
 * Devuelve coords al padre mediante onUbicacion(lat, lon, direccion).
 */
export default function GPSIndicator({ onUbicacion }) {
  const [estado, setEstado] = useState('cargando'); // cargando | ok | error
  const [mensaje, setMensaje] = useState('Obteniendo ubicación GPS...');
  const [coords, setCoords] = useState(null);
  const watchRef = useRef(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setEstado('error');
      setMensaje('Tu navegador no soporta geolocalización.');
      return;
    }

    const opciones = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 };

    const onExito = (pos) => {
      const { latitude, longitude, accuracy } = pos.coords;
      setCoords({ lat: latitude, lon: longitude, precision: Math.round(accuracy) });
      setEstado('ok');
      setMensaje(`GPS activo · Precisión: ±${Math.round(accuracy)}m`);
      if (onUbicacion) onUbicacion(latitude, longitude, null);
    };

    const onError = (err) => {
      setEstado('error');
      switch (err.code) {
        case 1: setMensaje('Permiso de ubicación denegado.'); break;
        case 2: setMensaje('Ubicación no disponible.'); break;
        case 3: setMensaje('Tiempo de espera agotado para obtener GPS.'); break;
        default: setMensaje('Error al obtener ubicación.');
      }
    };

    watchRef.current = navigator.geolocation.watchPosition(onExito, onError, opciones);

    return () => {
      if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, [onUbicacion]);

  const iconos = { cargando: '📡', ok: '📍', error: '⚠️' };

  return (
    <div className={`gps-bar gps-${estado}`} id="gps-indicator">
      <div className="gps-dot" />
      <span>{iconos[estado]}</span>
      <span>{mensaje}</span>
      {coords && (
        <span className="font-mono text-xs" style={{ marginLeft: 'auto', opacity: 0.7 }}>
          {coords.lat.toFixed(4)}, {coords.lon.toFixed(4)}
        </span>
      )}
    </div>
  );
}
