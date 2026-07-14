const express = require('express');
const Asistencia = require('../models/Asistencia');
const Usuario = require('../models/Usuario');
const { proteger, soloAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

// Todas las rutas requieren ser admin
router.use(proteger, soloAdmin);

// ─── Todas las asistencias (con filtros opcionales) ─────────────
router.get('/asistencias', async (req, res) => {
  try {
    const { fecha, dni, metodo, limite = 100 } = req.query;
    const filtro = {};
    if (fecha) filtro.fecha = fecha;
    if (dni) filtro.dni = dni;
    if (metodo) filtro.metodo = metodo;

    const asistencias = await Asistencia.find(filtro)
      .sort({ createdAt: -1 })
      .limit(parseInt(limite));

    res.json({ total: asistencias.length, asistencias });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener asistencias.' });
  }
});

// ─── Todos los usuarios ──────────────────────────────────────────
router.get('/usuarios', async (req, res) => {
  try {
    const usuarios = await Usuario.find().sort({ createdAt: -1 });
    res.json({ total: usuarios.length, usuarios });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener usuarios.' });
  }
});

// ─── Estadísticas generales ──────────────────────────────────────
router.get('/estadisticas', async (req, res) => {
  try {
    const totalUsuarios = await Usuario.countDocuments();
    const totalAsistencias = await Asistencia.countDocuments();

    // Asistencias hoy
    const hoy = new Date();
    const fechaHoy = `${String(hoy.getDate()).padStart(2, '0')}/${String(hoy.getMonth() + 1).padStart(2, '0')}/${hoy.getFullYear()}`;
    const asistenciasHoy = await Asistencia.countDocuments({ fecha: fechaHoy });

    // Por método
    const porMetodo = await Asistencia.aggregate([
      { $group: { _id: '$metodo', total: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);

    // Últimas 7 asistencias
    const ultimas = await Asistencia.find().sort({ createdAt: -1 }).limit(7);

    res.json({
      totalUsuarios,
      totalAsistencias,
      asistenciasHoy,
      porMetodo,
      ultimas,
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener estadísticas.' });
  }
});

// ─── Cambiar rol de usuario ─────────────────────────────────────
router.patch('/usuarios/:id/rol', async (req, res) => {
  try {
    const { rol } = req.body;
    if (!['alumno', 'empleado', 'admin'].includes(rol)) {
      return res.status(400).json({ error: 'Rol inválido.' });
    }
    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id,
      { rol },
      { new: true }
    );
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });
    res.json({ mensaje: 'Rol actualizado', usuario });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar rol.' });
  }
});

module.exports = router;
