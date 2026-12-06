/**
 * Control del tiempo generado y utilizado (1 hora de servicio = 1 crédito).
 */
import { getDb } from '../database/db';
import { ahora } from '../utils/formato';

export async function saldo(usuarioId, conn = getDb()) {
  const r = await conn.getFirstAsync(
    'SELECT COALESCE(SUM(cantidad), 0) AS s FROM movimientos WHERE usuario_id = ?',
    usuarioId
  );
  return r.s;
}

/** Horas comprometidas en solicitudes enviadas que aún no se responden. */
export async function comprometidos(usuarioId, conn = getDb()) {
  const r = await conn.getFirstAsync(
    `SELECT COALESCE(SUM(horas), 0) AS s FROM solicitudes WHERE solicitante_id = ? AND estado = 'Pendiente'`,
    usuarioId
  );
  return r.s;
}

export async function resumenCreditos(usuarioId) {
  const db = getDb();
  const r = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(cantidad), 0) AS saldo,
       COALESCE(SUM(CASE WHEN tipo IN ('Bono','Abono') THEN cantidad END), 0) AS ganados,
       COALESCE(SUM(CASE WHEN tipo = 'Cargo' THEN -cantidad END), 0) AS gastados,
       COALESCE(SUM(CASE WHEN tipo = 'Retención' THEN -cantidad END), 0) AS retenidos
     FROM movimientos WHERE usuario_id = ?`,
    usuarioId
  );
  const comp = await comprometidos(usuarioId);
  return { ...r, comprometidos: comp, disponibles: Math.max(0, r.saldo - comp) };
}

export async function listarMovimientos(usuarioId) {
  return getDb().getAllAsync(
    'SELECT * FROM movimientos WHERE usuario_id = ? ORDER BY fecha DESC, id DESC',
    usuarioId
  );
}

/* ---------- Operaciones internas (se usan dentro de transacciones) ---------- */

export async function retener(conn, usuarioId, horas, concepto, detalle, { intercambioId = null, inscripcionId = null } = {}) {
  const s = await saldo(usuarioId, conn);
  if (s < horas) throw new Error(`Créditos insuficientes: se requieren ${horas} y el saldo es de ${s}.`);
  await conn.runAsync(
    `INSERT INTO movimientos (usuario_id, tipo, cantidad, concepto, detalle, intercambio_id, inscripcion_id, fecha)
     VALUES (?, 'Retención', ?, ?, ?, ?, ?, ?)`,
    usuarioId,
    -Math.abs(horas),
    concepto,
    detalle,
    intercambioId,
    inscripcionId,
    ahora()
  );
}

async function buscarRetencion(conn, { intercambioId, inscripcionId }) {
  if (intercambioId)
    return conn.getFirstAsync(`SELECT * FROM movimientos WHERE tipo = 'Retención' AND intercambio_id = ?`, intercambioId);
  return conn.getFirstAsync(`SELECT * FROM movimientos WHERE tipo = 'Retención' AND inscripcion_id = ?`, inscripcionId);
}

/** Convierte la retención en un cargo definitivo. */
export async function confirmarCargo(conn, ref, detalle) {
  const mov = await buscarRetencion(conn, ref);
  if (!mov) throw new Error('No se encontró la retención de créditos asociada.');
  await conn.runAsync(`UPDATE movimientos SET tipo = 'Cargo', detalle = ?, fecha = ? WHERE id = ?`, detalle, ahora(), mov.id);
  return Math.abs(mov.cantidad);
}

/** Libera la retención y devuelve los créditos. */
export async function liberarRetencion(conn, ref, motivo) {
  const mov = await buscarRetencion(conn, ref);
  if (!mov) return 0;
  await conn.runAsync(`UPDATE movimientos SET tipo = 'Liberada' WHERE id = ?`, mov.id);
  await conn.runAsync(
    `INSERT INTO movimientos (usuario_id, tipo, cantidad, concepto, detalle, intercambio_id, inscripcion_id, fecha)
     VALUES (?, 'Reembolso', ?, ?, ?, ?, ?, ?)`,
    mov.usuario_id,
    Math.abs(mov.cantidad),
    mov.concepto,
    motivo,
    mov.intercambio_id,
    mov.inscripcion_id,
    ahora()
  );
  return Math.abs(mov.cantidad);
}

export async function abonar(conn, usuarioId, horas, concepto, detalle, { intercambioId = null } = {}) {
  await conn.runAsync(
    `INSERT INTO movimientos (usuario_id, tipo, cantidad, concepto, detalle, intercambio_id, fecha)
     VALUES (?, 'Abono', ?, ?, ?, ?, ?)`,
    usuarioId,
    Math.abs(horas),
    concepto,
    detalle,
    intercambioId,
    ahora()
  );
}
