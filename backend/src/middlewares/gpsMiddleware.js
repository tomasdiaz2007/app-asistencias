/**
 * Calcula la distancia en metros entre dos coordenadas GPS
 * usando la fórmula de Haversine.
 */
function calcularDistanciaMetros(lat1, lon1, lat2, lon2) {
  const R = 6371000; // radio de la Tierra en metros
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Middleware: valida que las coordenadas del body estén
 * dentro del radio permitido (configurado en .env o por defecto 300m).
 * 
 * NOTA: Para un sistema real, la ubicación de referencia vendría
 * de la base de datos (tabla Empresa). Aquí usamos variables de
 * entorno como simplificación para el prototipo.
 */
const validarUbicacion = (req, res, next) => {
  const { latitud, longitud } = req.body;

  if (latitud === undefined || longitud === undefined) {
    return res.status(400).json({ error: 'Se requieren coordenadas GPS para registrar asistencia.' });
  }

  // En producción: obtener de la DB según la empresa del usuario
  const latRef = parseFloat(process.env.LAT_REF || '-34.603');
  const lonRef = parseFloat(process.env.LON_REF || '-58.381');
  const radioPermitido = parseFloat(process.env.RADIO_METROS || '300');

  const distancia = calcularDistanciaMetros(latitud, longitud, latRef, lonRef);

  if (distancia > radioPermitido) {
    return res.status(403).json({
      error: `Estás fuera del área permitida. Distancia actual: ${Math.round(distancia)}m. Radio máximo: ${radioPermitido}m.`,
      distancia: Math.round(distancia),
      radioPermitido,
    });
  }

  req.distanciaMetros = Math.round(distancia);
  next();
};

module.exports = { validarUbicacion, calcularDistanciaMetros };
