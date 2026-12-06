/**
  notificaciones internas de la aplicación.
 */
import { getDb } from '../database/db';
import { ahora } from '../utils/formato';

export async function registrarBitacora(usuarioId, accion, detalle = '', conn = getDb()) {
  await conn.runAsync(
    'INSERT INTO bitacora (usuario_id, accion, detalle, fecha) VALUES (?, ?, ?, ?)',
    usuarioId ?? null,
    accion,
    detalle,
    ahora()
  );
}

/**
 * Crea una notificación para el usuario. Si el usuario desactivó las
 * notificaciones solo se guardan las marcadas como obligatorias.
 */
export async function notificar(usuarioId, titulo, mensaje, ruta = null, conn = getDb(), obligatoria = false) {
  const u = await conn.getFirstAsync('SELECT notificaciones FROM usuarios WHERE id = ?', usuarioId);
  if (!u) return;
  if (!u.notificaciones && !obligatoria) return;
  await conn.runAsync(
    'INSERT INTO notificaciones (usuario_id, titulo, mensaje, ruta, fecha) VALUES (?, ?, ?, ?, ?)',
    usuarioId,
    titulo,
    mensaje,
    ruta,
    ahora()
  );
}

export async function listarNotificaciones(usuarioId) {
  return getDb().getAllAsync(
    'SELECT * FROM notificaciones WHERE usuario_id = ? ORDER BY fecha DESC, id DESC LIMIT 50',
    usuarioId
  );
}

export async function contarNoLeidas(usuarioId) {
  const r = await getDb().getFirstAsync(
    'SELECT COUNT(*) AS n FROM notificaciones WHERE usuario_id = ? AND leida = 0',
    usuarioId
  );
  return r?.n || 0;
}

export async function marcarTodasLeidas(usuarioId) {
  await getDb().runAsync('UPDATE notificaciones SET leida = 1 WHERE usuario_id = ?', usuarioId);
}

export async function eliminarNotificaciones(usuarioId) {
  await getDb().runAsync('DELETE FROM notificaciones WHERE usuario_id = ?', usuarioId);
}
