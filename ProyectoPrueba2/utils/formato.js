/**
 * Fechas en formato local 'YYYY-MM-DD HH:MM:SS' (se guardan así en SQLite)
 */

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGOS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

const dos = (n) => String(n).padStart(2, '0');

export function aTextoFecha(date) {
  return `${date.getFullYear()}-${dos(date.getMonth() + 1)}-${dos(date.getDate())} ${dos(
    date.getHours()
  )}:${dos(date.getMinutes())}:${dos(date.getSeconds())}`;
}

export function ahora() {
  return aTextoFecha(new Date());
}

export function hoyISO() {
  return ahora().slice(0, 10);
}

export function parsearFecha(texto) {
  if (!texto) return null;
  const [f, h = '00:00:00'] = String(texto).split(' ');
  const [y, m, d] = f.split('-').map(Number);
  const [hh, mm, ss] = h.split(':').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, hh || 0, mm || 0, ss || 0);
}

export function sumarDias(date, dias) {
  const d = new Date(date);
  d.setDate(d.getDate() + dias);
  return d;
}

function hora12(date) {
  let h = date.getHours();
  const ampm = h >= 12 ? 'pm' : 'am';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${dos(date.getMinutes())} ${ampm}`;
}

/** 25 sep 2026 */
export function fechaCorta(texto) {
  const d = parsearFecha(texto);
  if (!d) return '';
  return `${dos(d.getDate())} ${MESES_CORTOS[d.getMonth()]} ${d.getFullYear()}`;
}

/** 25 sep */
export function diaMes(texto) {
  const d = parsearFecha(texto);
  if (!d) return '';
  return `${dos(d.getDate())} ${MESES_CORTOS[d.getMonth()]}`;
}

/** 25 nov 2026, 10:14 am */
export function fechaHora(texto) {
  const d = parsearFecha(texto);
  if (!d) return '';
  return `${fechaCorta(texto)}, ${hora12(d)}`;
}

/** 02 dic, 5:00 pm */
export function diaMesHora(texto) {
  const d = parsearFecha(texto);
  if (!d) return '';
  return `${diaMes(texto)}, ${hora12(d)}`;
}

/** Mar 02 dic 2026, 5:00 pm */
export function fechaLarga(texto) {
  const d = parsearFecha(texto);
  if (!d) return '';
  return `${DIAS_CORTOS[d.getDay()]} ${fechaCorta(texto)}, ${hora12(d)}`;
}

/** 12 oct · 5:00 pm */
export function fechaPunto(texto) {
  const d = parsearFecha(texto);
  if (!d) return '';
  return `${d.getDate()} ${MESES_CORTOS[d.getMonth()]} · ${hora12(d)}`;
}

/** 10 de mayo de 2004 */
export function fechaNacimientoTexto(texto) {
  const d = parsearFecha(texto);
  if (!d) return 'Sin registrar';
  return `${d.getDate()} de ${MESES_LARGOS[d.getMonth()].toLowerCase()} de ${d.getFullYear()}`;
}

/** Noviembre 2026 */
export function mesAnio(texto) {
  const d = parsearFecha(texto);
  if (!d) return '';
  return `${MESES_LARGOS[d.getMonth()]} ${d.getFullYear()}`;
}

/** dd/mm/aaaa */
export function ddmmaaaa(texto) {
  const d = parsearFecha(texto);
  if (!d) return '';
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** hoy, 9:12 / ayer, 18:05 / 28 nov 2026 */
export function ultimoAcceso(texto) {
  const d = parsearFecha(texto);
  if (!d) return 'nunca';
  const hoy = new Date();
  const ayer = sumarDias(hoy, -1);
  const mismaFecha = (a, b) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const hm = `${d.getHours()}:${dos(d.getMinutes())}`;
  if (mismaFecha(d, hoy)) return `hoy, ${hm}`;
  if (mismaFecha(d, ayer)) return `ayer, ${hm}`;
  return fechaCorta(texto);
}

export function iniciales(nombre = '') {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}

/** "Leonardo Suárez" -> "Leonardo S." */
export function nombreCorto(nombre = '') {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length <= 1) return partes[0] || '';
  return `${partes[0]} ${partes[1][0]}.`;
}

export function textoCreditos(n) {
  const abs = Math.abs(n);
  return `${abs} ${abs === 1 ? 'crédito' : 'créditos'}`;
}

export function folio(id) {
  return `#INT-${String(id).padStart(4, '0')}`;
}

export function tamanoArchivo(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export { MESES_CORTOS, MESES_LARGOS };
