require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./src/routes/auth.routes');
const asistenciaRoutes = require('./src/routes/asistencia.routes');
const qrRoutes = require('./src/routes/qr.routes');
const adminRoutes = require('./src/routes/admin.routes');

const app = express();

// ─── Middlewares ───────────────────────────────────────────────
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// ─── Rutas ─────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/asistencia', asistenciaRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.json({ mensaje: 'API Sistema de Asistencias activa ✅', version: '1.0.0' });
});

const { MongoMemoryServer } = require('mongodb-memory-server');

// ─── Conexión MongoDB ───────────────────────────────────────────
const conectarDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    if (process.env.USE_MEMORY_DB === 'true') {
      console.log('Iniciando base de datos en memoria (MongoDB Memory Server)...');
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
    }

    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB conectado');
    app.listen(process.env.PORT || 3001, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${process.env.PORT || 3001}`);
    });
  } catch (err) {
    console.error('❌ Error conectando MongoDB:', err.message);
    process.exit(1);
  }
};

conectarDB();
