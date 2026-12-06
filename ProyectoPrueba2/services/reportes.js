/**
  datos para gráficas y generación de reportes
 */
import { File, Directory, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { getDb } from '../database/db';
import { ahora, aTextoFecha, sumarDias, ddmmaaaa } from '../utils/formato';
import { registrarBitacora } from './actividad';
import { puede } from './usuarios';

export const TIPOS_REPORTE = [
  { id: 'usuarios', etiqueta: 'Reporte de usuarios' },
  { id: 'participantes', etiqueta: 'Reporte de participantes' },
  { id: 'habilidades', etiqueta: 'Reporte de habilidades' },
  { id: 'solicitudes', etiqueta: 'Reporte de solicitudes' },
  { id: 'intercambios', etiqueta: 'Reporte de intercambios y créditos' },
  { id: 'general', etiqueta: 'Reporte general' },
];

export const PERIODOS = [
  { id: 'mes', etiqueta: 'Este mes' },
  { id: 'trimestre', etiqueta: 'Últimos 3 meses' },
  { id: 'anio', etiqueta: 'Este año' },
  { id: 'todo', etiqueta: 'Todo' },
];

export function rangoPeriodo(periodo) {
  const hoy = new Date();
  let desde;
  if (periodo === 'mes') desde = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  else if (periodo === 'trimestre') desde = sumarDias(hoy, -90);
  else if (periodo === 'anio') desde = new Date(hoy.getFullYear(), 0, 1);
  else desde = new Date(2000, 0, 1);
  desde.setHours(0, 0, 0, 0);
  const hasta = new Date(hoy);
  hasta.setHours(23, 59, 59, 0);
  return { desde: aTextoFecha(desde), hasta: aTextoFecha(hasta) };
}

/** Indicadores principales del sistema (tarjetas del dashboard). */
export async function indicadores() {
  return getDb().getFirstAsync(
    `SELECT
       (SELECT COUNT(*) FROM usuarios) AS usuarios,
       (SELECT COUNT(*) FROM usuarios WHERE rol = 'Participante') AS participantes,
       (SELECT COUNT(*) FROM usuarios WHERE rol = 'Participante' AND activo = 1) AS participantes_activos,
       (SELECT COUNT(*) FROM usuarios WHERE rol IN ('Root','Administrador')) AS administradores,
       (SELECT COUNT(*) FROM usuarios WHERE activo = 1) AS activos,
       (SELECT COUNT(*) FROM categorias) AS categorias,
       (SELECT COUNT(*) FROM habilidades) AS habilidades,
       (SELECT COUNT(*) FROM servicios WHERE estado = 'Disponible') AS servicios,
       (SELECT COUNT(*) FROM solicitudes WHERE estado = 'Pendiente') AS solicitudes_pendientes,
       (SELECT COUNT(*) FROM intercambios WHERE estado = 'Completado') AS intercambios_completados,
       (SELECT COALESCE(SUM(horas),0) FROM intercambios WHERE estado = 'Completado') AS horas_intercambiadas`
  );
}

/** Datos de la gráfica "Resumen general" para un rango de fechas. */
export async function resumenPorRango(desde, hasta) {
  const r = await getDb().getFirstAsync(
    `SELECT
       (SELECT COUNT(*) FROM usuarios WHERE fecha_registro BETWEEN ?1 AND ?2) AS usuarios,
       (SELECT COUNT(*) FROM usuarios WHERE rol = 'Participante' AND fecha_registro BETWEEN ?1 AND ?2) AS participantes,
       (SELECT COUNT(*) FROM categorias WHERE fecha_creacion BETWEEN ?1 AND ?2) AS categorias,
       (SELECT COUNT(*) FROM habilidades WHERE fecha_registro BETWEEN ?1 AND ?2) AS habilidades,
       (SELECT COUNT(*) FROM solicitudes WHERE fecha_solicitud BETWEEN ?1 AND ?2) AS solicitudes`,
    desde,
    hasta
  );
  return [
    { label: 'Usuarios', value: r.usuarios, color: '#1D3B8B' },
    { label: 'Participantes', value: r.participantes, color: '#10B981' },
    { label: 'Categorías', value: r.categorias, color: '#F97316' },
    { label: 'Habilidades', value: r.habilidades, color: '#8B5CF6' },
    { label: 'Solicitudes', value: r.solicitudes, color: '#BE123C' },
  ];
}

/** Intercambios completados por categoría (segunda gráfica). */
export async function intercambiosPorCategoria(desde, hasta) {
  return getDb().getAllAsync(
    `SELECT c.nombre AS label, c.tipo, COUNT(i.id) AS value
     FROM categorias c
     LEFT JOIN servicios s ON s.categoria_id = c.id
     LEFT JOIN intercambios i ON i.servicio_id = s.id AND i.estado = 'Completado' AND i.fecha_fin BETWEEN ? AND ?
     GROUP BY c.id ORDER BY value DESC, c.nombre`,
    desde,
    hasta
  );
}

/* ---------- Datos de cada reporte ---------- */

async function datosReporte(tipo, desde, hasta) {
  const db = getDb();
  if (tipo === 'usuarios') {
    const filas = await db.getAllAsync(
      `SELECT id, nombre, correo, COALESCE(telefono,'') AS telefono, rol,
         CASE activo WHEN 1 THEN 'Activo' ELSE 'Inactivo' END AS estado, fecha_registro, COALESCE(ultimo_acceso,'') AS ultimo_acceso
       FROM usuarios WHERE fecha_registro BETWEEN ? AND ? ORDER BY rol, nombre`,
      desde,
      hasta
    );
    return {
      titulo: 'Reporte de usuarios',
      columnas: ['ID', 'Nombre', 'Correo', 'Teléfono', 'Rol', 'Estado', 'Registro', 'Último acceso'],
      filas: filas.map((f) => [f.id, f.nombre, f.correo, f.telefono, f.rol, f.estado, f.fecha_registro, f.ultimo_acceso]),
    };
  }
  if (tipo === 'participantes') {
    const filas = await db.getAllAsync(
      `SELECT u.id, u.nombre, u.correo, CASE u.activo WHEN 1 THEN 'Activo' ELSE 'Inactivo' END AS estado,
         (SELECT COUNT(*) FROM habilidades h WHERE h.usuario_id = u.id) AS habilidades,
         (SELECT COUNT(*) FROM servicios s WHERE s.usuario_id = u.id AND s.estado = 'Disponible') AS servicios,
         (SELECT COUNT(*) FROM intercambios i WHERE (i.oferente_id = u.id OR i.receptor_id = u.id) AND i.estado = 'Completado') AS intercambios,
         (SELECT COALESCE(SUM(cantidad),0) FROM movimientos m WHERE m.usuario_id = u.id) AS saldo,
         (SELECT COALESCE(ROUND(AVG(estrellas),1),0) FROM calificaciones c WHERE c.evaluado_id = u.id) AS calificacion
       FROM usuarios u WHERE u.rol = 'Participante' AND u.fecha_registro BETWEEN ? AND ? ORDER BY u.nombre`,
      desde,
      hasta
    );
    return {
      titulo: 'Reporte de participantes',
      columnas: ['ID', 'Nombre', 'Correo', 'Estado', 'Habilidades', 'Servicios', 'Intercambios', 'Saldo', 'Calificación'],
      filas: filas.map((f) => [f.id, f.nombre, f.correo, f.estado, f.habilidades, f.servicios, f.intercambios, f.saldo, f.calificacion]),
    };
  }
  if (tipo === 'habilidades') {
    const filas = await db.getAllAsync(
      `SELECT h.id, h.nombre, c.nombre AS categoria, h.nivel, u.nombre AS participante, h.fecha_registro
       FROM habilidades h JOIN categorias c ON c.id = h.categoria_id JOIN usuarios u ON u.id = h.usuario_id
       WHERE h.fecha_registro BETWEEN ? AND ? ORDER BY c.nombre, h.nombre`,
      desde,
      hasta
    );
    return {
      titulo: 'Reporte de habilidades',
      columnas: ['ID', 'Habilidad', 'Categoría', 'Nivel', 'Participante', 'Registro'],
      filas: filas.map((f) => [f.id, f.nombre, f.categoria, f.nivel, f.participante, f.fecha_registro]),
    };
  }
  if (tipo === 'solicitudes') {
    const filas = await db.getAllAsync(
      `SELECT so.id, s.titulo, us.nombre AS solicitante, uo.nombre AS oferente, so.horas, so.estado, so.fecha_solicitud,
         COALESCE(so.fecha_respuesta,'') AS fecha_respuesta
       FROM solicitudes so JOIN servicios s ON s.id = so.servicio_id
       JOIN usuarios us ON us.id = so.solicitante_id JOIN usuarios uo ON uo.id = so.oferente_id
       WHERE so.fecha_solicitud BETWEEN ? AND ? ORDER BY so.fecha_solicitud DESC`,
      desde,
      hasta
    );
    return {
      titulo: 'Reporte de solicitudes',
      columnas: ['ID', 'Servicio', 'Solicitante', 'Oferente', 'Horas', 'Estado', 'Fecha', 'Respuesta'],
      filas: filas.map((f) => [f.id, f.titulo, f.solicitante, f.oferente, f.horas, f.estado, f.fecha_solicitud, f.fecha_respuesta]),
    };
  }
  if (tipo === 'intercambios') {
    const filas = await db.getAllAsync(
      `SELECT i.id, s.titulo, uo.nombre AS oferente, ur.nombre AS receptor, i.horas, i.modalidad, i.estado,
         i.fecha_programada, COALESCE(i.fecha_fin,'') AS fecha_fin
       FROM intercambios i JOIN servicios s ON s.id = i.servicio_id
       JOIN usuarios uo ON uo.id = i.oferente_id JOIN usuarios ur ON ur.id = i.receptor_id
       WHERE i.fecha_inicio BETWEEN ? AND ? ORDER BY i.fecha_inicio DESC`,
      desde,
      hasta
    );
    return {
      titulo: 'Reporte de intercambios y créditos',
      columnas: ['Folio', 'Servicio', 'Ofrece', 'Recibe', 'Horas/Créditos', 'Modalidad', 'Estado', 'Programado', 'Finalizado'],
      filas: filas.map((f) => [`INT-${String(f.id).padStart(4, '0')}`, f.titulo, f.oferente, f.receptor, f.horas, f.modalidad, f.estado, f.fecha_programada, f.fecha_fin]),
    };
  }
  // general
  const ind = await indicadores();
  const rango = await resumenPorRango(desde, hasta);
  const creditos = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(CASE WHEN tipo = 'Bono' THEN cantidad END),0) AS bonos,
       COALESCE(SUM(CASE WHEN tipo = 'Abono' THEN cantidad END),0) AS abonos,
       COALESCE(SUM(CASE WHEN tipo = 'Retención' THEN -cantidad END),0) AS retenidos
     FROM movimientos WHERE fecha BETWEEN ? AND ?`,
    desde,
    hasta
  );
  const actividad = await db.getFirstAsync('SELECT COUNT(*) AS n FROM bitacora WHERE fecha BETWEEN ? AND ?', desde, hasta);
  return {
    titulo: 'Reporte general',
    columnas: ['Indicador', 'Valor'],
    filas: [
      ['Usuarios registrados (total)', ind.usuarios],
      ['Participantes activos', ind.participantes_activos],
      ['Administradores', ind.administradores],
      ['Categorías', ind.categorias],
      ['Habilidades registradas', ind.habilidades],
      ['Servicios disponibles', ind.servicios],
      ['Solicitudes pendientes', ind.solicitudes_pendientes],
      ['Intercambios completados', ind.intercambios_completados],
      ['Horas intercambiadas', ind.horas_intercambiadas],
      ...rango.map((r) => [`${r.label} nuevos en el periodo`, r.value]),
      ['Créditos de bienvenida otorgados (periodo)', creditos.bonos],
      ['Créditos ganados por servicios (periodo)', creditos.abonos],
      ['Créditos retenidos actualmente (periodo)', creditos.retenidos],
      ['Acciones registradas en bitácora (periodo)', actividad.n],
    ],
  };
}

/* ---------- Construcción de archivos ---------- */

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function construirCSV({ columnas, filas }) {
  const celda = (v) => {
    const s = String(v ?? '');
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [columnas, ...filas].map((f) => f.map(celda).join(',')).join('\r\n');
}

function construirXLS({ titulo, columnas, filas }) {
  const fila = (valores, estilo = '') =>
    `<Row>${valores
      .map((v) => {
        const num = typeof v === 'number';
        return `<Cell${estilo}><Data ss:Type="${num ? 'Number' : 'String'}">${esc(v)}</Data></Cell>`;
      })
      .join('')}</Row>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles><Style ss:ID="h"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#1D3B8B" ss:Pattern="Solid"/></Style></Styles>
<Worksheet ss:Name="${esc(titulo.slice(0, 30))}"><Table>
${fila(columnas, ' ss:StyleID="h"')}
${filas.map((f) => fila(f)).join('\n')}
</Table></Worksheet></Workbook>`;
}

function construirHTML({ titulo, columnas, filas }, desde, hasta, autor) {
  return `<html><head><meta charset="utf-8"/><style>
body{font-family:Helvetica,Arial,sans-serif;color:#0F172A;padding:24px}
h1{color:#1D3B8B;font-size:22px;margin:0}
.sub{color:#64748B;font-size:12px;margin:4px 0 18px}
table{width:100%;border-collapse:collapse;font-size:11px}
th{background:#1D3B8B;color:#fff;text-align:left;padding:6px}
td{border-bottom:1px solid #E2E8F0;padding:6px}
tr:nth-child(even) td{background:#F8FAFC}
.pie{margin-top:16px;color:#94A3B8;font-size:10px}
</style></head><body>
<h1>Banco de Tiempo y Talento</h1>
<div class="sub">${esc(titulo)} · Periodo ${ddmmaaaa(desde)} – ${ddmmaaaa(hasta)} · Generado por ${esc(autor)} el ${ddmmaaaa(ahora())}</div>
<table><thead><tr>${columnas.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
<tbody>${
    filas.length
      ? filas.map((f) => `<tr>${f.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${columnas.length}">Sin registros en el periodo seleccionado.</td></tr>`
  }</tbody></table>
<div class="pie">Total de registros: ${filas.length}</div>
</body></html>`;
}

function carpetaReportes() {
  const dir = new Directory(Paths.document, 'reportes');
  if (!dir.exists) dir.create();
  return dir;
}

export async function generarReporte(actor, { tipo, formato, desde, hasta }) {
  if (!puede(actor, 'reportes')) throw new Error('No tienes permiso para generar reportes.');
  if (!TIPOS_REPORTE.some((t) => t.id === tipo)) throw new Error('Selecciona un tipo de reporte.');
  if (!['pdf', 'excel', 'csv'].includes(formato)) throw new Error('Selecciona un formato.');
  if (!desde || !hasta) throw new Error('Selecciona el rango de fechas.');
  if (desde > hasta) throw new Error('La fecha inicial no puede ser mayor que la fecha final.');

  const datos = await datosReporte(tipo, desde, hasta);
  const marca = ahora().replace(/[-: ]/g, '').slice(0, 14);
  const extension = formato === 'pdf' ? 'pdf' : formato === 'excel' ? 'xls' : 'csv';
  const nombre = `reporte-${tipo}-${marca}.${extension}`;
  const dir = carpetaReportes();
  const destino = new File(dir, nombre);
  if (destino.exists) destino.delete();

  if (formato === 'pdf') {
    const { uri } = await Print.printToFileAsync({ html: construirHTML(datos, desde, hasta, actor.nombre) });
    const temporal = new File(uri);
    await temporal.move(destino);
  } else {
    destino.create();
    await destino.write(formato === 'csv' ? construirCSV(datos) : construirXLS(datos));
  }
  const archivo = new File(dir, nombre);
  const tamano = archivo.size || 0;
  await getDb().runAsync(
    'INSERT INTO reportes_generados (usuario_id, nombre_archivo, tipo, formato, uri, tamano, fecha) VALUES (?, ?, ?, ?, ?, ?, ?)',
    actor.id,
    nombre,
    tipo,
    formato,
    archivo.uri,
    tamano,
    ahora()
  );
  await registrarBitacora(actor.id, 'Reporte generado', nombre);
  return { uri: archivo.uri, nombre, registros: datos.filas.length };
}

export async function listarReportesRecientes(usuarioId) {
  const filas = await getDb().getAllAsync(
    'SELECT * FROM reportes_generados WHERE usuario_id = ? ORDER BY fecha DESC, id DESC LIMIT 10',
    usuarioId
  );
  return filas.map((f) => ({ ...f, existe: new File(f.uri).exists }));
}

export async function compartirReporte(uri, formato) {
  if (!new File(uri).exists) throw new Error('El archivo ya no existe en el dispositivo. Genera el reporte de nuevo.');
  if (!(await Sharing.isAvailableAsync())) throw new Error('Compartir archivos no está disponible en este dispositivo.');
  const mimeType =
    formato === 'pdf' ? 'application/pdf' : formato === 'excel' ? 'application/vnd.ms-excel' : 'text/csv';
  await Sharing.shareAsync(uri, { mimeType, dialogTitle: 'Guardar o compartir reporte' });
}

export async function eliminarReporte(usuarioId, id) {
  const r = await getDb().getFirstAsync('SELECT * FROM reportes_generados WHERE id = ? AND usuario_id = ?', id, usuarioId);
  if (!r) return;
  const f = new File(r.uri);
  if (f.exists) f.delete();
  await getDb().runAsync('DELETE FROM reportes_generados WHERE id = ?', id);
}
