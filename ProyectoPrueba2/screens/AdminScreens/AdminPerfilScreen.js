
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from 'react-native';

import { router } from 'expo-router';

import { globalStyles } from '../../styles/globalStyles';
import {
  colors,
  spacing,
  borderRadius,
  typography,
} from '../../styles/theme';

import Header from '../../components/Header';
import Button from '../../components/Button';

import {
  EditarPerfilModal,
  CambiarContrasenaModal,
  DosPasosModal,
  NotificacionesModal,
  seleccionarFotoPerfil,
} from '../../components/CuentaModales';

import { useAuth } from '../../context/AuthContext';
import { avisar, confirmar } from '../../utils/dialogos';

export default function AdminPerfilScreen() {
  const {
    usuario,
    cerrarSesion,
    refrescarUsuario,
  } = useAuth();

  const [modal, setModal] = useState(null);

  if (!usuario) return null;

  const esRoot = usuario.rol === 'Root';

  // CAMBIAR FOTO DE PERFIL
  const cambiarFoto = async () => {
    try {
      const uri = await seleccionarFotoPerfil(usuario.id);

      if (uri) {
        await refrescarUsuario();
      }
    } catch (e) {
      avisar(
        'No se pudo cambiar la foto',
        e.message
      );
    }
  };

  // ACCESO A SECCIONES ROOT
  const irARoot = (ruta) => {
    if (!esRoot) {
      avisar(
        'Acceso restringido',
        'Esta sección solo está disponible para usuarios con rol Root.'
      );
      return;
    }

    router.push(ruta);
  };

  // CERRAR SESIÓN Y REGRESAR AL LOGIN
  const salir = async () => {
    const deseaSalir = await confirmar(
      'Cerrar sesión',
      '¿Deseas cerrar tu sesión?',
      'Cerrar sesión',
      true
    );

    if (!deseaSalir) return;

    try {
      await cerrarSesion();

      router.replace('/login');
    } catch (error) {
      console.error(
        'Error al cerrar sesión:',
        error
      );

      avisar(
        'Error',
        'No se pudo cerrar la sesión. Inténtalo nuevamente.'
      );
    }
  };

  // OBTENER PERMISOS ACTIVOS
  const permisosActivos = Object.entries(
    usuario.permisos || {}
  )
    .filter(([, valor]) => valor)
    .map(([permiso]) => permiso);

  return (
    <View style={globalStyles.screenContainer}>

      {/* ENCABEZADO */}
      <Header
        title="Mi perfil"
        subtitle="Información de la cuenta"
        showBack={false}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* INFORMACIÓN DEL PERFIL */}
          <View style={styles.profileSummaryCard}>
            <View style={styles.avatarWrapper}>

              <TouchableOpacity
                style={styles.avatarCircle}
                onPress={cambiarFoto}
                activeOpacity={0.8}
              >
                {usuario.foto_uri ? (
                  <Image
                    source={{
                      uri: usuario.foto_uri,
                    }}
                    style={extra.foto}
                  />
                ) : (
                  <Text style={styles.avatarEmoji}>
                    👤
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cameraBadge}
                onPress={cambiarFoto}
              >
                <Text style={styles.cameraIcon}>
                  📷
                </Text>
              </TouchableOpacity>

            </View>

            <View style={styles.profileMeta}>
              <Text style={styles.profileName}>
                {usuario.nombre}
              </Text>

              <Text style={styles.profileEmail}>
                {usuario.correo}
              </Text>

              <View style={styles.roleBadgePill}>
                <Text style={styles.roleCheckIcon}>
                  ✓
                </Text>

                <Text style={styles.roleBadgeText}>
                  {usuario.rol}
                </Text>
              </View>
            </View>
          </View>

          {/* INFORMACIÓN PERSONAL */}
          <View style={styles.sectionCard}>

            <View style={styles.sectionTitleRow}>
              <View style={styles.titleWithIcon}>
                <Text style={styles.sectionIcon}>
                  👤
                </Text>

                <Text style={styles.sectionTitle}>
                  Información personal
                </Text>
              </View>

              <TouchableOpacity
                style={styles.editSmallBtn}
                activeOpacity={0.7}
                onPress={() => setModal('editar')}
              >
                <Text style={styles.editSmallText}>
                  ✏️ Editar
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.infoFieldRow}>
              <Text style={styles.infoFieldLabel}>
                Nombre completo
              </Text>

              <Text style={styles.infoFieldValue}>
                {usuario.nombre}
              </Text>
            </View>

            <View style={styles.infoFieldRow}>
              <Text style={styles.infoFieldLabel}>
                Correo electrónico
              </Text>

              <Text style={styles.infoFieldValue}>
                {usuario.correo}
              </Text>
            </View>

            <View style={styles.infoFieldRow}>
              <Text style={styles.infoFieldLabel}>
                Teléfono
              </Text>

              <Text style={styles.infoFieldValue}>
                {usuario.telefono || 'Sin registrar'}
              </Text>
            </View>

            <View
              style={[
                styles.infoFieldRow,
                { borderBottomWidth: 0 },
              ]}
            >
              <Text style={styles.infoFieldLabel}>
                Permisos
              </Text>

              <Text style={styles.infoFieldValue}>
                {permisosActivos.join(', ') || 'Ninguno'}
              </Text>
            </View>

          </View>

          {/* ADMINISTRACIÓN ROOT */}
          <View style={styles.sectionCard}>

            <View style={styles.titleWithIcon}>
              <Text style={styles.sectionIcon}>
                🛡️
              </Text>

              <Text style={styles.sectionTitle}>
                Administración Root
              </Text>
            </View>

            <TouchableOpacity
              style={styles.menuRow}
              activeOpacity={0.7}
              onPress={() =>
                irARoot('/(root)/administradores')
              }
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: '#E8EDF9' },
                ]}
              >
                <Text style={{ fontSize: 16 }}>
                  👑
                </Text>
              </View>

              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>
                  Gestión de administradores
                </Text>

                <Text style={styles.menuSubtitle}>
                  {esRoot
                    ? 'Controla roles, permisos y accesos root'
                    : 'Disponible solo para el rol Root'}
                </Text>
              </View>

              <Text style={styles.chevron}>
                ›
              </Text>
            </TouchableOpacity>

            {/* CATEGORÍAS: SOLO ADMIN */}
            {!esRoot && (
              <TouchableOpacity
                style={styles.menuRow}
                activeOpacity={0.7}
                onPress={() =>
                  router.push('/(admin)/categorias')
                }
              >
                <View
                  style={[
                    styles.menuIconBox,
                    { backgroundColor: '#FEF6E6' },
                  ]}
                >
                  <Text style={{ fontSize: 16 }}>
                    📁
                  </Text>
                </View>

                <View style={styles.menuTextGroup}>
                  <Text style={styles.menuTitle}>
                    Categorías
                  </Text>

                  <Text style={styles.menuSubtitle}>
                    Administra las categorías de habilidades
                  </Text>
                </View>

                <Text style={styles.chevron}>
                  ›
                </Text>
              </TouchableOpacity>
            )}

          </View>

          {/* SEGURIDAD */}
          <View style={styles.sectionCard}>

            <View style={styles.titleWithIcon}>
              <Text style={styles.sectionIcon}>
                🔒
              </Text>

              <Text style={styles.sectionTitle}>
                Seguridad
              </Text>
            </View>

            {/* CAMBIAR CONTRASEÑA */}
            <TouchableOpacity
              style={styles.menuRow}
              activeOpacity={0.7}
              onPress={() => setModal('contrasena')}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: '#E8EDF9' },
                ]}
              >
                <Text style={{ fontSize: 16 }}>
                  🔑
                </Text>
              </View>

              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>
                  Cambiar contraseña
                </Text>

                <Text style={styles.menuSubtitle}>
                  Actualiza tu contraseña de acceso
                </Text>
              </View>

              <Text style={styles.chevron}>
                ›
              </Text>
            </TouchableOpacity>

            {/* VERIFICACIÓN EN DOS PASOS */}
            <TouchableOpacity
              style={styles.menuRow}
              activeOpacity={0.7}
              onPress={() => setModal('dosPasos')}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: '#E6F8F0' },
                ]}
              >
                <Text style={{ fontSize: 16 }}>
                  🛡️
                </Text>
              </View>

              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>
                  Verificación en dos pasos
                </Text>

                <Text style={styles.menuSubtitle}>
                  {usuario.dos_pasos
                    ? 'Activada · PIN de seguridad'
                    : 'Añade una capa extra de seguridad'}
                </Text>
              </View>

              <Text style={styles.chevron}>
                ›
              </Text>
            </TouchableOpacity>

          </View>

          {/* PREFERENCIAS */}
          <View style={styles.sectionCard}>

            <View style={styles.titleWithIcon}>
              <Text style={styles.sectionIcon}>
                ⚙️
              </Text>

              <Text style={styles.sectionTitle}>
                Preferencias
              </Text>
            </View>

            {/* NOTIFICACIONES */}
            <TouchableOpacity
              style={styles.menuRow}
              activeOpacity={0.7}
              onPress={() => setModal('notificaciones')}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: '#EEF2F6' },
                ]}
              >
                <Text style={{ fontSize: 16 }}>
                  🔔
                </Text>
              </View>

              <View style={styles.menuTextGroup}>
                <Text style={styles.menuTitle}>
                  Notificaciones
                </Text>

                <Text style={styles.menuSubtitle}>
                  {usuario.notificaciones
                    ? 'Activadas'
                    : 'Desactivadas'} · Gestiona tus notificaciones
                </Text>
              </View>

              <Text style={styles.chevron}>
                ›
              </Text>
            </TouchableOpacity>

          </View>

          {/* CERRAR SESIÓN */}
          <Button
            title="Cerrar sesión"
            variant="destructive"
            icon={
              <Text
                style={{
                  color: colors.white,
                  marginRight: 6,
                }}
              >
                🚪
              </Text>
            }
            style={styles.logoutBtn}
            onPress={salir}
          />

        </ScrollView>
      </View>

      {/* MODALES */}

      <EditarPerfilModal
        visible={modal === 'editar'}
        usuario={usuario}
        conDatosExtra={false}
        onClose={() => setModal(null)}
        onGuardado={refrescarUsuario}
      />

      <CambiarContrasenaModal
        visible={modal === 'contrasena'}
        usuario={usuario}
        onClose={() => setModal(null)}
      />

      <DosPasosModal
        visible={modal === 'dosPasos'}
        usuario={usuario}
        onClose={() => setModal(null)}
        onCambio={refrescarUsuario}
      />

      <NotificacionesModal
        visible={modal === 'notificaciones'}
        usuario={usuario}
        onClose={() => setModal(null)}
        onCambio={refrescarUsuario}
      />

    </View>
  );
}

// ESTILOS ADICIONALES
const extra = StyleSheet.create({
  foto: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
  },
});

// ESTILOS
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

  profileSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },

  avatarWrapper: {
    position: 'relative',
    marginRight: spacing.md,
  },

  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarEmoji: {
    fontSize: 28,
  },

  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.white,
  },

  cameraIcon: {
    fontSize: 10,
  },

  profileMeta: {
    flex: 1,
  },

  profileName: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },

  profileEmail: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },

  roleBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCE6F8',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
    marginTop: 6,
  },

  roleCheckIcon: {
    fontSize: 10,
    color: colors.primary,
    marginRight: 4,
    fontWeight: 'bold',
  },

  roleBadgeText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: typography.fontWeights.semiBold,
  },

  editPencilBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  editPencilIcon: {
    fontSize: 16,
  },

  sectionCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },

  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },

  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  sectionIcon: {
    fontSize: 16,
    marginRight: 8,
  },

  sectionTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },

  editSmallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#EEF2F6',
    borderRadius: borderRadius.md,
  },

  editSmallText: {
    fontSize: typography.fontSizes.xs,
    color: colors.primary,
    fontWeight: typography.fontWeights.semiBold,
  },

  infoFieldRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },

  infoFieldLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 2,
  },

  infoFieldValue: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    fontWeight: typography.fontWeights.medium,
  },

  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  menuTextGroup: {
    flex: 1,
  },

  menuTitle: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semiBold,
    color: colors.textPrimary,
  },

  menuSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },

  chevron: {
    fontSize: 18,
    color: colors.textMuted,
  },

  logoutBtn: {
    marginVertical: spacing.md,
  },

});
