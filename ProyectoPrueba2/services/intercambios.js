/**
 * Solicitudes entre participantes e intercambios que finalmente se realizan.
 */
import { getDb, transaccion } from '../database/db';
import { ahora, hoyISO, parsearFecha, fechaLarga, textoCreditos } from '../utils/formato';
import { limpiar, validarTexto, primerError } from '../utils/validaciones';
import { registrarBitacora, notificar } from './actividad';
import { saldo, comprometidos, retener, confirmarCargo, liberarRetencion, abonar } from './creditos';

export const MAX_HORAS = 8;
export const MODALIDADES = ['Presencial', 'En línea (Meet)', 'En línea (Zoom)', 'Videollamada'];

/* ======================= SOLICITUDES ======================= */

const SELECT_SOLICITUD = `
  SELECT so.*, s.titulo, s.descripcion AS servicio_descripcion, c.nombre AS categoria, c.tipo,
    us.nombre AS solicitante, uo.nombre AS oferente,
    i.id AS intercambio_id, i.estado AS estado_intercambio
  FROM solicitudes so
  JOIN servicios s ON s.id = so.servicio_id
  JOIN categorias c ON c.id = s.categoria_id
  JOIN usuarios us ON us.id = so.solicitante_id
  JOIN usuarios uo ON uo.id = so.oferente_id
  LEFT JOIN intercambios i ON i.solicitud_id = so.id`;

export async function crearSolicitud(usuarioId, servicioId, horas, mensaje) {
  const err = primerError(
    Number.isInteger(horas) && horas >= 1 && horas <= MAX_HORAS ? null : `Las horas deben estar entre 1 y ${MAX_HORAS}.`,
    validarTexto(mensaje, 'El mensaje', 10, 300)
  );
  if (err) throw new Error(err);

  return transaccion(async (conn) => {
    const s = await conn.getFirstAsync(
      `SELECT s.*, u.activo AS autor_activo, u.nombre AS autor FROM servicios s JOIN usuarios u ON u.id = s.usuario_id WHERE s.id = ?`,
      servicioId
    );
    if (!s || s.estado !== 'Disponible' || !s.autor_activo) throw new Error('El servicio ya no está disponible.');
    if (s.usuario_id === usuarioId) throw new Error('No puedes solicitar tu propio servicio.');
    const dup = await conn.getFirstAsync(
      `SELECT id FROM solicitudes WHERE servicio_id = ? AND solicitante_id = ? AND estado = 'Pendiente'`,
      servicioId,
      usuarioId
    );
    if (dup) throw new Error('Ya tienes una solicitud pendiente para este servicio.');
    const enCurso = await conn.getFirstAsync(
      `SELECT id FROM intercambios WHERE servicio_id = ? AND receptor_id = ? AND estado IN ('En curso','Por confirmar')`,
      servicioId,
      usuarioId
    );
    if (enCurso) throw new Error('Ya tienes un intercambio en curso para este servicio.');
    const pendientes = await conn.getFirstAsync(
      `SELECT COUNT(*) AS n FROM solicitudes WHERE solicitante_id = ? AND estado = 'Pendiente'`,
      usuarioId
    );
    if (pendientes.n >= 5) throw new Error('Puedes tener como máximo 5 solicitudes pendientes al mismo tiempo.');
    const disp = (await saldo(usuarioId, conn)) - (await comprometidos(usuarioId, conn));
    if (disp < horas)
      throw new Error(`No tienes créditos suficientes. Disponibles: ${Math.max(0, disp)}, requeridos: ${horas}.`);

    const r = await conn.runAsync(
      `INSERT INTO solicitudes (servicio_id, solicitante_id, oferente_id, mensaje, horas, fecha_solicitud)
       VALUES (?, ?, ?, ?, ?, ?)`,
      servicioId,
      usuarioId,
      s.usuario_id,
      limpiar(mensaje),
      horas,
      ahora()
    );
    const yo = await conn.getFirstAsync('SELECT nombre FROM usuarios WHERE id = ?', usuarioId);
    await notificar(
      s.usuario_id,
      'Nueva solicitud',
      `${yo.nombre} solicitó "${s.titulo}" por ${horas} h.`,
      '/(tabs)/solicitudes',
      conn
    );
    await registrarBitacora(usuarioId, 'Solicitud enviada', `${s.titulo} (${horas} h)`, conn);
    return r.lastInsertRowId;
  });
}

export async function solicitudesRecibidas(usuarioId) {
  return getDb().getAllAsync(
    `${SELECT_SOLICITUD} WHERE so.oferente_id = ? ORDER BY CASE so.estado WHEN 'Pendiente' THEN 0 ELSE 1 END, so.fecha_solicitud DESC`,
    usuarioId
  );
}

export async function solicitudesEnviadas(usuarioId) {
  return getDb().getAllAsync(
    `${SELECT_SOLICITUD} WHERE so.solicitante_id = ? ORDER BY so.fecha_solicitud DESC`,
    usuarioId
  );
}

export async function obtenerSolicitud(id) {
  return getDb().getFirstAsync(`${SELECT_SOLICITUD} WHERE so.id = ?`, id);
}

export async function aceptarSolicitud(usuarioId, solicitudId, { fechaProgramada, modalidad }) {
  if (!fechaProgramada) throw new Error('Selecciona la fecha y hora del servicio.');
  if (!MODALIDADES.includes(modalidad)) throw new Error('Selecciona la modalidad del servicio.');
  const fp = parsearFecha(fechaProgramada);
  if (!fp || fechaProgramada.slice(0, 10) < hoyISO()) throw new Error('La fecha del servicio no puede ser anterior a hoy.');

  return transaccion(async (conn) => {
    const so = await conn.getFirstAsync(
      `SELECT so.*, s.titulo, s.estado AS estado_servicio, u.activo AS solicitante_activo
       FROM solicitudes so JOIN servicios s ON s.id = so.servicio_id JOIN usuarios u ON u.id = so.solicitante_id
       WHERE so.id = ?`,
      solicitudId
    );
    if (!so) throw new Error('La solicitud no existe.');
    if (so.oferente_id !== usuarioId) throw new Error('Solo quien ofrece el servicio puede aceptar la solicitud.');
    if (so.estado !== 'Pendiente') throw new Error(`La solicitud ya fue ${so.estado.toLowerCase()}.`);
    if (!so.solicitante_activo) throw new Error('El solicitante tiene la cuenta inactiva.');
    const s = await saldo(so.solicitante_id, conn);
    if (s < so.horas)
      throw new Error(`El solicitante ya no cuenta con créditos suficientes (saldo ${s}, requiere ${so.horas}).`);

    const fecha = ahora();
    await conn.runAsync(
      `UPDATE solicitudes SET estado = 'Aceptada', fecha_respuesta = ? WHERE id = ?`,
      fecha,
      solicitudId
    );
    const r = await conn.runAsync(
      `INSERT INTO intercambios (solicitud_id, servicio_id, oferente_id, receptor_id, horas, fecha_programada, modalidad, fecha_inicio)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      solicitudId,
      so.servicio_id,
      so.oferente_id,
      so.solicitante_id,
      so.horas,
      fechaProgramada,
      modalidad,
      fecha
    );
    const intercambioId = r.lastInsertRowId;
    const oferente = await conn.getFirstAsync('SELECT nombre FROM usuarios WHERE id = ?', usuarioId);
    await retener(conn, so.solicitante_id, so.horas, so.titulo, `Solicitado a ${oferente.nombre} · ${so.horas} h`, {
      intercambioId,
    });
    await notificar(
      so.solicitante_id,
      'Solicitud aceptada',
      `${oferente.nombre} aceptó "${so.titulo}" para el ${fechaLarga(fechaProgramada)}. Se retuvieron ${textoCreditos(so.horas)}.`,
      `/detalle-intercambio?solicitudId=${solicitudId}`,
      conn
    );
    await registrarBitacora(usuarioId, 'Solicitud aceptada', `${so.titulo} → intercambio ${intercambioId}`, conn);
    return intercambioId;
  });
}

export async function rechazarSolicitud(usuarioId, solicitudId, motivo = '') {
  return transaccion(async (conn) => {
    const so = await conn.getFirstAsync(
      'SELECT so.*, s.titulo FROM solicitudes so JOIN servicios s ON s.id = so.servicio_id WHERE so.id = ?',
      solicitudId
    );
    if (!so) throw new Error('La solicitud no existe.');
    if (so.oferente_id !== usuarioId) throw new Error('Solo quien ofrece el servicio puede rechazar la solicitud.');
    if (so.estado !== 'Pendiente') throw new Error(`La solicitud ya fue ${so.estado.toLowerCase()}.`);
    await conn.runAsync(
      `UPDATE solicitudes SET estado = 'Rechazada', motivo = ?, fecha_respuesta = ? WHERE id = ?`,
      limpiar(motivo) || null,
      ahora(),
      solicitudId
    );
    await notificar(
      so.solicitante_id,
      'Solicitud rechazada',
      `Tu solicitud de "${so.titulo}" fue rechazada.${motivo ? ` Motivo: ${limpiar(motivo)}` : ''}`,
      `/detalle-intercambio?solicitudId=${solicitudId}`,
      conn
    );
    await registrarBitacora(usuarioId, 'Solicitud rechazada', so.titulo, conn);
  });
}

export async function cancelarSolicitud(usuarioId, solicitudId) {
  return transaccion(async (conn) => {
    const so = await conn.getFirstAsync(
      'SELECT so.*, s.titulo FROM solicitudes so JOIN servicios s ON s.id = so.servicio_id WHERE so.id = ?',
      solicitudId
    );
    if (!so) throw new Error('La solicitud no existe.');
    if (so.solicitante_id !== usuarioId) throw new Error('Solo quien envió la solicitud puede cancelarla.');
    if (so.estado !== 'Pendiente') throw new Error('Solo se pueden cancelar solicitudes pendientes.');
    await conn.runAsync(
      `UPDATE solicitudes SET estado = 'Cancelada', motivo = 'Cancelada por el solicitante', fecha_respuesta = ? WHERE id = ?`,
      ahora(),
      solicitudId
    );
    await notificar(so.oferente_id, 'Solicitud cancelada', `La solicitud de "${so.titulo}" fue cancelada.`, null, conn);
    await registrarBitacora(usuarioId, 'Solicitud cancelada', so.titulo, conn);
  });
}

/* ======================= INTERCAMBIOS ======================= */

const SELECT_INTERCAMBIO = `
  SELECT i.*, s.titulo, c.nombre AS categoria, c.tipo,
    uo.nombre AS oferente, ur.nombre AS receptor,
    so.fecha_solicitud, so.fecha_respuesta, so.mensaje
  FROM intercambios i
  JOIN servicios s ON s.id = i.servicio_id
  JOIN categorias c ON c.id = s.categoria_id
  JOIN usuarios uo ON uo.id = i.oferente_id
  JOIN usuarios ur ON ur.id = i.receptor_id
  JOIN solicitudes so ON so.id = i.solicitud_id`;

export async function listarIntercambios(usuarioId) {
  return getDb().getAllAsync(
    `${SELECT_INTERCAMBIO} WHERE i.oferente_id = ?1 OR i.receptor_id = ?1
     ORDER BY CASE i.estado WHEN 'Por confirmar' THEN 0 WHEN 'En curso' THEN 1 ELSE 2 END,
       COALESCE(i.fecha_fin, i.fecha_programada) DESC`,
    usuarioId
  );
}

export async function obtenerIntercambio(id) {
  return getDb().getFirstAsync(`${SELECT_INTERCAMBIO} WHERE i.id = ?`, id);
}

export async function marcarCompletado(usuarioId, intercambioId) {
  return transaccion(async (conn) => {
    const i = await conn.getFirstAsync(
      'SELECT i.*, s.titulo FROM intercambios i JOIN servicios s ON s.id = i.servicio_id WHERE i.id = ?',
      intercambioId
    );
    if (!i) throw new Error('El intercambio no existe.');
    const soyOferente = i.oferente_id === usuarioId;
    const soyReceptor = i.receptor_id === usuarioId;
    if (!soyOferente && !soyReceptor) throw new Error('No participas en este intercambio.');
    if (!['En curso', 'Por confirmar'].includes(i.estado)) throw new Error(`El intercambio ya está ${i.estado.toLowerCase()}.`);
    if (i.fecha_programada.slice(0, 10) > hoyISO())
      throw new Error(`No puedes confirmar el servicio antes de la fecha acordada (${fechaLarga(i.fecha_programada)}).`);
    if ((soyOferente && i.confirmado_oferente) || (soyReceptor && i.confirmado_receptor))
      throw new Error('Ya confirmaste este intercambio. Falta la confirmación de la otra persona.');

    const fecha = ahora();
    const confO = soyOferente ? 1 : i.confirmado_oferente;
    const confR = soyReceptor ? 1 : i.confirmado_receptor;
    const otro = soyOferente ? i.receptor_id : i.oferente_id;

    if (confO && confR) {
      const nombres = await conn.getFirstAsync(
        'SELECT (SELECT nombre FROM usuarios WHERE id = ?) AS o, (SELECT nombre FROM usuarios WHERE id = ?) AS r',
        i.oferente_id,
        i.receptor_id
      );
      await conn.runAsync(
        `UPDATE intercambios SET estado = 'Completado', confirmado_oferente = 1, confirmado_receptor = 1, fecha_fin = ? WHERE id = ?`,
        fecha,
        intercambioId
      );
      await confirmarCargo(conn, { intercambioId }, `Recibido de ${nombres.o} · ${i.horas} h`);
      await abonar(conn, i.oferente_id, i.horas, i.titulo, `Impartido a ${nombres.r} · ${i.horas} h`, { intercambioId });
      await notificar(
        i.oferente_id,
        'Intercambio completado',
        `"${i.titulo}" se completó. Recibiste ${textoCreditos(i.horas)}.`,
        `/calificar-servicio?intercambioId=${intercambioId}`,
        conn
      );
      await notificar(
        i.receptor_id,
        'Intercambio completado',
        `"${i.titulo}" se completó. Califica el servicio recibido.`,
        `/calificar-servicio?intercambioId=${intercambioId}`,
        conn
      );
      await registrarBitacora(usuarioId, 'Intercambio completado', `${i.titulo} (${i.horas} h)`, conn);
      return 'Completado';
    }

    await conn.runAsync(
      `UPDATE intercambios SET estado = 'Por confirmar', confirmado_oferente = ?, confirmado_receptor = ?, fecha_por_confirmar = ? WHERE id = ?`,
      confO,
      confR,
      fecha,
      intercambioId
    );
    await notificar(
      otro,
      'Confirma el intercambio',
      `La otra persona marcó "${i.titulo}" como finalizado. Confírmalo para transferir los créditos.`,
      '/intercambios',
      conn
    );
    await registrarBitacora(usuarioId, 'Intercambio por confirmar', i.titulo, conn);
    return 'Por confirmar';
  });
}

export async function cancelarIntercambio(usuarioId, intercambioId, motivo = 'Cancelado por un participante') {
  return transaccion(async (conn) => {
    const i = await conn.getFirstAsync(
      'SELECT i.*, s.titulo FROM intercambios i JOIN servicios s ON s.id = i.servicio_id WHERE i.id = ?',
      intercambioId
    );
    if (!i) throw new Error('El intercambio no existe.');
    if (i.oferente_id !== usuarioId && i.receptor_id !== usuarioId) throw new Error('No participas en este intercambio.');
    if (!['En curso', 'Por confirmar'].includes(i.estado))
      throw new Error(`No se puede cancelar un intercambio ${i.estado.toLowerCase()}.`);
    await conn.runAsync(
      `UPDATE intercambios SET estado = 'Cancelado', cancelado_por = ?, motivo_cancelacion = ?, fecha_fin = ? WHERE id = ?`,
      usuarioId,
      motivo,
      ahora(),
      intercambioId
    );
    const devueltos = await liberarRetencion(conn, { intercambioId }, 'Intercambio cancelado');
    const otro = i.oferente_id === usuarioId ? i.receptor_id : i.oferente_id;
    await notificar(otro, 'Intercambio cancelado', `"${i.titulo}" fue cancelado.`, '/intercambios', conn);
    await notificar(
      i.receptor_id,
      'Créditos devueltos',
      `Se devolvieron ${textoCreditos(devueltos)} por la cancelación de "${i.titulo}".`,
      '/mis-creditos',
      conn
    );
    await registrarBitacora(usuarioId, 'Intercambio cancelado', i.titulo, conn);
  });
}

/** Historial: intercambios finalizados (completados o cancelados) del usuario. */
export async function historialIntercambios(usuarioId) {
  return getDb().getAllAsync(
    `${SELECT_INTERCAMBIO.replace(
      'FROM intercambios i',
      `, (SELECT estrellas FROM calificaciones ca WHERE ca.intercambio_id = i.id AND ca.evaluador_id = ?1) AS mi_calificacion
       FROM intercambios i`
    )}
     WHERE (i.oferente_id = ?1 OR i.receptor_id = ?1) AND i.estado IN ('Completado','Cancelado')
     ORDER BY i.fecha_fin DESC`,
    usuarioId
  );
}
