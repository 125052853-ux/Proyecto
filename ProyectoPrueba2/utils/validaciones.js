/**
validación de formularios 
 */

export const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function limpiar(texto) {
  return String(texto ?? '').trim();
}

export function validarCorreo(correo) {
  const c = limpiar(correo);
  if (!c) return 'El correo electrónico es obligatorio.';
  if (!REGEX_CORREO.test(c)) return 'Ingresa un correo electrónico válido.';
  return null;
}

export function validarNombre(nombre) {
  const n = limpiar(nombre);
  if (!n) return 'El nombre completo es obligatorio.';
  if (n.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
  if (n.length > 80) return 'El nombre no puede superar 80 caracteres.';
  if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ.' ]+$/.test(n)) return 'El nombre solo puede contener letras y espacios.';
  return null;
}

export function validarTelefono(telefono, obligatorio = true) {
  const t = limpiar(telefono);
  if (!t) return obligatorio ? 'El teléfono es obligatorio.' : null;
  const digitos = t.replace(/\D/g, '');
  if (!/^[+\d\s()-]+$/.test(t) || digitos.length < 10 || digitos.length > 13)
    return 'Ingresa un teléfono válido (10 a 13 dígitos).';
  return null;
}

export function soloDigitos(texto) {
  return String(texto ?? '').replace(/\D/g, '');
}

/** Mínimo 8 caracteres, al menos una letra y un número */
export function validarContrasena(contrasena) {
  const c = String(contrasena ?? '');
  if (!c) return 'La contraseña es obligatoria.';
  if (c.length < 8) return 'La contraseña debe tener mínimo 8 caracteres.';
  if (!/[A-Za-z]/.test(c) || !/\d/.test(c)) return 'La contraseña debe incluir letras y números.';
  return null;
}

export function validarConfirmacion(contrasena, confirmar) {
  if (!confirmar) return 'Confirma tu contraseña.';
  if (contrasena !== confirmar) return 'Las contraseñas no coinciden.';
  return null;
}

export function validarTexto(texto, campo, min = 3, max = 300) {
  const t = limpiar(texto);
  if (!t) return `${campo} es obligatorio.`;
  if (t.length < min) return `${campo} debe tener al menos ${min} caracteres.`;
  if (t.length > max) return `${campo} no puede superar ${max} caracteres.`;
  return null;
}

export function validarPin(pin) {
  if (!/^\d{4,6}$/.test(String(pin ?? ''))) return 'El PIN debe tener de 4 a 6 dígitos.';
  return null;
}

/** Devuelve el primer error de una lista o null */
export function primerError(...errores) {
  return errores.find(Boolean) || null;
}
