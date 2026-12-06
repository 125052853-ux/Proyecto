import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import Header from '../../components/Header';
import Badge from '../../components/Badge';
import SelectModal from '../../components/SelectModal';
import ModalBase from '../../components/ModalBase';
import { useAuth } from '../../context/AuthContext';
import {
  listarUsuarios,
  detalleUsuario,
  cambiarEstadoUsuario,
  eliminarUsuario,
  rutaPerfil,
} from '../../services/usuarios';
import { confirmar, ejecutar } from '../../utils/dialogos';
import { fechaCorta, ultimoAcceso } from '../../utils/formato';

const FONDOS_AVATAR = ['#E0E7FF', '#DCFCE7', '#FFEDD5', '#EDE9FE', '#FCE7F3', '#CFFAFE'];

export default function AdminUsuariosScreen() {
  const { usuario } = useAuth();
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('Todos');
  const [usersList, setUsersList] = useState([]);
  const [menuUsuario, setMenuUsuario] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [detalle, setDetalle] = useState(null);

  const cargar = useCallback(async () => {
    setUsersList(await listarUsuarios());
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const esAdmin = (u) => u.rol === 'Administrador' || u.rol === 'Root';
  const total = usersList.length;
  const totalAdmins = usersList.filter(esAdmin).length;
  const totalParticipantes = usersList.filter((u) => u.rol === 'Participante').length;
  const activos = usersList.filter((u) => u.activo).length;

  const filtrados = usersList.filter((user) => {
    const coincideRol =
      filtroRol === 'Todos' ||
      (filtroRol === 'Administrador' ? esAdmin(user) : user.rol === filtroRol);
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      user.nombre.toLowerCase().includes(texto) || user.correo.toLowerCase().includes(texto);
    return coincideRol && coincideTexto;
  });

  const agregar = () => {
    if (usuario?.rol === 'Root') router.push('/agregar-administrador');
    else router.push('/(admin)/agregarUsuario');
  };

  const opcionesMenu = (u) => {
    if (!u) return [];
    const ops = [{ valor: 'detalle', etiqueta: 'Ver detalle', icono: '👁️' }];
    if (usuario?.rol === 'Root') ops.push({ valor: 'editar', etiqueta: 'Editar usuario y rol', icono: '✏️' });
    ops.push(
      u.activo
        ? { valor: 'desactivar', etiqueta: 'Desactivar cuenta', icono: '⏸️', descripcion: 'No podrá iniciar sesión' }
        : { valor: 'activar', etiqueta: 'Activar cuenta', icono: '▶️' }
    );
    ops.push({ valor: 'eliminar', etiqueta: 'Eliminar usuario', icono: '🗑️', destructiva: true });
    return ops;
  };

  const accion = async (valor) => {
    const u = menuUsuario;
    if (!u) return;
    if (valor === 'detalle') {
      setDetalle(await detalleUsuario(u.id));
      return;
    }
    if (valor === 'editar') {
      router.push(`/agregar-administrador?id=${u.id}`);
      return;
    }
    if (valor === 'activar' || valor === 'desactivar') {
      const activar = valor === 'activar';
      const ok = await confirmar(
        activar ? 'Activar cuenta' : 'Desactivar cuenta',
        activar
          ? `${u.nombre} podrá volver a iniciar sesión.`
          : `${u.nombre} no podrá iniciar sesión, sus servicios se pausarán y sus solicitudes pendientes se cancelarán.`,
        activar ? 'Activar' : 'Desactivar',
        !activar
      );
      if (!ok) return;
      const r = await ejecutar(() => cambiarEstadoUsuario(usuario, u.id, activar));
      if (r.ok) cargar();
      return;
    }
    if (valor === 'eliminar') {
      const ok = await confirmar('Eliminar usuario', `¿Eliminar definitivamente a ${u.nombre}?`, 'Eliminar', true);
      if (!ok) return;
      const r = await ejecutar(() => eliminarUsuario(usuario, u.id), 'Usuario eliminado.');
      if (r.ok) cargar();
    }
  };

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Usuarios"
        subtitle="Gestiona los usuarios del sistema"
        showBack={false}
        rightComponent={
          <TouchableOpacity
            style={globalStyles.adminProfilePill}
            onPress={() => router.push(rutaPerfil(usuario))}
          >
            <Text style={{ marginRight: 4 }}>👤</Text>
            <Text style={globalStyles.adminProfileText}>{usuario?.rol} ▾</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={globalStyles.statsRow}>
            <View style={[globalStyles.statCard, globalStyles.statCardBlue]}>
              <View style={styles.statIconBadge}>
                <Text style={{ fontSize: 22 }}>👥</Text>
              </View>
              <Text style={globalStyles.statNumber}>{total}</Text>
              <Text style={globalStyles.statLabel}>Usuarios registrados</Text>
              <Text style={globalStyles.statSubLabel}>{totalAdmins} Administradores</Text>
              <Text style={globalStyles.statSubLabel}>{totalParticipantes} Participantes</Text>
            </View>

            <View style={[globalStyles.statCard, globalStyles.statCardGreen]}>
              <View style={styles.statIconBadge}>
                <Text style={{ fontSize: 22 }}>👤</Text>
              </View>
              <Text style={globalStyles.statNumber}>{activos}</Text>
              <Text style={globalStyles.statLabel}>Usuarios activos</Text>
              <Text style={globalStyles.statSubLabel}>{total - activos} Inactivos</Text>
            </View>
          </View>

          <View style={styles.searchBarContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar usuario por nombre o correo..."
              placeholderTextColor={colors.textMuted}
              value={busqueda}
              onChangeText={setBusqueda}
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.searchPlusButton} onPress={agregar}>
              <Text style={styles.searchPlusIcon}>＋</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.filterChipsRow}>
            {[
              { id: 'Todos', etiqueta: `Todos (${total})` },
              { id: 'Administrador', etiqueta: `Administradores (${totalAdmins})` },
              { id: 'Participante', etiqueta: `Participantes (${totalParticipantes})` },
            ].map((chip) => {
              const activo = filtroRol === chip.id;
              return (
                <TouchableOpacity
                  key={chip.id}
                  style={[styles.filterChip, activo && styles.filterChipActive]}
                  onPress={() => setFiltroRol(chip.id)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      activo && styles.filterChipTextActive,
                    ]}
                  >
                    {chip.etiqueta}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {filtrados.length === 0 ? (
            <Text style={extra.vacio}>No se encontraron usuarios.</Text>
          ) : null}

          {filtrados.map((user) => (
            <View key={user.id} style={styles.userCard}>
              <View
                style={[
                  styles.userAvatar,
                  { backgroundColor: FONDOS_AVATAR[user.id % FONDOS_AVATAR.length] },
                ]}
              >
                {user.foto_uri ? (
                  <Image source={{ uri: user.foto_uri }} style={extra.foto} />
                ) : (
                  <Text style={styles.avatarEmoji}>👤</Text>
                )}
              </View>

              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {user.nombre}
                  {user.id === usuario?.id ? ' (tú)' : ''}
                </Text>
                <Text style={styles.userEmail}>{user.correo}</Text>
              </View>

              <View style={styles.badgesColumn}>
                <Badge
                  label={user.rol}
                  type={user.rol === 'Participante' ? 'user' : 'admin'}
                />
                <View style={{ marginTop: 4 }}>
                  <Badge
                    label={user.activo ? 'Activo' : 'Inactivo'}
                    type={user.activo ? 'active' : 'inactive'}
                    showDot={true}
                  />
                </View>
              </View>

              <TouchableOpacity style={styles.menuDotsButton} onPress={() => {
                  setMenuUsuario(user);
                  setMenuVisible(true);
                }}
              >
                <Text style={styles.menuDotsText}>⋮</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>

      <SelectModal
        visible={menuVisible}
        titulo={menuUsuario?.nombre || ''}
        subtitulo={menuUsuario?.correo}
        opciones={opcionesMenu(menuUsuario)}
        onSelect={(v) => setTimeout(() => accion(v), 350)}
        onClose={() => setMenuVisible(false)}
      />

      <ModalBase
        visible={!!detalle}
        titulo={detalle?.nombre || ''}
        subtitulo={detalle ? `${detalle.rol} · ${detalle.activo ? 'Activo' : 'Inactivo'}` : ''}
        onClose={() => setDetalle(null)}
      >
        {detalle ? (
          <View style={extra.tarjeta}>
            {[
              ['Correo', detalle.correo],
              ['Teléfono', detalle.telefono || 'Sin registrar'],
              ['Ciudad', detalle.ciudad || 'Sin registrar'],
              ['Registro', fechaCorta(detalle.fecha_registro)],
              ['Último acceso', ultimoAcceso(detalle.ultimo_acceso)],
              ['Correo verificado', detalle.correo_verificado ? 'Sí' : 'No'],
              ...(detalle.rol === 'Participante'
                ? [
                    ['Saldo de créditos', String(detalle.saldo)],
                    ['Habilidades', String(detalle.habilidades)],
                    ['Servicios publicados', String(detalle.servicios)],
                    ['Intercambios completados', String(detalle.intercambios)],
                    ['Calificación', detalle.resenas ? `${detalle.promedio} ★ (${detalle.resenas})` : 'Sin reseñas'],
                  ]
                : [
                    [
                      'Permisos',
                      Object.entries(detalle.permisos || {})
                        .filter(([, v]) => v)
                        .map(([k]) => k)
                        .join(', ') || 'Ninguno',
                    ],
                  ]),
            ].map(([k, v]) => (
              <View key={k} style={extra.fila}>
                <Text style={extra.etiqueta}>{k}</Text>
                <Text style={extra.valor}>{v}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ModalBase>
    </View>
  );
}

const extra = StyleSheet.create({
  vacio: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginVertical: spacing.xl,
  },
  foto: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
  },
  tarjeta: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  etiqueta: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.sm,
  },
  valor: {
    color: colors.textPrimary,
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semiBold,
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: spacing.md,
  },
});

const styles = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  statIconBadge: {
    marginBottom: 2,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2F6',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 44,
    marginBottom: spacing.md,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 6,
    color: colors.textMuted,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
  },
  searchPlusButton: {
    padding: 4,
  },
  searchPlusIcon: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  filterChipsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: '#DCE6F8',
    borderColor: '#B8CDF0',
  },
  filterChipText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  filterChipTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarEmoji: {
    fontSize: 20,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  userEmail: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  badgesColumn: {
    alignItems: 'flex-end',
    marginRight: spacing.sm,
  },
  menuDotsButton: {
    padding: 4,
  },
  menuDotsText: {
    fontSize: 18,
    color: colors.textSecondary,
    fontWeight: 'bold',
  },
});
