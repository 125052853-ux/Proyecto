
/**
 * Registro, inicio de sesión, recuperación y seguridad de la cuenta.
 */

import { getDb, transaccion, BONO_BIENVENIDA } from '../database/db';
import { generarSal, hashConSal } from '../utils/crypto';
import { ahora, aTextoFecha, parsearFecha } from '../utils/formato';

import {
  limpiar,
  validarCorreo,
  validarNombre,
  validarTelefono,
  validarContrasena,
  validarConfirmacion,
  validarPin,
  primerError,
  soloDigitos,
} from '../utils/validaciones';

import { registrarBitacora, notificar } from './actividad';
import { obtenerUsuario } from './usuarios';


/* ---------- Registro de participantes ---------- */

export async function registrarParticipante({
  nombre,
  correo,
  telefono,
  contrasena,
  confirmar,
  aceptoTerminos
}) {
  const error = primerError(
    validarNombre(nombre),
    validarCorreo(correo),
    validarTelefono(telefono),
    validarContrasena(contrasena),
    validarConfirmacion(contrasena, confirmar),
    aceptoTerminos ? null : 'Debes aceptar los términos y condiciones.'
  );

  if (error) throw new Error(error);

  const correoLimpio = limpiar(correo).toLowerCase();
  const db = getDb();

  const existe = await db.getFirstAsync(
    'SELECT id FROM usuarios WHERE correo = ?',
    correoLimpio
  );

  if (existe) {
    throw new Error('Ya existe una cuenta registrada con ese correo.');
  }

  return transaccion(async (conn) => {
    const sal = generarSal();
    const fecha = ahora();

    const r = await conn.runAsync(
      `INSERT INTO usuarios
       (nombre, correo, telefono, contrasena_hash, sal, rol, fecha_registro)
       VALUES (?, ?, ?, ?, ?, 'Participante', ?)`,
      limpiar(nombre),
      correoLimpio,
      limpiar(telefono),
      hashConSal(contrasena, sal),
      sal,
      fecha
    );

    const id = r.lastInsertRowId;

    await conn.runAsync(
      `INSERT INTO movimientos
       (usuario_id, tipo, cantidad, concepto, detalle, fecha)
       VALUES (?, 'Bono', ?, 'Bono de bienvenida', 'Créditos iniciales', ?)`,
      id,
      BONO_BIENVENIDA,
      fecha
    );

    await notificar(
      id,
      '¡Bienvenido!',
      `Recibiste ${BONO_BIENVENIDA} créditos de bienvenida.`,
      '/mis-creditos',
      conn
    );

    await registrarBitacora(
      id,
      'Registro',
      `Nuevo participante ${correoLimpio}`,
      conn
    );

    return id;
  });
}


/* ---------- Inicio de sesión ---------- */

export async function iniciarSesion(correo, contrasena) {
  const errCorreo = validarCorreo(correo);

  if (errCorreo) throw new Error(errCorreo);

  if (!contrasena) {
    throw new Error('La contraseña es obligatoria.');
  }

  const db = getDb();

  const u = await db.getFirstAsync(
    'SELECT * FROM usuarios WHERE correo = ?',
    limpiar(correo).toLowerCase()
  );

  if (!u) {
    throw new Error('Correo o contraseña incorrectos.');
  }

  // Comprobar contraseña sin contar intentos fallidos
  if (hashConSal(contrasena, u.sal) !== u.contrasena_hash) {
    throw new Error('Correo o contraseña incorrectos.');
  }

  if (!u.activo) {
    throw new Error('Tu cuenta está inactiva. Contacta a un administrador.');
  }

  // Verificación en dos pasos
  if (u.dos_pasos && u.pin_hash) {
    return {
      requierePin: true,
      usuarioId: u.id
    };
  }

  await completarAcceso(u.id);

  return {
    requierePin: false,
    usuario: await obtenerUsuario(u.id)
  };
}


/* ---------- Verificación del PIN ---------- */

export async function verificarPinAcceso(usuarioId, pin) {
  const u = await getDb().getFirstAsync(
    'SELECT id, sal, pin_hash FROM usuarios WHERE id = ?',
    usuarioId
  );

  if (!u || !u.pin_hash) {
    throw new Error('No hay verificación en dos pasos configurada.');
  }

  if (hashConSal(`pin:${pin}`, u.sal) !== u.pin_hash) {
    await registrarBitacora(
      usuarioId,
      'PIN incorrecto',
      'Fallo en verificación en dos pasos'
    );

    throw new Error('PIN de seguridad incorrecto.');
  }

  await completarAcceso(usuarioId);

  return obtenerUsuario(usuarioId);
}


/* ---------- Completar acceso ---------- */

async function completarAcceso(usuarioId) {
  await getDb().runAsync(
    'UPDATE usuarios SET ultimo_acceso = ? WHERE id = ?',
    ahora(),
    usuarioId
  );

  await registrarBitacora(
    usuarioId,
    'Inicio de sesión',
    ''
  );
}


/* ---------- Sesión recordada ---------- */

export async function guardarSesion(usuarioId) {
  await getDb().runAsync(
    `INSERT INTO ajustes (clave, valor)
     VALUES ('sesion', ?)
     ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor`,
    String(usuarioId)
  );
}


export async function leerSesion() {
  const r = await getDb().getFirstAsync(
    `SELECT valor FROM ajustes WHERE clave = 'sesion'`
  );

  if (!r?.valor) return null;

  const u = await obtenerUsuario(Number(r.valor));

  if (!u || !u.activo) {
    await borrarSesion();
    return null;
  }

  await getDb().runAsync(
    'UPDATE usuarios SET ultimo_acceso = ? WHERE id = ?',
    ahora(),
    u.id
  );

  return u;
}


export async function borrarSesion() {
  await getDb().runAsync(
    `DELETE FROM ajustes WHERE clave = 'sesion'`
  );
}


/* ---------- Recuperación de contraseña ---------- */

export async function verificarIdentidad(correo, telefono) {
  const err = primerError(
    validarCorreo(correo),
    validarTelefono(telefono)
  );

  if (err) throw new Error(err);

  const u = await getDb().getFirstAsync(
    'SELECT id, telefono, activo FROM usuarios WHERE correo = ?',
    limpiar(correo).toLowerCase()
  );

  const coincide =
    u &&
    soloDigitos(u.telefono).slice(-10) ===
    soloDigitos(telefono).slice(-10);

  if (!coincide) {
    throw new Error('Los datos no coinciden con ninguna cuenta registrada.');
  }

  if (!u.activo) {
    throw new Error('La cuenta está inactiva. Contacta a un administrador.');
  }

  return u.id;
}


export async function restablecerContrasena(usuarioId, nueva, confirmar) {
  const err = primerError(
    validarContrasena(nueva),
    validarConfirmacion(nueva, confirmar)
  );

  if (err) throw new Error(err);

  const sal = generarSal();

  await getDb().runAsync(
    'UPDATE usuarios SET contrasena_hash = ?, sal = ?, pin_hash = NULL, dos_pasos = 0 WHERE id = ?',
    hashConSal(nueva, sal),
    sal,
    usuarioId
  );

  await notificar(
    usuarioId,
    'Contraseña restablecida',
    'Tu contraseña se cambió desde la recuperación de cuenta.',
    null,
    getDb(),
    true
  );

  await registrarBitacora(
    usuarioId,
    'Recuperación de contraseña',
    ''
  );
}


/* ---------- Seguridad desde el perfil ---------- */

async function validarContrasenaActual(usuarioId, actual) {
  const u = await getDb().getFirstAsync(
    'SELECT sal, contrasena_hash FROM usuarios WHERE id = ?',
    usuarioId
  );

  if (!u || hashConSal(actual || '', u.sal) !== u.contrasena_hash) {
    throw new Error('La contraseña actual es incorrecta.');
  }

  return u;
}


export async function cambiarContrasena(
  usuarioId,
  actual,
  nueva,
  confirmar
) {
  await validarContrasenaActual(usuarioId, actual);

  const err = primerError(
    validarContrasena(nueva),
    validarConfirmacion(nueva, confirmar)
  );

  if (err) throw new Error(err);

  if (actual === nueva) {
    throw new Error('La nueva contraseña debe ser diferente a la actual.');
  }

  const u = await getDb().getFirstAsync(
    'SELECT sal FROM usuarios WHERE id = ?',
    usuarioId
  );

  // Se conserva la sal para que el PIN de verificación en dos pasos siga siendo válido
  await getDb().runAsync(
    'UPDATE usuarios SET contrasena_hash = ? WHERE id = ?',
    hashConSal(nueva, u.sal),
    usuarioId
  );

  await notificar(
    usuarioId,
    'Contraseña actualizada',
    'Tu contraseña se cambió correctamente.',
    null,
    getDb(),
    true
  );

  await registrarBitacora(
    usuarioId,
    'Cambio de contraseña',
    ''
  );
}


/* ---------- Activar verificación en dos pasos ---------- */

export async function activarDosPasos(
  usuarioId,
  contrasena,
  pin,
  confirmarPin
) {
  const u = await validarContrasenaActual(usuarioId, contrasena);

  const err = primerError(
    validarPin(pin),
    pin === confirmarPin ? null : 'Los PIN no coinciden.'
  );

  if (err) throw new Error(err);

  await getDb().runAsync(
    'UPDATE usuarios SET dos_pasos = 1, pin_hash = ? WHERE id = ?',
    hashConSal(`pin:${pin}`, u.sal),
    usuarioId
  );

  await registrarBitacora(
    usuarioId,
    'Verificación en dos pasos',
    'Activada'
  );
}


/* ---------- Desactivar verificación en dos pasos ---------- */

export async function desactivarDosPasos(usuarioId, contrasena) {
  await validarContrasenaActual(usuarioId, contrasena);

  await getDb().runAsync(
    'UPDATE usuarios SET dos_pasos = 0, pin_hash = NULL WHERE id = ?',
    usuarioId
  );

  await registrarBitacora(
    usuarioId,
    'Verificación en dos pasos',
    'Desactivada'
  );
}


/* ---------- Verificación de correo ---------- */

export async function enviarCodigoVerificacion(usuarioId) {
  const u = await getDb().getFirstAsync(
    'SELECT sal, correo, correo_verificado FROM usuarios WHERE id = ?',
    usuarioId
  );

  if (!u) {
    throw new Error('Usuario no encontrado.');
  }

  if (u.correo_verificado) {
    throw new Error('Tu correo ya está verificado.');
  }

  const codigo = String(
    Math.floor(100000 + Math.random() * 900000)
  );

  const expira = aTextoFecha(
    new Date(Date.now() + 15 * 60000)
  );

  await getDb().runAsync(
    'UPDATE usuarios SET codigo_verificacion_hash = ?, codigo_expira = ? WHERE id = ?',
    hashConSal(`codigo:${codigo}`, u.sal),
    expira,
    usuarioId
  );

  await notificar(
    usuarioId,
    'Código de verificación',
    `Tu código para verificar ${u.correo} es ${codigo}. Vence en 15 minutos.`,
    null,
    getDb(),
    true
  );
}


/* ---------- Confirmar correo ---------- */

export async function verificarCorreo(usuarioId, codigo) {
  const u = await getDb().getFirstAsync(
    `SELECT sal, codigo_verificacion_hash, codigo_expira
     FROM usuarios WHERE id = ?`,
    usuarioId
  );

  if (!u?.codigo_verificacion_hash) {
    throw new Error('Primero solicita un código de verificación.');
  }

  const exp = parsearFecha(u.codigo_expira);

  if (!exp || exp < new Date()) {
    throw new Error('El código venció. Solicita uno nuevo.');
  }

  if (
    hashConSal(`codigo:${limpiar(codigo)}`, u.sal) !==
    u.codigo_verificacion_hash
  ) {
    throw new Error('El código es incorrecto.');
  }

  await getDb().runAsync(
    `UPDATE usuarios
     SET correo_verificado = 1,
         codigo_verificacion_hash = NULL,
         codigo_expira = NULL
     WHERE id = ?`,
    usuarioId
  );

  await registrarBitacora(
    usuarioId,
    'Correo verificado',
    ''
  );
}
