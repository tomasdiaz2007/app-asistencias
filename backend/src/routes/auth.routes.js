const express = require('express');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const router = express.Router();

// ─── Registro ───────────────────────────────────────────────────
router.post('/registro', async (req, res) => {
  try {
    const { dni, nombre, apellido, email, password } = req.body;

    // Verificar duplicados
    const existente = await Usuario.findOne({ $or: [{ dni }, { email }] });
    if (existente) {
      const campo = existente.dni === dni ? 'DNI' : 'email';
      return res.status(409).json({ error: `Ya existe un usuario con ese ${campo}.` });
    }

    const usuario = await Usuario.create({ dni, nombre, apellido, email, password });

    const token = jwt.sign({ id: usuario._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });

    res.status(201).json({
      mensaje: 'Usuario registrado exitosamente',
      token,
      usuario: {
        id: usuario._id,
        dni: usuario.dni,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const mensajes = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ error: mensajes.join('. ') });
    }
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// ─── Login ──────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son obligatorios.' });
    }

    const usuario = await Usuario.findOne({ email }).select('+password');
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    const passwordCorrecta = await usuario.compararPassword(password);
    if (!passwordCorrecta) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    if (!usuario.activo) {
      return res.status(403).json({ error: 'Cuenta desactivada. Contactá al administrador.' });
    }

    const token = jwt.sign({ id: usuario._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });

    res.json({
      mensaje: 'Login exitoso',
      token,
      usuario: {
        id: usuario._id,
        dni: usuario.dni,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

module.exports = router;
