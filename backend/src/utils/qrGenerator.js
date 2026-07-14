const QRCode = require('qrcode');
const jwt = require('jsonwebtoken');

/**
 * Genera un QR dinámico con un token firmado que expira en N segundos.
 * El token incluye un timestamp y un nonce para evitar reutilización.
 */
async function generarQRDinamico() {
  const payload = {
    tipo: 'asistencia-qr',
    timestamp: Date.now(),
    nonce: Math.random().toString(36).substring(2),
  };

  const token = jwt.sign(payload, process.env.QR_SECRET, {
    expiresIn: `${process.env.QR_EXPIRES_SECONDS || 300}s`,
  });

  const qrDataURL = await QRCode.toDataURL(token, {
    errorCorrectionLevel: 'H',
    margin: 2,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
    width: 300,
  });

  return { token, qrDataURL };
}

/**
 * Verifica que un token de QR sea válido y no haya expirado.
 */
function verificarTokenQR(token) {
  try {
    const decoded = jwt.verify(token, process.env.QR_SECRET);
    if (decoded.tipo !== 'asistencia-qr') {
      throw new Error('Tipo de token inválido');
    }
    return { valido: true, payload: decoded };
  } catch (error) {
    return { valido: false, error: error.message };
  }
}

module.exports = { generarQRDinamico, verificarTokenQR };
