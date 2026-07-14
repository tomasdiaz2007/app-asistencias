import axios from 'axios';

const BASE_URL = 'http://localhost:3001/api';

const api = axios.create({ baseURL: BASE_URL });

// Inyectar token JWT en cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('asistencia_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ────────────────────────────────────────────────────────
export const authService = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }).then((r) => r.data),
  registro: (datos) =>
    api.post('/auth/registro', datos).then((r) => r.data),
};

// ─── Asistencia ──────────────────────────────────────────────────
export const asistenciaService = {
  registrar: (datos) =>
    api.post('/asistencia', datos).then((r) => r.data),
  misAsistencias: () =>
    api.get('/asistencia/mis-asistencias').then((r) => r.data),
};

// ─── QR ──────────────────────────────────────────────────────────
export const qrService = {
  generar: () =>
    api.get('/qr/generar').then((r) => r.data),
  verificar: (token) =>
    api.post('/qr/verificar', { token }).then((r) => r.data),
};

// ─── Admin ───────────────────────────────────────────────────────
export const adminService = {
  asistencias: (params) =>
    api.get('/admin/asistencias', { params }).then((r) => r.data),
  usuarios: () =>
    api.get('/admin/usuarios').then((r) => r.data),
  estadisticas: () =>
    api.get('/admin/estadisticas').then((r) => r.data),
  cambiarRol: (id, rol) =>
    api.patch(`/admin/usuarios/${id}/rol`, { rol }).then((r) => r.data),
};

export default api;
