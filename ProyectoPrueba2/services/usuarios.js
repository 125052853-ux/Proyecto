/**
 * Administración de participantes, administradores y perfil propio.
 */
import { getDb, transaccion, BONO_BIENVENIDA, PERMISOS_ADMIN_POR_DEFECTO } from '../database/db';
import { generarSal, hashConSal } from '../utils/crypto';
import { ahora } from '../utils/formato';
import {
  limpiar,
  validarCorreo,
  validarNombre,
  validarTelefono,
  validarContrasena,
  primerError,
} from '../utils/validaciones';
import { registrarBitacora, notificar } from './actividad';

export const ROLES = ['Root', 'Administrador', 'Participante'];

function normalizar(u) {
  if (!u) return null;
  let permisos = {};
  try {
    permisos = JSON.parse(u.permisos || '{}');
  } catch (e) {
    permisos = {};
  }
  const { contrasena_hash, sal, pin_hash, codigo_verificacion_hash, ...resto } = u;
  return { ...resto, permisos, activo: !!u.activo, dos_pasos: !!u.dos_pasos, notificaciones: !!u.notificaciones };
}

/** ¿El usuario puede realizar la acción administrativa indicada? */
export function puede(usuario, permiso) {
  if (!usuario) return false;
  if (usuario.rol === 'Root') return true;
  if (usuario.rol !== 'Administrador') return false;
  return !!usuario.permisos?.[permiso];
}

export function rutaInicio(usuario) {
  if (!usuario) return '/';
  if (usuario.rol === 'Root') return '/(root)/administradores';
  if (usuario.rol === 'Administrador') {
    // Primera pestaña a la que tiene permiso
    if (puede(usuario, 'usuarios')) return '/(admin)/(tabs)/usuarios';
    if (puede(usuario, 'categorias')) return '/(admin)/(tabs)/categorias';
    if (puede(usuario, 'reportes')) return '/(admin)/(tabs)/reportes';
    return '/(admin)/(tabs)/perfil';
  }
  return '/(tabs)/inicio';
}

export function rutaPerfil(usuario) {
  if (usuario?.rol === 'Root') return '/(root)/perfil';
  if (usuario?.rol === 'Administrador') return '/(admin)/(tabs)/perfil';
  return '/(tabs)/perfil';
}

export async function obtenerUsuario(id) {
  const u = await getDb().getFirstAsync('SELECT * FROM usuarios WHERE id = ?', id);
  return normalizar(u);
}

export async function listarUsuarios() {
  const filas = await getDb().getAllAsync('SELECT * FROM usuarios ORDER BY nombre COLLATE NOCASE');
  return filas.map(normalizar);
}

export async function listarAdministradores() {
  const filas = await getDb().getAllAsync(
    `SELECT * FROM usuarios WHERE rol IN ('Root','Administrador')
     ORDER BY CASE rol WHEN 'Root' THEN 0 ELSE 1 END, nombre COLLATE NOCASE`
  );
  return filas.map(normalizar);
}

export async function detalleUsuario(id) {
  const db = getDb();
  const u = await obtenerUsuario(id);
  if (!u) return null;
  const saldo = await db.getFirstAsync('SELECT COALESCE(SUM(cantidad),0) AS s FROM movimientos WHERE usuario_id = ?', id);
  const hab = await db.getFirstAsync('SELECT COUNT(*) AS n FROM habilidades WHERE usuario_id = ?', id);
  const serv = await db.getFirstAsync(`SELECT COUNT(*) AS n FROM servicios WHERE usuario_id = ? AND estado <> 'Eliminado'`, id);
  const inter = await db.getFirstAsync(
    `SELECT COUNT(*) AS n FROM intercambios WHERE (oferente_id = ? OR receptor_id = ?) AND estado = 'Completado'`,
    id,
    id
  );
  const cal = await db.getFirstAsync(
    'SELECT ROUND(AVG(estrellas),1) AS p, COUNT(*) AS n FROM calificaciones WHERE evaluado_id = ?',
    id
  );
  return {
    ...u,
    saldo: saldo.s,
    habilidades: hab.n,
    servicios: serv.n,
    intercambios: inter.n,
    promedio: cal.p || 0,
    resenas: cal.n,
  };
}

/** Reglas: solo Root crea administradores o Root; un administrador solo crea participantes. */
function validarPermisoSobreRol(actor, rolDestino) {
  if (!actor) throw new Error('Debes iniciar sesión.');
  if (rolDestino === 'Participante') {
    if (!puede(actor, 'usuarios')) throw new Error('No tienes permiso para gestionar usuarios.');
    return;
  }
  if (actor.rol !== 'Root' && !puede(actor, 'administradores'))
    throw new Error('Solo un usuario Root puede gestionar administradores.');
  if (rolDestino === 'Root' && actor.rol !== 'Root')
    throw new Error('Solo un usuario Root puede asignar el rol Root.');
}

export async function crearUsuario(actor, { nombre, correo, telefono, contrasena, rol, activo = true, permisos }) {
  if (!ROLES.includes(rol)) throw new Error('Selecciona un rol válido.');
  validarPermisoSobreRol(actor, rol);
  const err = primerError(
    validarNombre(nombre),
    validarCorreo(correo),
    validarTelefono(telefono, false),
    validarContrasena(contrasena)
  );
  if (err) throw new Error(err);
  const correoLimpio = limpiar(correo).toLowerCase();
  const db = getDb();
  if (await db.getFirstAsync('SELECT id FROM usuarios WHERE correo = ?', correoLimpio))
    throw new Error('Ya existe un usuario con ese correo.');

  let permisosFinales = {};
  if (rol === 'Root') permisosFinales = { usuarios: true, categorias: true, reportes: true, administradores: true };
  if (rol === 'Administrador') {
    permisosFinales = { ...PERMISOS_ADMIN_POR_DEFECTO, ...(permisos || {}) };
    if (!Object.values(permisosFinales).some(Boolean))
      throw new Error('Un administrador debe tener al menos un permiso.');
  }

  return transaccion(async (conn) => {
    const sal = generarSal();
    const fecha = ahora();
    const r = await conn.runAsync(
      `INSERT INTO usuarios (nombre, correo, telefono, contrasena_hash, sal, rol, activo, permisos, fecha_registro)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      limpiar(nombre),
      correoLimpio,
      limpiar(telefono) || null,
      hashConSal(contrasena, sal),
      sal,
      rol,
      activo ? 1 : 0,
      JSON.stringify(permisosFinales),
      fecha
    );
    const id = r.lastInsertRowId;
    if (rol === 'Participante') {
      await conn.runAsync(
        `INSERT INTO movimientos (usuario_id, tipo, cantidad, concepto, detalle, fecha)
         VALUES (?, 'Bono', ?, 'Bono de bienvenida', 'Créditos iniciales', ?)`,
        id,
        BONO_BIENVENIDA,
        fecha
      );
    }
    await registrarBitacora(actor.id, 'Alta de usuario', `${correoLimpio} (${rol})`, conn);
    return id;
  });
}

async function contarRootActivos(excluirId) {
  const r = await getDb().getFirstAsync(
    `SELECT COUNT(*) AS n FROM usuarios WHERE rol = 'Root' AND activo = 1 AND id <> ?`,
    excluirId
  );
  return r.n;
}

export async function actualizarAdministrador(actor, id, { nombre, correo, telefono, contrasena, rol, activo, permisos }) {
  const actual = await obtenerUsuario(id);
  if (!actual) throw new Error('Usuario no encontrado.');
  validarPermisoSobreRol(actor, actual.rol);
  validarPermisoSobreRol(actor, rol);
  const err = primerError(
    validarNombre(nombre),
    validarCorreo(correo),
    validarTelefono(telefono, false),
    contrasena ? validarContrasena(contrasena) : null
  );
  if (err) throw new Error(err);
  const correoLimpio = limpiar(correo).toLowerCase();
  const dup = await getDb().getFirstAsync('SELECT id FROM usuarios WHERE correo = ? AND id <> ?', correoLimpio, id);
  if (dup) throw new Error('Ya existe otro usuario con ese correo.');
  if (actual.rol === 'Root' && (rol !== 'Root' || !activo) && (await contarRootActivos(id)) === 0)
    throw new Error('Debe existir al menos un usuario Root activo.');
  if (id === actor.id && (!activo || rol !== actor.rol))
    throw new Error('No puedes desactivarte ni cambiar tu propio rol.');
  if (actual.rol === 'Participante' && rol !== 'Participante') {
    const act = await getDb().getFirstAsync(
      `SELECT COUNT(*) AS n FROM intercambios WHERE (oferente_id = ? OR receptor_id = ?) AND estado IN ('En curso','Por confirmar')`,
      id,
      id
    );
    if (act.n > 0) throw new Error('El participante tiene intercambios en curso; no puede cambiar de rol.');
  }

  let permisosFinales = {};
  if (rol === 'Root') permisosFinales = { usuarios: true, categorias: true, reportes: true, administradores: true };
  if (rol === 'Administrador') {
    permisosFinales = { ...PERMISOS_ADMIN_POR_DEFECTO, ...(permisos || {}) };
    if (!Object.values(permisosFinales).some(Boolean))
      throw new Error('Un administrador debe tener al menos un permiso.');
  }

  await transaccion(async (conn) => {
    await conn.runAsync(
      'UPDATE usuarios SET nombre = ?, correo = ?, telefono = ?, rol = ?, activo = ?, permisos = ? WHERE id = ?',
      limpiar(nombre),
      correoLimpio,
      limpiar(telefono) || null,
      rol,
      activo ? 1 : 0,
      JSON.stringify(permisosFinales),
      id
    );
    if (contrasena) {
      const u = await conn.getFirstAsync('SELECT sal FROM usuarios WHERE id = ?', id);
      await conn.runAsync('UPDATE usuarios SET contrasena_hash = ? WHERE id = ?', hashConSal(contrasena, u.sal), id);
    }
    await registrarBitacora(actor.id, 'Edición de usuario', `${correoLimpio} (${rol})`, conn);
  });
}

export async function cambiarEstadoUsuario(actor, id, activo) {
  const u = await obtenerUsuario(id);
  if (!u) throw new Error('Usuario no encontrado.');
  validarPermisoSobreRol(actor, u.rol);
  if (u.id === actor.id) throw new Error('No puedes cambiar el estado de tu propia cuenta.');
  if (!activo && u.rol === 'Root' && (await contarRootActivos(id)) === 0)
    throw new Error('Debe existir al menos un usuario Root activo.');
  if (!activo) {
    const act = await getDb().getFirstAsync(
      `SELECT COUNT(*) AS n FROM intercambios WHERE (oferente_id = ? OR receptor_id = ?) AND estado IN ('En curso','Por confirmar')`,
      id,
      id
    );
    if (act.n > 0) throw new Error('No se puede desactivar: el usuario tiene intercambios en curso.');
  }
  await transaccion(async (conn) => {
    await conn.runAsync('UPDATE usuarios SET activo = ? WHERE id = ?', activo ? 1 : 0, id);
    if (!activo) {
      // Sus servicios dejan de mostrarse y sus solicitudes pendientes se cancelan
      await conn.runAsync(`UPDATE servicios SET estado = 'Pausado' WHERE usuario_id = ? AND estado = 'Disponible'`, id);
      await conn.runAsync(
        `UPDATE solicitudes SET estado = 'Cancelada', motivo = 'Cuenta desactivada', fecha_respuesta = ?
         WHERE (solicitante_id = ? OR oferente_id = ?) AND estado = 'Pendiente'`,
        ahora(),
        id,
        id
      );
    }
    await registrarBitacora(actor.id, activo ? 'Activación de usuario' : 'Desactivación de usuario', u.correo, conn);
  });
}

export async function eliminarUsuario(actor, id) {
  const u = await obtenerUsuario(id);
  if (!u) throw new Error('Usuario no encontrado.');
  validarPermisoSobreRol(actor, u.rol);
  if (u.id === actor.id) throw new Error('No puedes eliminar tu propia cuenta.');
  if (u.rol === 'Root' && (await contarRootActivos(id)) === 0)
    throw new Error('Debe existir al menos un usuario Root activo.');
  const db = getDb();
  const historial = await db.getFirstAsync(
    `SELECT
       (SELECT COUNT(*) FROM solicitudes WHERE solicitante_id = ?1 OR oferente_id = ?1) +
       (SELECT COUNT(*) FROM intercambios WHERE oferente_id = ?1 OR receptor_id = ?1) +
       (SELECT COUNT(*) FROM cursos WHERE instructor_id = ?1) +
       (SELECT COUNT(*) FROM inscripciones WHERE usuario_id = ?1) +
       (SELECT COUNT(*) FROM calificaciones WHERE evaluador_id = ?1 OR evaluado_id = ?1) AS n`,
    id
  );
  if (historial.n > 0)
    throw new Error('El usuario tiene historial de solicitudes o intercambios. Para conservar la integridad de la información, desactívalo en lugar de eliminarlo.');
  await transaccion(async (conn) => {
    await conn.runAsync('DELETE FROM usuarios WHERE id = ?', id);
    await registrarBitacora(actor.id, 'Baja de usuario', `${u.correo} (${u.rol})`, conn);
  });
}

/* ---------- Perfil propio ---------- */

export async function actualizarPerfil(id, { nombre, telefono, fecha_nacimiento, ciudad, biografia }) {
  const err = primerError(
    validarNombre(nombre),
    validarTelefono(telefono, false),
    biografia && limpiar(biografia).length > 300 ? 'La biografía no puede superar 300 caracteres.' : null,
    ciudad && limpiar(ciudad).length > 60 ? 'La ciudad no puede superar 60 caracteres.' : null
  );
  if (err) throw new Error(err);
  if (fecha_nacimiento) {
    const anio = Number(fecha_nacimiento.slice(0, 4));
    const edad = new Date().getFullYear() - anio;
    if (edad < 15) throw new Error('Debes tener al menos 15 años para participar.');
  }
  await getDb().runAsync(
    'UPDATE usuarios SET nombre = ?, telefono = ?, fecha_nacimiento = ?, ciudad = ?, biografia = ? WHERE id = ?',
    limpiar(nombre),
    limpiar(telefono) || null,
    fecha_nacimiento || null,
    limpiar(ciudad) || null,
    limpiar(biografia) || null,
    id
  );
  await registrarBitacora(id, 'Actualización de perfil', '');
}

export async function actualizarFoto(id, uri) {
  await getDb().runAsync('UPDATE usuarios SET foto_uri = ? WHERE id = ?', uri, id);
}

export async function actualizarPreferencias(id, { notificaciones, tema }) {
  if (tema && !['claro', 'oscuro', 'sistema'].includes(tema)) throw new Error('Tema no válido.');
  const u = await obtenerUsuario(id);
  await getDb().runAsync(
    'UPDATE usuarios SET notificaciones = ?, tema = ? WHERE id = ?',
    (notificaciones ?? u.notificaciones) ? 1 : 0,
    tema ?? u.tema,
    id
  );
  if (notificaciones === true && !u.notificaciones)
    await notificar(id, 'Notificaciones activadas', 'Recibirás avisos de tus solicitudes e intercambios.');
}
