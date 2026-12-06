/**
 * Calificaciones de intercambios y favoritos.
 */
import { getDb, transaccion } from '../database/db';
import { ahora, parsearFecha } from '../utils/formato';
import { limpiar } from '../utils/validaciones';
import { registrarBitacora, notificar } from './actividad';

export const ASPECTOS = ['Puntual', 'Explica bien', 'Amable', 'Domina el tema', 'Buen material'];
const DIAS_EDICION = 7;

/* ======================= CALIFICACIONES ======================= */

export async function obtenerMiCalificacion(usuarioId, intercambioId) {
  return getDb().getFirstAsync(
    'SELECT * FROM calificaciones WHERE intercambio_id = ? AND evaluador_id = ?',
    intercambioId,
    usuarioId
  );
}

export function puedeEditarse(calificacion) {
  const f = parsearFecha(calificacion?.fecha);
  if (!f) return false;
  return Date.now() - f.getTime() <= DIAS_EDICION * 24 * 3600 * 1000;
}

export async function guardarCalificacion(usuarioId, intercambioId, { estrellas, comentario, aspectos }) {
  if (!Number.isInteger(estrellas) || estrellas < 1 || estrellas > 5)
    throw new Error('Selecciona una calificación de 1 a 5 estrellas.');
  const texto = limpiar(comentario);
  if (texto.length > 300) throw new Error('El comentario no puede superar 300 caracteres.');
  if (estrellas <= 2 && texto.length < 10)
    throw new Error('Para calificaciones de 1 o 2 estrellas escribe un comentario de al menos 10 caracteres.');

  return transaccion(async (conn) => {
    const i = await conn.getFirstAsync(
      'SELECT i.*, s.titulo FROM intercambios i JOIN servicios s ON s.id = i.servicio_id WHERE i.id = ?',
      intercambioId
    );
    if (!i) throw new Error('El intercambio no existe.');
    if (i.oferente_id !== usuarioId && i.receptor_id !== usuarioId)
      throw new Error('Solo los participantes del intercambio pueden calificarlo.');
    if (i.estado !== 'Completado') throw new Error('Solo puedes calificar intercambios completados.');
    const evaluado = i.oferente_id === usuarioId ? i.receptor_id : i.oferente_id;
    const existente = await conn.getFirstAsync(
      'SELECT * FROM calificaciones WHERE intercambio_id = ? AND evaluador_id = ?',
      intercambioId,
      usuarioId
    );
    const listaAspectos = (aspectos || []).filter((a) => ASPECTOS.includes(a)).join(',');
    if (existente) {
      if (!puedeEditarse(existente))
        throw new Error(`Las calificaciones solo pueden editarse durante ${DIAS_EDICION} días.`);
      await conn.runAsync(
        'UPDATE calificaciones SET estrellas = ?, comentario = ?, aspectos = ?, fecha_edicion = ? WHERE id = ?',
        estrellas,
        texto || null,
        listaAspectos,
        ahora(),
        existente.id
      );
      await registrarBitacora(usuarioId, 'Calificación editada', i.titulo, conn);
      return existente.id;
    }
    const r = await conn.runAsync(
      `INSERT INTO calificaciones (intercambio_id, evaluador_id, evaluado_id, estrellas, comentario, aspectos, fecha)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      intercambioId,
      usuarioId,
      evaluado,
      estrellas,
      texto || null,
      listaAspectos,
      ahora()
    );
    await notificar(evaluado, 'Nueva calificación', `Recibiste ${estrellas}★ por "${i.titulo}".`, '/calificaciones', conn);
    await registrarBitacora(usuarioId, 'Calificación', `${i.titulo}: ${estrellas}★`, conn);
    return r.lastInsertRowId;
  });
}

export async function eliminarCalificacion(usuarioId, calificacionId) {
  const c = await getDb().getFirstAsync(
    'SELECT * FROM calificaciones WHERE id = ? AND evaluador_id = ?',
    calificacionId,
    usuarioId
  );
  if (!c) throw new Error('La calificación no existe.');
  if (!puedeEditarse(c)) throw new Error(`Las calificaciones solo pueden eliminarse durante ${DIAS_EDICION} días.`);
  await getDb().runAsync('DELETE FROM calificaciones WHERE id = ?', calificacionId);
  await registrarBitacora(usuarioId, 'Calificación eliminada', `Intercambio ${c.intercambio_id}`);
}

const SELECT_CAL = `
  SELECT ca.*, s.titulo, c.nombre AS categoria, ev.nombre AS evaluador, ed.nombre AS evaluado
  FROM calificaciones ca
  JOIN intercambios i ON i.id = ca.intercambio_id
  JOIN servicios s ON s.id = i.servicio_id
  JOIN categorias c ON c.id = s.categoria_id
  JOIN usuarios ev ON ev.id = ca.evaluador_id
  JOIN usuarios ed ON ed.id = ca.evaluado_id`;

export async function calificacionesRecibidas(usuarioId) {
  return getDb().getAllAsync(`${SELECT_CAL} WHERE ca.evaluado_id = ? ORDER BY ca.fecha DESC`, usuarioId);
}

export async function calificacionesRealizadas(usuarioId) {
  return getDb().getAllAsync(`${SELECT_CAL} WHERE ca.evaluador_id = ? ORDER BY ca.fecha DESC`, usuarioId);
}

export async function resumenCalificaciones(usuarioId) {
  const filas = await getDb().getAllAsync(
    'SELECT estrellas, COUNT(*) AS n FROM calificaciones WHERE evaluado_id = ? GROUP BY estrellas',
    usuarioId
  );
  const total = filas.reduce((a, f) => a + f.n, 0);
  const suma = filas.reduce((a, f) => a + f.n * f.estrellas, 0);
  const distribucion = [5, 4, 3, 2, 1].map((e) => {
    const n = filas.find((f) => f.estrellas === e)?.n || 0;
    return { estrellas: e, cantidad: n, porcentaje: total ? Math.round((n / total) * 100) : 0 };
  });
  return { total, promedio: total ? Math.round((suma / total) * 10) / 10 : 0, distribucion };
}

/* ======================= FAVORITOS ======================= */

export async function esServicioFavorito(usuarioId, servicioId) {
  const r = await getDb().getFirstAsync(
    'SELECT id FROM favoritos WHERE usuario_id = ? AND servicio_id = ?',
    usuarioId,
    servicioId
  );
  return !!r;
}

export async function idsServiciosFavoritos(usuarioId) {
  const filas = await getDb().getAllAsync(
    'SELECT servicio_id FROM favoritos WHERE usuario_id = ? AND servicio_id IS NOT NULL',
    usuarioId
  );
  return new Set(filas.map((f) => f.servicio_id));
}

export async function alternarServicioFavorito(usuarioId, servicioId) {
  const db = getDb();
  const s = await db.getFirstAsync('SELECT usuario_id FROM servicios WHERE id = ?', servicioId);
  if (!s) throw new Error('El servicio no existe.');
  if (s.usuario_id === usuarioId) throw new Error('No puedes agregar tu propio servicio a favoritos.');
  if (await esServicioFavorito(usuarioId, servicioId)) {
    await db.runAsync('DELETE FROM favoritos WHERE usuario_id = ? AND servicio_id = ?', usuarioId, servicioId);
    return false;
  }
  await db.runAsync('INSERT INTO favoritos (usuario_id, servicio_id, fecha) VALUES (?, ?, ?)', usuarioId, servicioId, ahora());
  return true;
}

export async function esUsuarioFavorito(usuarioId, otroId) {
  const r = await getDb().getFirstAsync(
    'SELECT id FROM favoritos WHERE usuario_id = ? AND favorito_usuario_id = ?',
    usuarioId,
    otroId
  );
  return !!r;
}

export async function establecerUsuarioFavorito(usuarioId, otroId, valor) {
  if (usuarioId === otroId) throw new Error('No puedes agregarte a ti mismo a favoritos.');
  const db = getDb();
  const ya = await esUsuarioFavorito(usuarioId, otroId);
  if (valor && !ya)
    await db.runAsync('INSERT INTO favoritos (usuario_id, favorito_usuario_id, fecha) VALUES (?, ?, ?)', usuarioId, otroId, ahora());
  if (!valor && ya)
    await db.runAsync('DELETE FROM favoritos WHERE usuario_id = ? AND favorito_usuario_id = ?', usuarioId, otroId);
}

export async function listarServiciosFavoritos(usuarioId) {
  return getDb().getAllAsync(
    `SELECT f.id AS favorito_id, s.*, c.nombre AS categoria, c.tipo, u.nombre AS autor,
       (SELECT ROUND(AVG(ca.estrellas),1) FROM calificaciones ca WHERE ca.evaluado_id = s.usuario_id) AS calificacion,
       (SELECT COUNT(*) FROM calificaciones ca WHERE ca.evaluado_id = s.usuario_id) AS resenas,
       u.activo AS autor_activo
     FROM favoritos f
     JOIN servicios s ON s.id = f.servicio_id
     JOIN categorias c ON c.id = s.categoria_id
     JOIN usuarios u ON u.id = s.usuario_id
     WHERE f.usuario_id = ? ORDER BY f.fecha DESC`,
    usuarioId
  );
}

export async function listarUsuariosFavoritos(usuarioId) {
  return getDb().getAllAsync(
    `SELECT f.id AS favorito_id, u.id, u.nombre, u.ciudad, u.foto_uri, u.activo,
       (SELECT ROUND(AVG(ca.estrellas),1) FROM calificaciones ca WHERE ca.evaluado_id = u.id) AS calificacion,
       (SELECT COUNT(*) FROM calificaciones ca WHERE ca.evaluado_id = u.id) AS resenas,
       (SELECT COUNT(*) FROM servicios s WHERE s.usuario_id = u.id AND s.estado = 'Disponible') AS servicios
     FROM favoritos f JOIN usuarios u ON u.id = f.favorito_usuario_id
     WHERE f.usuario_id = ? ORDER BY f.fecha DESC`,
    usuarioId
  );
}

export async function quitarFavorito(usuarioId, favoritoId) {
  await getDb().runAsync('DELETE FROM favoritos WHERE id = ? AND usuario_id = ?', favoritoId, usuarioId);
}
