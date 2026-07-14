const express = require('express');
const Asistencia = require('../models/Asistencia');
const { proteger } = require('../middlewares/authMiddleware');
const { verificarTokenQR } = require('../utils/qrGenerator');

const router = express.Router();

// ─── Registrar asistencia ───────────────────────────────────────
router.post('/', proteger, async (req, res) => {
  try {
    const { latitud, longitud, direccion, metodo, tokenQR, biometriaValidada } = req.body;

    if (!latitud || !longitud) {
      return res.status(400).json({ error: 'Se requieren coordenadas GPS.' });
    }

    // Validar método
    if (!['QR', 'FaceID', 'Huella', 'Manual'].includes(metodo)) {
      return res.status(400).json({ error: 'Método de asistencia inválido.' });
    }

    // Si es QR, verificar el token
    if (metodo === 'QR') {
      if (!tokenQR) {
        return res.status(400).json({ error: 'Se requiere el token QR para este método.' });
      }
      const resultadoQR = verificarTokenQR(tokenQR);
      if (!resultadoQR.valido) {
        return res.status(400).json({ error: 'QR inválido o expirado.' });
      }
    }

    // Si es biometría, verificar que el SO haya confirmado
    if ((metodo === 'FaceID' || metodo === 'Huella') && !biometriaValidada) {
      return res.status(400).json({ error: 'La biometría no fue validada correctamente.' });
    }

    // Verificar que no haya registrado asistencia hoy ya
    const hoy = new Date();
    const fechaHoy = `${String(hoy.getDate()).padStart(2, '0')}/${String(hoy.getMonth() + 1).padStart(2, '0')}/${hoy.getFullYear()}`;

    const yaRegistro = await Asistencia.findOne({
      usuario: req.usuario._id,
      fecha: fechaHoy,
    });

    if (yaRegistro) {
      return res.status(409).json({
        error: `Ya registraste asistencia hoy (${fechaHoy}) a las ${yaRegistro.hora}.`,
      });
    }

    // Obtener hora actual
    const horaActual = `${String(hoy.getHours()).padStart(2, '0')}:${String(hoy.getMinutes()).padStart(2, '0')}`;

    // Detectar dispositivo desde User-Agent
    const userAgent = req.headers['user-agent'] || 'Desconocido';

    const asistencia = await Asistencia.create({
      usuario: req.usuario._id,
      dni: req.usuario.dni,
      nombre: `${req.usuario.nombre} ${req.usuario.apellido}`,
      fecha: fechaHoy,
      hora: horaActual,
      latitud,
      longitud,
      direccion: direccion || 'Sin dirección',
      metodo,
      dispositivo: userAgent.substring(0, 100),
      validado: true,
    });

    res.status(201).json({
      mensaje: '✅ Asistencia registrada correctamente',
      asistencia,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar asistencia.' });
  }
});

// ─── Historial del usuario autenticado ──────────────────────────
router.get('/mis-asistencias', proteger, async (req, res) => {
  try {
    const asistencias = await Asistencia.find({ usuario: req.usuario._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ total: asistencias.length, asistencias });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener asistencias.' });
  }
});

// ─── Historial por DNI (admin) ───────────────────────────────────
router.get('/dni/:dni', proteger, async (req, res) => {
  try {
    const asistencias = await Asistencia.find({ dni: req.params.dni })
      .sort({ createdAt: -1 });

    res.json({ total: asistencias.length, asistencias });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener asistencias.' });
  }
});

module.exports = router;
