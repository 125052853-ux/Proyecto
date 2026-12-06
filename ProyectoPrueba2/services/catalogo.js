/**
 * Categorías, habilidades y servicios publicados.
 */
import { getDb, transaccion } from '../database/db';
import { ahora } from '../utils/formato';
import { limpiar, validarTexto, primerError } from '../utils/validaciones';
import { OPCIONES_ICONO } from '../utils/categorias';
import { registrarBitacora } from './actividad';
import { puede } from './usuarios';

/* ======================= CATEGORÍAS ======================= */

export async function listarCategorias() {
  return getDb().getAllAsync(
    `SELECT c.*,
       (SELECT COUNT(*) FROM habilidades h WHERE h.categoria_id = c.id) AS total_habilidades,
       (SELECT COUNT(*) FROM servicios s WHERE s.categoria_id = c.id AND s.estado <> 'Eliminado') AS total_servicios
     FROM categorias c ORDER BY c.nombre COLLATE NOCASE`
  );
}

export async function obtenerCategoria(id) {
  return getDb().getFirstAsync('SELECT * FROM categorias WHERE id = ?', id);
}

function validarCategoria({ nombre, descripcion, tipo }) {
  const err = primerError(
    validarTexto(nombre, 'El nombre de la categoría', 3, 40),
    validarTexto(descripcion, 'La descripción', 10, 200),
    OPCIONES_ICONO.some((o) => o.tipo === tipo) ? null : 'Selecciona un color e icono.'
  );
  if (err) throw new Error(err);
}

export async function crearCategoria(actor, datos) {
  if (!puede(actor, 'categorias')) throw new Error('No tienes permiso para gestionar categorías.');
  validarCategoria(datos);
  const dup = await getDb().getFirstAsync('SELECT id FROM categorias WHERE nombre = ?', limpiar(datos.nombre));
  if (dup) throw new Error('Ya existe una categoría con ese nombre.');
  const r = await getDb().runAsync(
    'INSERT INTO categorias (nombre, descripcion, tipo, fecha_creacion) VALUES (?, ?, ?, ?)',
    limpiar(datos.nombre),
    limpiar(datos.descripcion),
    datos.tipo,
    ahora()
  );
  await registrarBitacora(actor.id, 'Alta de categoría', limpiar(datos.nombre));
  return r.lastInsertRowId;
}

export async function actualizarCategoria(actor, id, datos) {
  if (!puede(actor, 'categorias')) throw new Error('No tienes permiso para gestionar categorías.');
  validarCategoria(datos);
  const dup = await getDb().getFirstAsync(
    'SELECT id FROM categorias WHERE nombre = ? AND id <> ?',
    limpiar(datos.nombre),
    id
  );
  if (dup) throw new Error('Ya existe otra categoría con ese nombre.');
  await getDb().runAsync(
    'UPDATE categorias SET nombre = ?, descripcion = ?, tipo = ? WHERE id = ?',
    limpiar(datos.nombre),
    limpiar(datos.descripcion),
    datos.tipo,
    id
  );
  await registrarBitacora(actor.id, 'Edición de categoría', limpiar(datos.nombre));
}

export async function eliminarCategoria(actor, id) {
  if (!puede(actor, 'categorias')) throw new Error('No tienes permiso para gestionar categorías.');
  const c = await getDb().getFirstAsync(
    `SELECT nombre,
       (SELECT COUNT(*) FROM habilidades WHERE categoria_id = ?1) AS h,
       (SELECT COUNT(*) FROM servicios WHERE categoria_id = ?1) AS s,
       (SELECT COUNT(*) FROM cursos WHERE categoria_id = ?1) AS c
     FROM categorias WHERE id = ?1`,
    id
  );
  if (!c) throw new Error('La categoría no existe.');
  if (c.h + c.s + c.c > 0)
    throw new Error(
      `No se puede eliminar "${c.nombre}": tiene ${c.h} habilidad(es), ${c.s} servicio(s) y ${c.c} curso(s) asociados.`
    );
  await getDb().runAsync('DELETE FROM categorias WHERE id = ?', id);
  await registrarBitacora(actor.id, 'Baja de categoría', c.nombre);
}

/* ======================= HABILIDADES ======================= */

export const NIVELES = ['Básico', 'Intermedio', 'Avanzado'];

export async function listarHabilidades(usuarioId) {
  return getDb().getAllAsync(
    `SELECT h.*, c.nombre AS categoria, c.tipo
     FROM habilidades h JOIN categorias c ON c.id = h.categoria_id
     WHERE h.usuario_id = ? ORDER BY h.fecha_registro DESC, h.id DESC`,
    usuarioId
  );
}

export async function obtenerHabilidad(usuarioId, id) {
  return getDb().getFirstAsync('SELECT * FROM habilidades WHERE id = ? AND usuario_id = ?', id, usuarioId);
}

function validarHabilidad({ nombre, categoriaId, nivel, descripcion }) {
  const err = primerError(
    validarTexto(nombre, 'El nombre de la habilidad', 3, 60),
    categoriaId ? null : 'Selecciona una categoría.',
    NIVELES.includes(nivel) ? null : 'Selecciona un nivel.',
    validarTexto(descripcion, 'La descripción', 10, 300)
  );
  if (err) throw new Error(err);
}

export async function guardarHabilidad(usuarioId, datos, id = null) {
  validarHabilidad(datos);
  const db = getDb();
  if (!(await obtenerCategoria(datos.categoriaId))) throw new Error('La categoría seleccionada no existe.');
  const dup = await db.getFirstAsync(
    'SELECT id FROM habilidades WHERE usuario_id = ? AND nombre = ? COLLATE NOCASE AND id <> ?',
    usuarioId,
    limpiar(datos.nombre),
    id || 0
  );
  if (dup) throw new Error('Ya registraste una habilidad con ese nombre.');
  const total = await db.getFirstAsync('SELECT COUNT(*) AS n FROM habilidades WHERE usuario_id = ?', usuarioId);
  if (!id && total.n >= 20) throw new Error('Puedes registrar un máximo de 20 habilidades.');

  if (id) {
    const actual = await obtenerHabilidad(usuarioId, id);
    if (!actual) throw new Error('La habilidad no existe.');
    if (actual.categoria_id !== datos.categoriaId) await validarQuitarCategoria(usuarioId, actual);
    await db.runAsync(
      'UPDATE habilidades SET nombre = ?, categoria_id = ?, nivel = ?, descripcion = ? WHERE id = ?',
      limpiar(datos.nombre),
      datos.categoriaId,
      datos.nivel,
      limpiar(datos.descripcion),
      id
    );
    return id;
  }
  const r = await db.runAsync(
    'INSERT INTO habilidades (usuario_id, categoria_id, nombre, nivel, descripcion, fecha_registro) VALUES (?, ?, ?, ?, ?, ?)',
    usuarioId,
    datos.categoriaId,
    limpiar(datos.nombre),
    datos.nivel,
    limpiar(datos.descripcion),
    ahora()
  );
  await registrarBitacora(usuarioId, 'Alta de habilidad', limpiar(datos.nombre));
  return r.lastInsertRowId;
}

/** Regla: no se puede quedar sin habilidades en una categoría con servicios activos. */
async function validarQuitarCategoria(usuarioId, habilidad) {
  const db = getDb();
  const otras = await db.getFirstAsync(
    'SELECT COUNT(*) AS n FROM habilidades WHERE usuario_id = ? AND categoria_id = ? AND id <> ?',
    usuarioId,
    habilidad.categoria_id,
    habilidad.id
  );
  const servicios = await db.getFirstAsync(
    `SELECT COUNT(*) AS n FROM servicios WHERE usuario_id = ? AND categoria_id = ? AND estado <> 'Eliminado'`,
    usuarioId,
    habilidad.categoria_id
  );
  if (otras.n === 0 && servicios.n > 0)
    throw new Error('Tienes servicios publicados en esta categoría que dependen de esta habilidad. Elimínalos primero.');
}

export async function eliminarHabilidad(usuarioId, id) {
  const h = await obtenerHabilidad(usuarioId, id);
  if (!h) throw new Error('La habilidad no existe.');
  await validarQuitarCategoria(usuarioId, h);
  await getDb().runAsync('DELETE FROM habilidades WHERE id = ?', id);
  await registrarBitacora(usuarioId, 'Baja de habilidad', h.nombre);
}

/* ======================= SERVICIOS ======================= */

export const DISPONIBILIDADES = [
  'Mañanas',
  'Tardes',
  'Noches',
  'Lunes a viernes',
  'Fines de semana',
  'Horario flexible',
];

const SELECT_SERVICIO = `
  SELECT s.*, c.nombre AS categoria, c.tipo, u.nombre AS autor, u.foto_uri AS autor_foto,
    (SELECT ROUND(AVG(ca.estrellas),1) FROM calificaciones ca WHERE ca.evaluado_id = s.usuario_id) AS calificacion,
    (SELECT COUNT(*) FROM calificaciones ca WHERE ca.evaluado_id = s.usuario_id) AS resenas
  FROM servicios s
  JOIN categorias c ON c.id = s.categoria_id
  JOIN usuarios u ON u.id = s.usuario_id`;

export async function listarServiciosDisponibles({ excluirUsuarioId = 0, categoriaId = null, usuarioId = null, limite = 200 } = {}) {
  const cond = [`s.estado = 'Disponible'`, 'u.activo = 1', 's.usuario_id <> ?'];
  const params = [excluirUsuarioId || 0];
  if (categoriaId) {
    cond.push('s.categoria_id = ?');
    params.push(categoriaId);
  }
  if (usuarioId) {
    cond.push('s.usuario_id = ?');
    params.push(usuarioId);
  }
  return getDb().getAllAsync(
    `${SELECT_SERVICIO} WHERE ${cond.join(' AND ')} ORDER BY s.fecha_publicacion DESC, s.id DESC LIMIT ${Number(limite)}`,
    ...params
  );
}

export async function obtenerServicio(id) {
  return getDb().getFirstAsync(`${SELECT_SERVICIO} WHERE s.id = ?`, id);
}

export async function listarMisServicios(usuarioId) {
  return getDb().getAllAsync(
    `${SELECT_SERVICIO} WHERE s.usuario_id = ? AND s.estado <> 'Eliminado' ORDER BY s.fecha_publicacion DESC, s.id DESC`,
    usuarioId
  );
}

export async function publicarServicio(usuarioId, { titulo, categoriaId, descripcion, disponibilidad }) {
  const err = primerError(
    validarTexto(titulo, 'El título del servicio', 5, 80),
    categoriaId ? null : 'Selecciona una categoría.',
    validarTexto(descripcion, 'La descripción', 20, 300)
  );
  if (err) throw new Error(err);
  const db = getDb();
  const hab = await db.getFirstAsync(
    'SELECT COUNT(*) AS n FROM habilidades WHERE usuario_id = ? AND categoria_id = ?',
    usuarioId,
    categoriaId
  );
  if (hab.n === 0)
    throw new Error('Para publicar un servicio en esta categoría primero debes registrar una habilidad de esa categoría.');
  const dup = await db.getFirstAsync(
    `SELECT id FROM servicios WHERE usuario_id = ? AND titulo = ? COLLATE NOCASE AND estado <> 'Eliminado'`,
    usuarioId,
    limpiar(titulo)
  );
  if (dup) throw new Error('Ya tienes un servicio publicado con ese título.');
  const activos = await db.getFirstAsync(
    `SELECT COUNT(*) AS n FROM servicios WHERE usuario_id = ? AND estado = 'Disponible'`,
    usuarioId
  );
  if (activos.n >= 10) throw new Error('Puedes tener un máximo de 10 servicios disponibles al mismo tiempo.');
  const r = await db.runAsync(
    'INSERT INTO servicios (usuario_id, categoria_id, titulo, descripcion, disponibilidad, fecha_publicacion) VALUES (?, ?, ?, ?, ?, ?)',
    usuarioId,
    categoriaId,
    limpiar(titulo),
    limpiar(descripcion),
    disponibilidad || null,
    ahora()
  );
  await registrarBitacora(usuarioId, 'Publicación de servicio', limpiar(titulo));
  return r.lastInsertRowId;
}

export async function cambiarEstadoServicio(usuarioId, id, estado) {
  const s = await getDb().getFirstAsync('SELECT * FROM servicios WHERE id = ? AND usuario_id = ?', id, usuarioId);
  if (!s) throw new Error('El servicio no existe.');
  if (estado === 'Eliminado') {
    const act = await getDb().getFirstAsync(
      `SELECT
        (SELECT COUNT(*) FROM solicitudes WHERE servicio_id = ?1 AND estado = 'Pendiente') +
        (SELECT COUNT(*) FROM intercambios WHERE servicio_id = ?1 AND estado IN ('En curso','Por confirmar')) AS n`,
      id
    );
    if (act.n > 0)
      throw new Error('El servicio tiene solicitudes pendientes o intercambios en curso. Atiéndelos antes de eliminarlo.');
  }
  await transaccion(async (conn) => {
    await conn.runAsync('UPDATE servicios SET estado = ? WHERE id = ?', estado, id);
    await registrarBitacora(usuarioId, `Servicio ${estado.toLowerCase()}`, s.titulo, conn);
  });
}
