import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  StatusBar,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { colors } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';
import { crearUsuario, actualizarAdministrador, obtenerUsuario } from '../../services/usuarios';
import { PERMISOS_ADMIN_POR_DEFECTO } from '../../database/db';
import { avisar } from '../../utils/dialogos';

export default function AgregarAdministradorScreen() {
  const { id } = useLocalSearchParams();
  const editando = !!id;
  const { usuario, refrescarUsuario } = useAuth();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [rol, setRol] = useState('Administrador');
  const [activo, setActivo] = useState(true);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [permisos, setPermisos] = useState({ ...PERMISOS_ADMIN_POR_DEFECTO });

  useEffect(() => {
    if (!editando) return;
    (async () => {
      const u = await obtenerUsuario(Number(id));
      if (!u) {
        avisar('Usuario no encontrado', '', () => router.back());
        return;
      }
      setNombre(u.nombre);
      setCorreo(u.correo);
      setRol(u.rol);
      setActivo(u.activo);
      if (u.rol === 'Administrador') setPermisos({ ...PERMISOS_ADMIN_POR_DEFECTO, ...u.permisos });
    })();
  }, [id]);

  const cambiarPermiso = (permiso) => {
    setPermisos({
      ...permisos,
      [permiso]: !permisos[permiso],
    });
  };

  const guardar = async () => {
    setError('');
    setGuardando(true);
    try {
      const datos = { nombre, correo, contrasena, rol, activo, permisos };
      if (editando) {
        await actualizarAdministrador(usuario, Number(id), datos);
        if (Number(id) === usuario.id) await refrescarUsuario();
      } else {
        await crearUsuario(usuario, datos);
      }
      avisar(
        editando ? 'Cambios guardados' : 'Usuario registrado',
        `${nombre.trim()} · ${rol}${activo ? '' : ' (inactivo)'}`,
        () => router.back()
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  };

  // Se invocan como funciones para que los TextInput no pierdan el foco al escribir
  const Campo = ({ titulo, placeholder, icono, secureTextEntry, value, onChangeText, keyboardType }) => (
    <View style={styles.campo} key={titulo}>
      <Text style={styles.label}>{titulo}</Text>

      <View style={styles.inputContainer}>
        <Ionicons name={icono} size={15} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          secureTextEntry={secureTextEntry}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === 'email-address' || secureTextEntry ? 'none' : 'words'}
        />
      </View>
    </View>
  );

  const Permiso = ({ titulo, permiso }) => (
    <TouchableOpacity
      key={permiso}
      style={styles.permiso}
      onPress={() => cambiarPermiso(permiso)}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.checkbox,
          permisos[permiso] && styles.checkboxActivo,
        ]}
      >
        {permisos[permiso] && (
          <Ionicons name="checkmark" size={13} color="#FFFFFF" />
        )}
      </View>

      <Text style={styles.textoPermiso}>{titulo}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={21} color="#FFFFFF" />
        </TouchableOpacity>

        <View>
          <Text style={styles.headerTitle}>{editando ? 'Editar usuario' : 'Agregar administrador'}</Text>
          <Text style={styles.headerSubtitle}>
            {editando ? 'Modifica rol, permisos y acceso' : 'Registra un nuevo administrador'}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.formCard}>
          {Campo({
            titulo: 'Nombre completo',
            placeholder: 'Ej. Antonio Ramirez',
            icono: 'person',
            value: nombre,
            onChangeText: setNombre,
          })}

          {Campo({
            titulo: 'Correo electrónico',
            placeholder: 'correo@upq.edu.mx',
            icono: 'mail',
            value: correo,
            onChangeText: setCorreo,
            keyboardType: 'email-address',
          })}

          {Campo({
            titulo: editando ? 'Nueva contraseña (opcional)' : 'Contraseña',
            placeholder: editando ? 'Déjala vacía para conservarla' : 'Mínimo 8 caracteres',
            icono: 'lock-closed',
            secureTextEntry: true,
            value: contrasena,
            onChangeText: setContrasena,
          })}

          <View style={styles.seccion}>
            <Text style={styles.label}>Rol</Text>

            <View style={styles.rolesContainer}>
              {['Root', 'Administrador', 'Participante'].map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => setRol(item)}
                  style={[
                    styles.rolButton,
                    rol === item && styles.rolActivo,
                  ]}
                >
                  <Text
                    style={[
                      styles.rolTexto,
                      rol === item && styles.rolTextoActivo,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {rol === 'Administrador' ? (
            <View style={styles.seccion}>
              <Text style={styles.label}>Permisos</Text>
              {Permiso({ titulo: 'Gestionar usuarios', permiso: 'usuarios' })}
              {Permiso({ titulo: 'Gestionar categorías', permiso: 'categorias' })}
              {Permiso({ titulo: 'Consultar y descargar reportes', permiso: 'reportes' })}
              {Permiso({ titulo: 'Gestionar administradores', permiso: 'administradores' })}
            </View>
          ) : null}

          <View style={styles.cuentaContainer}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cuentaTitulo}>Cuenta activa</Text>
              <Text style={styles.cuentaSubtitulo}>
                {activo ? 'Puede iniciar sesión' : 'No podrá iniciar sesión'}
              </Text>
            </View>
            <Switch value={activo} onValueChange={setActivo} trackColor={{ true: colors.primary }} />
          </View>
        </Card>

        {error ? (
          <Text style={{ color: colors.dangerText, backgroundColor: colors.dangerBg, borderRadius: 8, padding: 10, marginBottom: 12, fontSize: 13 }}>
            {error}
          </Text>
        ) : null}

        <View style={styles.botonesContainer}>
          <Button
            title="Cancelar"
            variant="secondary"
            style={styles.botonCancelar}
            textStyle={styles.botonTexto}
            onPress={() => router.back()}
          />

          <Button
            title={editando ? 'Guardar cambios' : 'Guardar administrador'}
            icon={<Ionicons name="checkmark" size={16} color="#FFFFFF" />}
            style={styles.botonGuardar}
            textStyle={styles.botonTextoBlanco}
            disabled={guardando}
            onPress={guardar}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  header: {
    height: 58,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  backButton: {
    marginRight: 10,
    padding: 3,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#D5DDF0',
    fontSize: 9,
    marginTop: 2,
  },
  body: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  scrollContent: {
    paddingHorizontal: 10,
    paddingTop: 11,
    paddingBottom: 12,
  },
  formCard: {
    padding: 9,
    marginBottom: 9,
    borderRadius: 11,
    elevation: 0,
    shadowOpacity: 0,
    borderWidth: 0,
  },
  campo: {
    marginBottom: 9,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  inputContainer: {
    height: 34,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
  },
  input: {
    flex: 1,
    fontSize: 9,
    marginLeft: 8,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  seccion: {
    marginBottom: 9,
  },
  rolesContainer: {
    flexDirection: 'row',
    gap: 5,
  },
  rolButton: {
    flex: 1,
    height: 27,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rolActivo: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  rolTexto: {
    fontSize: 9,
    fontWeight: '600',
    color: '#334155',
  },
  rolTextoActivo: {
    color: '#FFFFFF',
  },
  permiso: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 7,
  },
  checkbox: {
    width: 13,
    height: 13,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  checkboxActivo: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  textoPermiso: {
    fontSize: 9,
    color: '#334155',
  },
  cuentaContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cuentaTitulo: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cuentaSubtitulo: {
    fontSize: 8,
    color: colors.textSecondary,
  },
  botonesContainer: {
    flexDirection: 'row',
    gap: 7,
  },
  botonCancelar: {
    flex: 1,
    height: 28,
    paddingHorizontal: 3,
    borderRadius: 6,
  },
  botonGuardar: {
    flex: 1.35,
    height: 28,
    paddingHorizontal: 3,
    borderRadius: 6,
  },
  botonTexto: {
    fontSize: 9,
  },
  botonTextoBlanco: {
    fontSize: 9,
  },
});
