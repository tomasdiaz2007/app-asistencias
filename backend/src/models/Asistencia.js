const mongoose = require('mongoose');

const asistenciaSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
    },
    dni: {
      type: String,
      required: true,
    },
    nombre: {
      type: String,
      required: true,
    },
    fecha: {
      type: String,
      required: true, // formato: DD/MM/YYYY
    },
    hora: {
      type: String,
      required: true, // formato: HH:MM
    },
    latitud: {
      type: Number,
      required: true,
    },
    longitud: {
      type: Number,
      required: true,
    },
    direccion: {
      type: String,
      default: 'Sin dirección',
    },
    metodo: {
      type: String,
      enum: ['QR', 'FaceID', 'Huella', 'Manual'],
      required: true,
    },
    dispositivo: {
      type: String,
      default: 'Desconocido',
    },
    validado: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Asistencia', asistenciaSchema);
