
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { File, Directory, Paths } from 'expo-file-system';
import ModalBase from './ModalBase';
import Input from './Input';
import Button from './Button';
import DatePickerModal from './DatePickerModal';
import { colors, spacing, borderRadius, typography } from '../styles/theme';
import { avisar, confirmar } from '../utils/dialogos';
import { fechaNacimientoTexto, fechaHora, hoyISO } from '../utils/formato';
import { actualizarPerfil, actualizarFoto, actualizarPreferencias } from '../services/usuarios';
import {
  cambiarContrasena,
  activarDosPasos,
  desactivarDosPasos,
  enviarCodigoVerificacion,
  verificarCorreo,
} from '../services/auth';
import {
  listarNotificaciones,
  marcarTodasLeidas,
  eliminarNotificaciones,
} from '../services/actividad';

function MensajeError({ texto }) {
  if (!texto) return null;
  return <Text style={styles.error}>{texto}</Text>;
}

/* ---------------- Editar perfil ---------------- */
export function EditarPerfilModal({ visible, usuario, onClose, onGuardado, conDatosExtra = true }) {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [fecha, setFecha] = useState(null);
  const [ciudad, setCiudad] = useState('');
  const [bio, setBio] = useState('');
  const [verCalendario, setVerCalendario] = useState(false);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (visible && usuario) {
      setNombre(usuario.nombre || '');
      setTelefono(usuario.telefono || '');
      setFecha(usuario.fecha_nacimiento || null);
      setCiudad(usuario.ciudad || '');
      setBio(usuario.biografia || '');
      setError('');
    }
  }, [visible, usuario]);

  const guardar = async () => {
    setGuardando(true);
    try {
      await actualizarPerfil(usuario.id, {
        nombre,
        telefono,
        fecha_nacimiento: fecha,
        ciudad,
        biografia: bio,
      });
      onGuardado && (await onGuardado());
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <ModalBase visible={visible} titulo="Editar perfil" subtitulo="Actualiza tu información personal" onClose={onClose}>
      <Input label="Nombre completo" value={nombre} onChangeText={setNombre} placeholder="Nombre completo" />
      <Input
        label="Teléfono"
        value={telefono}
        onChangeText={setTelefono}
        placeholder="+52 000 000 0000"
        keyboardType="phone-pad"
      />
      {conDatosExtra ? (
        <>
          <View style={styles.grupo}>
            <Text style={styles.etiqueta}>Fecha de nacimiento</Text>
            <TouchableOpacity style={styles.selector} onPress={() => setVerCalendario(true)} activeOpacity={0.7}>
              <Text style={fecha ? styles.selectorTexto : styles.selectorPlaceholder}>
                {fecha ? fechaNacimientoTexto(fecha) : 'Selecciona tu fecha'}
              </Text>
              <Text>📅</Text>
            </TouchableOpacity>
          </View>
          <Input label="Ciudad" value={ciudad} onChangeText={setCiudad} placeholder="Ej. Querétaro" />
          <Input
            label="Sobre mí"
            value={bio}
            onChangeText={setBio}
            placeholder="Cuéntale a la comunidad sobre ti"
            multiline
            charLimit={300}
          />
        </>
      ) : null}
      <MensajeError texto={error} />
      <Button title={guardando ? 'Guardando...' : 'Guardar cambios'} disabled={guardando} onPress={guardar} />
      <DatePickerModal
        visible={verCalendario}
        titulo="Fecha de nacimiento"
        valor={fecha || '2000-01-01 00:00:00'}
        maximo={hoyISO()}
        permitirAnio
        onConfirm={setFecha}
        onClose={() => setVerCalendario(false)}
      />
    </ModalBase>
  );
}

/* ---------------- Cambiar contraseña ---------------- */
export function CambiarContrasenaModal({ visible, usuario, onClose }) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmarNueva, setConfirmarNueva] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setActual('');
      setNueva('');
      setConfirmarNueva('');
      setError('');
    }
  }, [visible]);

  const guardar = async () => {
    try {
      await cambiarContrasena(usuario.id, actual, nueva, confirmarNueva);
      onClose();
      avisar('Contraseña actualizada', 'Usa tu nueva contraseña la próxima vez que inicies sesión.');
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <ModalBase visible={visible} titulo="Cambiar contraseña" subtitulo="Actualiza tu contraseña de acceso" onClose={onClose}>
      <Input label="Contraseña actual" value={actual} onChangeText={setActual} secureTextEntry placeholder="Contraseña actual" />
      <Input label="Nueva contraseña" value={nueva} onChangeText={setNueva} secureTextEntry placeholder="Mínimo 8 caracteres, letras y números" />
      <Input label="Confirmar nueva contraseña" value={confirmarNueva} onChangeText={setConfirmarNueva} secureTextEntry placeholder="Repite la nueva contraseña" />
      <MensajeError texto={error} />
      <Button title="Actualizar contraseña" onPress={guardar} />
    </ModalBase>
  );
}

/* ---------------- Verificación en dos pasos (PIN) ---------------- */
export function DosPasosModal({ visible, usuario, onClose, onCambio }) {
  const [contrasena, setContrasena] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState('');
  const activo = !!usuario?.dos_pasos;

  useEffect(() => {
    if (visible) {
      setContrasena('');
      setPin('');
      setPin2('');
      setError('');
    }
  }, [visible]);

  const guardar = async () => {
    try {
      if (activo) await desactivarDosPasos(usuario.id, contrasena);
      else await activarDosPasos(usuario.id, contrasena, pin, pin2);
      onCambio && (await onCambio());
      onClose();
      avisar(
        activo ? 'Verificación desactivada' : 'Verificación activada',
        activo ? 'Ya no se pedirá PIN al iniciar sesión.' : 'A partir de ahora se pedirá tu PIN después de la contraseña.'
      );
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <ModalBase
      visible={visible}
      titulo="Verificación en dos pasos"
      subtitulo={activo ? 'Estado: activada' : 'Estado: desactivada'}
      onClose={onClose}
    >
      <Text style={styles.info}>
        {activo
          ? 'Para desactivar la verificación confirma tu contraseña.'
          : 'Crea un PIN de seguridad de 4 a 6 dígitos. Se pedirá cada vez que inicies sesión, además de tu contraseña.'}
      </Text>
      <Input label="Contraseña" value={contrasena} onChangeText={setContrasena} secureTextEntry placeholder="Tu contraseña actual" />
      {!activo ? (
        <>
          <Input label="PIN de seguridad" value={pin} onChangeText={setPin} secureTextEntry keyboardType="number-pad" placeholder="4 a 6 dígitos" />
          <Input label="Confirmar PIN" value={pin2} onChangeText={setPin2} secureTextEntry keyboardType="number-pad" placeholder="Repite el PIN" />
        </>
      ) : null}
      <MensajeError texto={error} />
      <Button
        title={activo ? 'Desactivar verificación' : 'Activar verificación'}
        variant={activo ? 'destructive' : 'primary'}
        onPress={guardar}
      />
    </ModalBase>
  );
}

/* ---------------- Verificar correo ---------------- */
export function VerificarCorreoModal({ visible, usuario, onClose, onVerificado }) {
  const [codigo, setCodigo] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setCodigo('');
      setEnviado(false);
      setError('');
    }
  }, [visible]);

  const enviar = async () => {
    try {
      await enviarCodigoVerificacion(usuario.id);
      setEnviado(true);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };

  const verificar = async () => {
    try {
      await verificarCorreo(usuario.id, codigo);
      onVerificado && (await onVerificado());
      onClose();
      avisar('Correo verificado', `${usuario.correo} quedó verificado.`);
    } catch (e) {
      setError(e.message);
    }
  };

  if (usuario?.correo_verificado) {
    return (
      <ModalBase visible={visible} titulo="Verificar correo electrónico" onClose={onClose}>
        <Text style={styles.info}>✅ Tu correo {usuario.correo} ya está verificado.</Text>
      </ModalBase>
    );
  }

  return (
    <ModalBase visible={visible} titulo="Verificar correo electrónico" subtitulo={usuario?.correo} onClose={onClose}>
      <Text style={styles.info}>
        Generaremos un código de 6 dígitos y lo enviaremos a tu bandeja de notificaciones de la app
        (Perfil › ⚙️ › Notificaciones). El código vence en 15 minutos.
      </Text>
      <Button title={enviado ? 'Reenviar código' : 'Enviar código'} variant={enviado ? 'secondary' : 'primary'} onPress={enviar} />
      {enviado ? (
        <View style={{ marginTop: spacing.lg }}>
          <Input label="Código de verificación" value={codigo} onChangeText={setCodigo} keyboardType="number-pad" placeholder="000000" />
          <Button title="Verificar" onPress={verificar} />
        </View>
      ) : null}
      <MensajeError texto={error} />
    </ModalBase>
  );
}

/* ---------------- Notificaciones ---------------- */
export function NotificacionesModal({ visible, usuario, onClose, onCambio }) {
  const [lista, setLista] = useState([]);
  const [activas, setActivas] = useState(true);

  const cargar = async () => {
    if (!usuario?.id) return;
    setLista(await listarNotificaciones(usuario.id));
  };

  useEffect(() => {
    if (visible && usuario?.id) {
      setActivas(!!usuario.notificaciones);
      cargar().then(() => marcarTodasLeidas(usuario.id));
    }
  }, [visible]);

  const alternar = async (v) => {
    setActivas(v);
    await actualizarPreferencias(usuario.id, { notificaciones: v });
    onCambio && (await onCambio());
    await cargar();
  };

  const limpiarTodo = async () => {
    if (!(await confirmar('Borrar notificaciones', '¿Eliminar todas tus notificaciones?', 'Borrar', true))) return;
    await eliminarNotificaciones(usuario.id);
    await cargar();
  };

  return (
    <ModalBase visible={visible} titulo="Notificaciones" subtitulo="Gestiona tus notificaciones" onClose={onClose}>
      <View style={styles.filaSwitch}>
        <View style={{ flex: 1 }}>
          <Text style={styles.etiqueta}>Recibir notificaciones</Text>
          <Text style={styles.info}>Solicitudes, intercambios, créditos y calificaciones.</Text>
        </View>
        <Switch value={activas} onValueChange={alternar} trackColor={{ true: colors.primary }} />
      </View>

      {lista.length === 0 ? (
        <Text style={[styles.info, { textAlign: 'center', marginVertical: spacing.xl }]}>No tienes notificaciones.</Text>
      ) : (
        lista.map((n) => (
          <TouchableOpacity
            key={n.id}
            style={[styles.notif, !n.leida && styles.notifNueva]}
            activeOpacity={n.ruta ? 0.7 : 1}
            onPress={() => {
              if (!n.ruta || usuario.rol !== 'Participante') return;
              onClose();
              setTimeout(() => router.push(n.ruta), 300);
            }}
          >
            <Text style={styles.notifTitulo}>{n.titulo}</Text>
            <Text style={styles.notifMensaje}>{n.mensaje}</Text>
            <Text style={styles.notifFecha}>
              {fechaHora(n.fecha)}
              {n.ruta && usuario.rol === 'Participante' ? '  ·  Ver ›' : ''}
            </Text>
          </TouchableOpacity>
        ))
      )}
      {lista.length > 0 ? <Button title="Borrar todas" variant="danger" onPress={limpiarTodo} /> : null}
    </ModalBase>
  );
}

/* ---------------- Foto de perfil ---------------- */
export async function seleccionarFotoPerfil(usuarioId) {
  const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted) {
    avisar('Permiso requerido', 'Autoriza el acceso a tus fotos para cambiar la imagen de perfil.');
    return null;
  }
  const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.5,
  });
  if (r.canceled || !r.assets?.length) return null;
  const origen = new File(r.assets[0].uri);
  const dir = new Directory(Paths.document, 'fotos');
  if (!dir.exists) dir.create();
  const destino = new File(dir, `perfil-${usuarioId}-${Date.now()}.jpg`);
  await origen.copy(destino);
  await actualizarFoto(usuarioId, destino.uri);
  return destino.uri;
}

const styles = StyleSheet.create({
  grupo: {
    marginBottom: spacing.lg,
  },
  etiqueta: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semiBold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 50,
  },
  selectorTexto: {
    color: colors.textPrimary,
    fontSize: typography.fontSizes.md,
  },
  selectorPlaceholder: {
    color: colors.textMuted,
    fontSize: typography.fontSizes.md,
  },
  error: {
    color: colors.dangerText,
    backgroundColor: colors.dangerBg,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    marginBottom: spacing.md,
    fontSize: typography.fontSizes.sm,
  },
  info: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.sm,
    lineHeight: 19,
    marginBottom: spacing.md,
  },
  filaSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  notif: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  notifNueva: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  notifTitulo: {
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    fontSize: typography.fontSizes.sm,
  },
  notifMensaje: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.sm,
    marginTop: 2,
  },
  notifFecha: {
    color: colors.textMuted,
    fontSize: typography.fontSizes.xs,
    marginTop: 4,
  },
});
