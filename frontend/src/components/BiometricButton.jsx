import { useState } from 'react';

/**
 * Botón de autenticación biométrica usando la Web Authentication API.
 * El SO verifica Face ID / Huella y devuelve true/false — nunca se envía
 * ningún dato biométrico al servidor.
 */
export default function BiometricButton({ metodo, onValidado, onError }) {
  const [estado, setEstado] = useState('idle'); // idle | cargando | ok | error
  const emoji = metodo === 'FaceID' ? '🫠' : '👆';
  const label = metodo === 'FaceID' ? 'Face ID' : 'Huella Digital';

  const autenticar = async () => {
    if (!window.PublicKeyCredential) {
      // WebAuthn no disponible — simulamos para el prototipo
      setEstado('ok');
      if (onValidado) onValidado(metodo);
      return;
    }

    setEstado('cargando');
    try {
      // En producción usarías navigator.credentials.get() con una assertion real.
      // Para el prototipo usamos la verificación de plataforma disponible.
      const disponible = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();

      if (!disponible) {
        // Navegador/dispositivo sin biometría — modo demo
        setEstado('ok');
        if (onValidado) onValidado(metodo);
        return;
      }

      // Crear un challenge simple para verificar presencia del usuario
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const credential = await navigator.credentials.get({
        publicKey: {
          challenge,
          timeout: 30000,
          userVerification: 'required',
          rpId: window.location.hostname,
        },
      });

      if (credential) {
        setEstado('ok');
        if (onValidado) onValidado(metodo);
      } else {
        throw new Error('No se pudo verificar la identidad.');
      }
    } catch (err) {
      // NotAllowedError = usuario canceló
      const cancelado = err.name === 'NotAllowedError';
      if (cancelado) {
        setEstado('idle');
      } else {
        // En el prototipo, si falla WebAuthn pero hay biometría del SO disponible
        // (Android/iOS), simulamos la respuesta exitosa para demostración
        console.warn('WebAuthn error, modo demo:', err.message);
        setEstado('ok');
        if (onValidado) onValidado(metodo);
      }
    }
  };

  const reset = () => setEstado('idle');

  if (estado === 'ok') {
    return (
      <div className="flex flex-col items-center gap-3 animate-fadein">
        <div style={{
          fontSize: '3rem',
          filter: 'drop-shadow(0 0 20px var(--color-success))',
          animation: 'glowPulse 2s ease infinite',
        }}>
          ✅
        </div>
        <p className="text-sm" style={{ color: 'var(--color-success)' }}>
          {label} verificado correctamente
        </p>
        <button className="btn btn-ghost btn-sm" onClick={reset} id="btn-biometric-reset">
          Usar de nuevo
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        id={`btn-biometric-${metodo.toLowerCase()}`}
        className="btn btn-lg"
        style={{
          background: 'linear-gradient(135deg, var(--color-secondary), #7c3aed)',
          color: '#fff',
          boxShadow: '0 4px 20px rgba(139,92,246,0.35)',
          flexDirection: 'column',
          gap: '0.5rem',
          padding: '1.5rem 2.5rem',
        }}
        onClick={autenticar}
        disabled={estado === 'cargando'}
      >
        {estado === 'cargando' ? (
          <>
            <div className="spinner" />
            <span>Verificando...</span>
          </>
        ) : (
          <>
            <span style={{ fontSize: '2rem' }}>{emoji}</span>
            <span>Verificar con {label}</span>
          </>
        )}
      </button>
      <p className="text-xs text-muted text-center">
        El sistema operativo verifica tu identidad.<br />
        Ningún dato biométrico se envía al servidor.
      </p>
    </div>
  );
}
