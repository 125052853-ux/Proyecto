/**
 * Conexión  a SQLite.
 */
import * as SQLite from 'expo-sqlite';
import { ahora, aTextoFecha, sumarDias } from '../utils/formato';
import { generarSal, hashConSal } from '../utils/crypto';

const NOMBRE_BD = 'banco_tiempo_talento.db';
const VERSION_ESQUEMA = 1;

export const BONO_BIENVENIDA = 5;

let db = null;
let iniciando = null;

export function getDb() {
  if (!db) throw new Error('La base de datos aún no está inicializada.');
  return db;
}

const ESQUEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL UNIQUE COLLATE NOCASE,
  telefono TEXT,
  contrasena_hash TEXT NOT NULL,
  sal TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('Root','Administrador','Participante')),
  activo INTEGER NOT NULL DEFAULT 1,
  permisos TEXT NOT NULL DEFAULT '{}',
  fecha_nacimiento TEXT,
  ciudad TEXT,
  biografia TEXT,
  foto_uri TEXT,
  correo_verificado INTEGER NOT NULL DEFAULT 0,
  codigo_verificacion_hash TEXT,
  codigo_expira TEXT,
  dos_pasos INTEGER NOT NULL DEFAULT 0,
  pin_hash TEXT,
  notificaciones INTEGER NOT NULL DEFAULT 1,
  tema TEXT NOT NULL DEFAULT 'sistema',
  intentos_fallidos INTEGER NOT NULL DEFAULT 0,
  bloqueado_hasta TEXT,
  ultimo_acceso TEXT,
  fecha_registro TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE COLLATE NOCASE,
  descripcion TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'tech',
  fecha_creacion TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS habilidades (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  categoria_id INTEGER NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
  nombre TEXT NOT NULL,
  nivel TEXT NOT NULL CHECK (nivel IN ('Básico','Intermedio','Avanzado')),
  descripcion TEXT NOT NULL,
  fecha_registro TEXT NOT NULL,
  UNIQUE (usuario_id, nombre)
);

CREATE TABLE IF NOT EXISTS servicios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  categoria_id INTEGER NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
  titulo TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  disponibilidad TEXT,
  estado TEXT NOT NULL DEFAULT 'Disponible' CHECK (estado IN ('Disponible','Pausado','Eliminado')),
  fecha_publicacion TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS solicitudes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  servicio_id INTEGER NOT NULL REFERENCES servicios(id),
  solicitante_id INTEGER NOT NULL REFERENCES usuarios(id),
  oferente_id INTEGER NOT NULL REFERENCES usuarios(id),
  mensaje TEXT NOT NULL,
  horas INTEGER NOT NULL CHECK (horas BETWEEN 1 AND 8),
  estado TEXT NOT NULL DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente','Aceptada','Rechazada','Cancelada')),
  motivo TEXT,
  fecha_solicitud TEXT NOT NULL,
  fecha_respuesta TEXT
);

CREATE TABLE IF NOT EXISTS intercambios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  solicitud_id INTEGER NOT NULL UNIQUE REFERENCES solicitudes(id),
  servicio_id INTEGER NOT NULL REFERENCES servicios(id),
  oferente_id INTEGER NOT NULL REFERENCES usuarios(id),
  receptor_id INTEGER NOT NULL REFERENCES usuarios(id),
  horas INTEGER NOT NULL,
  fecha_programada TEXT NOT NULL,
  modalidad TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'En curso' CHECK (estado IN ('En curso','Por confirmar','Completado','Cancelado')),
  confirmado_oferente INTEGER NOT NULL DEFAULT 0,
  confirmado_receptor INTEGER NOT NULL DEFAULT 0,
  fecha_inicio TEXT NOT NULL,
  fecha_por_confirmar TEXT,
  fecha_fin TEXT,
  cancelado_por INTEGER,
  motivo_cancelacion TEXT
);

CREATE TABLE IF NOT EXISTS movimientos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('Bono','Retención','Cargo','Abono','Reembolso','Liberada')),
  cantidad INTEGER NOT NULL,
  concepto TEXT NOT NULL,
  detalle TEXT,
  intercambio_id INTEGER REFERENCES intercambios(id),
  inscripcion_id INTEGER,
  fecha TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS calificaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  intercambio_id INTEGER NOT NULL REFERENCES intercambios(id),
  evaluador_id INTEGER NOT NULL REFERENCES usuarios(id),
  evaluado_id INTEGER NOT NULL REFERENCES usuarios(id),
  estrellas INTEGER NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
  comentario TEXT,
  aspectos TEXT,
  fecha TEXT NOT NULL,
  fecha_edicion TEXT,
  UNIQUE (intercambio_id, evaluador_id)
);

CREATE TABLE IF NOT EXISTS favoritos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  servicio_id INTEGER REFERENCES servicios(id) ON DELETE CASCADE,
  favorito_usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  fecha TEXT NOT NULL,
  CHECK ((servicio_id IS NULL) <> (favorito_usuario_id IS NULL)),
  UNIQUE (usuario_id, servicio_id),
  UNIQUE (usuario_id, favorito_usuario_id)
);

CREATE TABLE IF NOT EXISTS cursos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  instructor_id INTEGER NOT NULL REFERENCES usuarios(id),
  categoria_id INTEGER NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
  titulo TEXT NOT NULL,
  descripcion TEXT,
  fecha_hora TEXT NOT NULL,
  duracion_horas INTEGER NOT NULL CHECK (duracion_horas BETWEEN 1 AND 8),
  cupo_max INTEGER NOT NULL CHECK (cupo_max BETWEEN 1 AND 50),
  estado TEXT NOT NULL DEFAULT 'Programado' CHECK (estado IN ('Programado','Finalizado','Cancelado')),
  fecha_creacion TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inscripciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  curso_id INTEGER NOT NULL REFERENCES cursos(id),
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  estado TEXT NOT NULL DEFAULT 'Inscrito' CHECK (estado IN ('Inscrito','Cancelada','Completada')),
  fecha TEXT NOT NULL,
  UNIQUE (curso_id, usuario_id)
);

CREATE TABLE IF NOT EXISTS notificaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  mensaje TEXT NOT NULL,
  ruta TEXT,
  leida INTEGER NOT NULL DEFAULT 0,
  fecha TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bitacora (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER,
  accion TEXT NOT NULL,
  detalle TEXT,
  fecha TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reportes_generados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nombre_archivo TEXT NOT NULL,
  tipo TEXT NOT NULL,
  formato TEXT NOT NULL,
  uri TEXT NOT NULL,
  tamano INTEGER NOT NULL DEFAULT 0,
  fecha TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ajustes (
  clave TEXT PRIMARY KEY,
  valor TEXT
);

CREATE INDEX IF NOT EXISTS idx_mov_usuario ON movimientos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_sol_solicitante ON solicitudes(solicitante_id);
CREATE INDEX IF NOT EXISTS idx_sol_oferente ON solicitudes(oferente_id);
CREATE INDEX IF NOT EXISTS idx_int_oferente ON intercambios(oferente_id);
CREATE INDEX IF NOT EXISTS idx_int_receptor ON intercambios(receptor_id);
CREATE INDEX IF NOT EXISTS idx_serv_usuario ON servicios(usuario_id);
CREATE INDEX IF NOT EXISTS idx_notif_usuario ON notificaciones(usuario_id);
`;

export const PERMISOS_ADMIN_POR_DEFECTO = {
  usuarios: true,
  categorias: true,
  reportes: true,
  administradores: false,
};

async function insertarUsuario(conn, u) {
  const sal = generarSal();
  const r = await conn.runAsync(
    `INSERT INTO usuarios (nombre, correo, telefono, contrasena_hash, sal, rol, permisos, ciudad, biografia,
       fecha_nacimiento, correo_verificado, fecha_registro)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    u.nombre,
    u.correo,
    u.telefono,
    hashConSal(u.contrasena, sal),
    sal,
    u.rol,
    JSON.stringify(u.permisos || {}),
    u.ciudad || null,
    u.biografia || null,
    u.fechaNacimiento || null,
    u.fecha
  );
  return r.lastInsertRowId;
}

async function sembrarDatos(conn) {
  const fecha = ahora();
  const total = await conn.getFirstAsync('SELECT COUNT(*) AS n FROM usuarios');
  if (total.n > 0) return;

  await insertarUsuario(conn, {
    nombre: 'Antonio Ramirez Regla', correo: 'root@banco.com', telefono: '+52 442 100 0001',
    contrasena: 'Root1234', rol: 'Root',
    permisos: { usuarios: true, categorias: true, reportes: true, administradores: true }, fecha,
  });
  await insertarUsuario(conn, {
    nombre: 'Leonardo Suárez', correo: 'admin@banco.com', telefono: '+52 442 100 0002',
    contrasena: 'Admin1234', rol: 'Administrador', permisos: PERMISOS_ADMIN_POR_DEFECTO, fecha,
  });

  const participantes = [
    { nombre: 'Jorge Barrera', correo: 'jorge@banco.com', telefono: '+52 442 200 0003', ciudad: 'Querétaro',
      biografia: 'Estudiante de ingeniería, me gusta enseñar programación.', fechaNacimiento: '2004-05-10 00:00:00' },
    { nombre: 'Antonio Ramírez', correo: 'antonio@banco.com', telefono: '+52 448 103 0355', ciudad: 'Querétaro',
      biografia: 'Diseñador gráfico y apoyo en matemáticas.', fechaNacimiento: '2003-09-21 00:00:00' },
    { nombre: 'Ana López', correo: 'ana@banco.com', telefono: '+52 442 300 0005', ciudad: 'San Juan del Río',
      biografia: 'Profesora de inglés y guitarrista.', fechaNacimiento: '2001-02-14 00:00:00' },
  ];
  const ids = [];
  for (const p of participantes) {
    const id = await insertarUsuario(conn, { ...p, contrasena: 'Banco1234', rol: 'Participante', fecha });
    ids.push(id);
    await conn.runAsync(
      `INSERT INTO movimientos (usuario_id, tipo, cantidad, concepto, detalle, fecha) VALUES (?, 'Bono', ?, ?, ?, ?)`,
      id, BONO_BIENVENIDA, 'Bono de bienvenida', 'Créditos iniciales', fecha
    );
  }

  const categorias = [
    ['Tecnología', 'Habilidades relacionadas con programación, software, hardware y herramientas digitales.', 'tech'],
    ['Idiomas', 'Aprendizaje y práctica de idiomas extranjeros.', 'languages'],
    ['Diseño', 'Habilidades de diseño gráfico, diseño web y edición multimedia.', 'design'],
    ['Educación', 'Conocimientos y habilidades en enseñanza y aprendizaje.', 'education'],
    ['Música', 'Habilidades musicales, instrumentos y producción de audio.', 'music'],
  ];
  const cat = {};
  for (const [nombre, descripcion, tipo] of categorias) {
    const r = await conn.runAsync(
      'INSERT INTO categorias (nombre, descripcion, tipo, fecha_creacion) VALUES (?, ?, ?, ?)',
      nombre, descripcion, tipo, fecha
    );
    cat[tipo] = r.lastInsertRowId;
  }

  const [jorge, antonio, ana] = ids;
  const habilidades = [
    [jorge, cat.tech, 'Programación en Python', 'Avanzado', 'Te enseño lo básico de Python, estructuras y ejercicios.'],
    [jorge, cat.languages, 'Inglés técnico', 'Intermedio', 'Lectura y vocabulario técnico en inglés.'],
    [antonio, cat.design, 'Diseño de logos', 'Avanzado', 'Creación de logos simples y profesionales.'],
    [antonio, cat.education, 'Matemáticas', 'Avanzado', 'Álgebra, cálculo y resolución de ejercicios.'],
    [ana, cat.languages, 'Inglés conversacional', 'Avanzado', 'Conversaciones en inglés para mejorar tu fluidez.'],
    [ana, cat.music, 'Guitarra acústica', 'Intermedio', 'Acordes básicos, rasgueos y canciones sencillas.'],
  ];
  for (const h of habilidades) {
    await conn.runAsync(
      'INSERT INTO habilidades (usuario_id, categoria_id, nombre, nivel, descripcion, fecha_registro) VALUES (?, ?, ?, ?, ?, ?)',
      ...h, fecha
    );
  }

  const servicios = [
    [jorge, cat.tech, 'Clases de programación en Python', 'Te enseño lo básico de Python, estructuras y ejercicios.', 'Tardes entre semana'],
    [antonio, cat.design, 'Diseño de logos', 'Creación de logos simples y profesionales para tus proyectos.', 'Fines de semana'],
    [antonio, cat.education, 'Apoyo en matemáticas', 'Explicación de temas de álgebra, cálculo y ejercicios.', 'Mañanas'],
    [ana, cat.languages, 'Práctica de inglés', 'Conversaciones en inglés para mejorar tu fluidez.', 'Lunes a viernes'],
    [ana, cat.music, 'Clases de guitarra', 'Aprende tus primeras canciones en guitarra acústica.', 'Fines de semana'],
  ];
  for (const s of servicios) {
    await conn.runAsync(
      'INSERT INTO servicios (usuario_id, categoria_id, titulo, descripcion, disponibilidad, fecha_publicacion) VALUES (?, ?, ?, ?, ?, ?)',
      ...s, fecha
    );
  }

  const fechaCurso = sumarDias(new Date(), 7);
  fechaCurso.setHours(17, 0, 0, 0);
  await conn.runAsync(
    `INSERT INTO cursos (instructor_id, categoria_id, titulo, descripcion, fecha_hora, duracion_horas, cupo_max, fecha_creacion)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    jorge, cat.tech, 'Introducción a Python', 'Curso grupal en línea para principiantes.',
    aTextoFecha(fechaCurso), 2, 12, fecha
  );

  await conn.runAsync(
    `INSERT INTO bitacora (usuario_id, accion, detalle, fecha) VALUES (NULL, 'Sistema', 'Base de datos inicializada', ?)`,
    fecha
  );
}

export async function initDatabase() {
  if (db) return db;
  if (iniciando) return iniciando;
  iniciando = (async () => {
    const conn = await SQLite.openDatabaseAsync(NOMBRE_BD);
    await conn.execAsync(ESQUEMA);
    const v = await conn.getFirstAsync('PRAGMA user_version');
    if ((v?.user_version || 0) < VERSION_ESQUEMA) {
      await conn.withTransactionAsync(async () => {
        await sembrarDatos(conn);
      });
      await conn.execAsync(`PRAGMA user_version = ${VERSION_ESQUEMA}`);
    }
    db = conn;
    return conn;
  })();
  return iniciando;
}

/** Transacción sobre la conexión principal (respeta las llaves foráneas). */
export async function transaccion(fn) {
  const conn = getDb();
  let resultado;
  await conn.withTransactionAsync(async () => {
    resultado = await fn(conn);
  });
  return resultado;
}
