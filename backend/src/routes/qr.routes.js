const express = require('express');
const { generarQRDinamico, verificarTokenQR } = require('../utils/qrGenerator');
const { proteger, soloAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

// Generar QR (solo admin puede generar)
router.get('/generar', proteger, soloAdmin, async (req, res) => {
  try {
    const { token, qrDataURL } = await generarQRDinamico();
    res.json({
      qrDataURL,
      token,
      expiraEn: parseInt(process.env.QR_EXPIRES_SECONDS || '300'),
      mensaje: 'QR generado. Válido por 5 minutos.',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al generar el QR.' });
  }
});

// Verificar token de QR (público, para que el escáner lo valide)
router.post('/verificar', (req, res) => {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({ error: 'Token QR requerido.' });
  }
  const resultado = verificarTokenQR(token);
  if (!resultado.valido) {
    return res.status(400).json({ error: 'QR inválido o expirado.', detalle: resultado.error });
  }
  res.json({ valido: true, mensaje: 'QR válido.' });
});

module.exports = router;
