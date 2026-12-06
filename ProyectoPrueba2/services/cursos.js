/**
 * Cursos grupales en vivo
 */
import { getDb, transaccion } from '../database/db';
import { ahora, parsearFecha, fechaPunto, textoCreditos } from '../utils/formato';
import { limpiar, validarTexto, primerError } from '../utils/validaciones';
import { registrarBitacora, notificar } from './actividad';
import { saldo, comprometidos, retener, confirmarCargo, liberarRetencion, abonar } from './creditos';

export async function listarCursos(usuarioId) {
  return getDb().getAllAsync(
    `SELECT cu.*, c.nombre AS categoria, c.tipo, u.nombre AS instructor,
       (SELECT COUNT(*) FROM inscripciones i WHERE i.curso_id = cu.id AND i.estado IN ('Inscrito','Completada')) AS inscritos,
       (SELECT estado FROM inscripciones i WHERE i.curso_id = cu.id AND i.usuario_id = ?1) AS mi_inscripcion
     FROM cursos cu
     JOIN categorias c ON c.id = cu.categoria_id
     JOIN usuarios u ON u.id = cu.instructor_id
     WHERE cu.estado = 'Programado' OR cu.instructor_id = ?1
        OR EXISTS (SELECT 1 FROM inscripciones i WHERE i.curso_id = cu.id AND i.usuario_id = ?1)
     ORDER BY CASE cu.estado WHEN 'Programado' THEN 0 ELSE 1 END, cu.fecha_hora`,
    usuarioId || 0
  );
}

export async function crearCurso(usuarioId, { titulo, descripcion, categoriaId, fechaHora, duracion, cupo }) {
  const err = primerError(
    validarTexto(titulo, 'El título del curso', 5, 80),
    categoriaId ? null : 'Selecciona una categoría.',
    fechaHora ? null : 'Selecciona la fecha y hora del curso.',
    Number.isInteger(duracion) && duracion >= 1 && duracion <= 8 ? null : 'La duración debe ser de 1 a 8 horas.',
    Number.isInteger(cupo) && cupo >= 2 && cupo <= 50 ? null : 'El cupo debe ser de 2 a 50 personas.'
  );
  if (err) throw new Error(err);
  const f = parsearFecha(fechaHora);
  if (!f || f <= new Date()) throw new Error('El curso debe programarse en una fecha y hora futura.');
  const hab = await getDb().getFirstAsync(
    'SELECT COUNT(*) AS n FROM habilidades WHERE usuario_id = ? AND categoria_id = ?',
    usuarioId,
    categoriaId
  );
  if (hab.n === 0) throw new Error('Para impartir un curso necesitas una habilidad registrada en esa categoría.');
  const r = await getDb().runAsync(
    `INSERT INTO cursos (instructor_id, categoria_id, titulo, descripcion, fecha_hora, duracion_horas, cupo_max, fecha_creacion)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    usuarioId,
    categoriaId,
    limpiar(titulo),
    limpiar(descripcion) || null,
    fechaHora,
    duracion,
    cupo,
    ahora()
  );
  await registrarBitacora(usuarioId, 'Curso creado', limpiar(titulo));
  return r.lastInsertRowId;
}

export async function inscribirse(usuarioId, cursoId) {
  return transaccion(async (conn) => {
    const cu = await conn.getFirstAsync('SELECT * FROM cursos WHERE id = ?', cursoId);
    if (!cu || cu.estado !== 'Programado') throw new Error('El curso no está disponible.');
    if (cu.instructor_id === usuarioId) throw new Error('No puedes inscribirte a tu propio curso.');
    if (parsearFecha(cu.fecha_hora) <= new Date()) throw new Error('El curso ya inició; no admite inscripciones.');
    const ins = await conn.getFirstAsync(
      `SELECT COUNT(*) AS n FROM inscripciones WHERE curso_id = ? AND estado = 'Inscrito'`,
      cursoId
    );
    if (ins.n >= cu.cupo_max) throw new Error('El cupo del curso está lleno.');
    const previa = await conn.getFirstAsync(
      'SELECT * FROM inscripciones WHERE curso_id = ? AND usuario_id = ?',
      cursoId,
      usuarioId
    );
    if (previa && previa.estado === 'Inscrito') throw new Error('Ya estás inscrito en este curso.');
    const disp = (await saldo(usuarioId, conn)) - (await comprometidos(usuarioId, conn));
    if (disp < cu.duracion_horas)
      throw new Error(`Necesitas ${textoCreditos(cu.duracion_horas)} disponibles; tienes ${Math.max(0, disp)}.`);

    let inscripcionId;
    if (previa) {
      await conn.runAsync(`UPDATE inscripciones SET estado = 'Inscrito', fecha = ? WHERE id = ?`, ahora(), previa.id);
      await conn.runAsync(`UPDATE movimientos SET inscripcion_id = NULL WHERE inscripcion_id = ?`, previa.id);
      inscripcionId = previa.id;
    } else {
      const r = await conn.runAsync(
        'INSERT INTO inscripciones (curso_id, usuario_id, fecha) VALUES (?, ?, ?)',
        cursoId,
        usuarioId,
        ahora()
      );
      inscripcionId = r.lastInsertRowId;
    }
    await retener(conn, usuarioId, cu.duracion_horas, `Curso: ${cu.titulo}`, `Inscripción · ${cu.duracion_horas} h`, {
      inscripcionId,
    });
    await notificar(cu.instructor_id, 'Nueva inscripción', `Alguien se inscribió a "${cu.titulo}".`, '/cursos', conn);
    await registrarBitacora(usuarioId, 'Inscripción a curso', cu.titulo, conn);
  });
}

export async function cancelarInscripcion(usuarioId, cursoId) {
  return transaccion(async (conn) => {
    const cu = await conn.getFirstAsync('SELECT * FROM cursos WHERE id = ?', cursoId);
    const ins = await conn.getFirstAsync(
      `SELECT * FROM inscripciones WHERE curso_id = ? AND usuario_id = ? AND estado = 'Inscrito'`,
      cursoId,
      usuarioId
    );
    if (!cu || !ins) throw new Error('No estás inscrito en este curso.');
    if (parsearFecha(cu.fecha_hora) <= new Date()) throw new Error('El curso ya inició; no puedes cancelar la inscripción.');
    await conn.runAsync(`UPDATE inscripciones SET estado = 'Cancelada' WHERE id = ?`, ins.id);
    await liberarRetencion(conn, { inscripcionId: ins.id }, 'Inscripción cancelada');
    await registrarBitacora(usuarioId, 'Inscripción cancelada', cu.titulo, conn);
  });
}

export async function finalizarCurso(usuarioId, cursoId) {
  return transaccion(async (conn) => {
    const cu = await conn.getFirstAsync('SELECT * FROM cursos WHERE id = ?', cursoId);
    if (!cu) throw new Error('El curso no existe.');
    if (cu.instructor_id !== usuarioId) throw new Error('Solo el instructor puede finalizar el curso.');
    if (cu.estado !== 'Programado') throw new Error(`El curso ya está ${cu.estado.toLowerCase()}.`);
    if (parsearFecha(cu.fecha_hora) > new Date())
      throw new Error(`Solo puedes finalizar el curso después de su inicio (${fechaPunto(cu.fecha_hora)}).`);
    const inscritos = await conn.getAllAsync(
      `SELECT * FROM inscripciones WHERE curso_id = ? AND estado = 'Inscrito'`,
      cursoId
    );
    let total = 0;
    for (const ins of inscritos) {
      total += await confirmarCargo(conn, { inscripcionId: ins.id }, `Curso tomado · ${cu.duracion_horas} h`);
      await conn.runAsync(`UPDATE inscripciones SET estado = 'Completada' WHERE id = ?`, ins.id);
      await notificar(ins.usuario_id, 'Curso finalizado', `"${cu.titulo}" finalizó. ¡Gracias por participar!`, '/mis-creditos', conn);
    }
    if (total > 0)
      await abonar(conn, usuarioId, total, `Curso: ${cu.titulo}`, `Impartido a ${inscritos.length} persona(s)`);
    await conn.runAsync(`UPDATE cursos SET estado = 'Finalizado' WHERE id = ?`, cursoId);
    await registrarBitacora(usuarioId, 'Curso finalizado', `${cu.titulo} (+${total})`, conn);
    return total;
  });
}

export async function cancelarCurso(usuarioId, cursoId) {
  return transaccion(async (conn) => {
    const cu = await conn.getFirstAsync('SELECT * FROM cursos WHERE id = ?', cursoId);
    if (!cu) throw new Error('El curso no existe.');
    if (cu.instructor_id !== usuarioId) throw new Error('Solo el instructor puede cancelar el curso.');
    if (cu.estado !== 'Programado') throw new Error(`El curso ya está ${cu.estado.toLowerCase()}.`);
    const inscritos = await conn.getAllAsync(
      `SELECT * FROM inscripciones WHERE curso_id = ? AND estado = 'Inscrito'`,
      cursoId
    );
    for (const ins of inscritos) {
      await liberarRetencion(conn, { inscripcionId: ins.id }, 'Curso cancelado');
      await conn.runAsync(`UPDATE inscripciones SET estado = 'Cancelada' WHERE id = ?`, ins.id);
      await notificar(ins.usuario_id, 'Curso cancelado', `"${cu.titulo}" se canceló y tus créditos fueron devueltos.`, '/mis-creditos', conn);
    }
    await conn.runAsync(`UPDATE cursos SET estado = 'Cancelado' WHERE id = ?`, cursoId);
    await registrarBitacora(usuarioId, 'Curso cancelado', cu.titulo, conn);
  });
}
