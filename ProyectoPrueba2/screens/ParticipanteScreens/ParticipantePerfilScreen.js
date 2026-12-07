
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';

import Header from '../../components/Header';
import Button from '../../components/Button';

import {
  CambiarContrasenaModal,
  DosPasosModal,
  NotificacionesModal,
} from '../../components/CuentaModales';

import { useAuth } from '../../context/AuthContext';
import { resumenCreditos } from '../../services/creditos';
import { resumenCalificaciones } from '../../services/valoraciones';
import { contarNoLeidas } from '../../services/actividad';
import { fechaNacimientoTexto } from '../../utils/formato';
import { confirmar } from '../../utils/dialogos';

export default function ParticipantePerfilScreen() {
  const { usuario, cerrarSesion, refrescarUsuario } = useAuth();

  const [modal, setModal] = useState(null);
  const [saldo, setSaldo] = useState(0);
  const [calificacion, setCalificacion] = useState({
    promedio: 0,
    total: 0,
  });
  const [noLeidas, setNoLeidas] = useState(0);

  // CARGAR INFORMACIÓN DEL PARTICIPANTE
  const cargar = useCallback(async () => {
    if (!usuario?.id) return;

    setSaldo((await resumenCreditos(usuario.id)).saldo);
    setCalificacion(await resumenCalificaciones(usuario.id));
    setNoLeidas(await contarNoLeidas(usuario.id));
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  if (!usuario?.id) return null;

  // CERRAR MODAL Y ACTUALIZAR INFORMACIÓN
  const cerrarModal = () => {
    setModal(null);
    cargar();
  };

  // CERRAR SESIÓN
  const salir = async () => {
    if (
      !(await confirmar(
        'Cerrar sesión',
        '¿Deseas cerrar tu sesión?',
        'Cerrar sesión',
        true
      ))
    ) {
      return;
    }

    await cerrarSesion();
    router.replace('/login');
  };

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Mi perfil"
        subtitle="Tu información personal"
        showBack={false}
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
        >
          {/* PERFIL */}
          <View style={estilos.tarjetaPerfil}>
            <View style={estilos.circuloAvatar}>
              <Text style={estilos.emojiAvatar}>👤</Text>
            </View>

            <View style={estilos.detallesPerfil}>
              <Text style={estilos.nombreUsuario}>
                {usuario.nombre}
              </Text>

              <Text style={estilos.correoUsuario}>
                {usuario.correo}
              </Text>

              <Text style={estilos.telefonoUsuario}>
                {usuario.telefono || 'Sin teléfono'}
              </Text>
            </View>
          </View>

          {/* MI ACTIVIDAD */}
          <View style={estilos.tarjetaSeccion}>
            <View style={estilos.filaTituloSeccion}>
              <View style={estilos.filaIconoTitulo}>
                <Text style={estilos.icono}>⭐</Text>
                <Text style={estilos.tituloSeccion}>
                  Mi actividad
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={estilos.elementoMenu}
              activeOpacity={0.7}
              onPress={() => router.push('/mis-creditos')}
            >
              <Text style={estilos.iconoMenu}>⏳</Text>

              <Text style={estilos.tituloElementoMenu}>
                Mis créditos ({saldo}{' '}
                {saldo === 1 ? 'disponible' : 'disponibles'})
              </Text>

              <Text style={estilos.flecha}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.elementoMenu}
              activeOpacity={0.7}
              onPress={() => router.push('/intercambios')}
            >
              <Text style={estilos.iconoMenu}>🔄</Text>

              <Text style={estilos.tituloElementoMenu}>
                Mis intercambios
              </Text>

              <Text style={estilos.flecha}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.elementoMenu}
              activeOpacity={0.7}
              onPress={() => router.push('/historial')}
            >
              <Text style={estilos.iconoMenu}>📜</Text>

              <Text style={estilos.tituloElementoMenu}>
                Historial
              </Text>

              <Text style={estilos.flecha}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.elementoMenu}
              activeOpacity={0.7}
              onPress={() => router.push('/calificaciones')}
            >
              <Text style={estilos.iconoMenu}>🌟</Text>

              <Text style={estilos.tituloElementoMenu}>
                Calificaciones (
                {calificacion.total
                  ? calificacion.promedio
                  : 'sin reseñas'}
                )
              </Text>

              <Text style={estilos.flecha}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                estilos.elementoMenu,
                { borderBottomWidth: 0 },
              ]}
              activeOpacity={0.7}
              onPress={() => router.push('/mis-favoritos')}
            >
              <Text style={estilos.iconoMenu}>❤️</Text>

              <Text style={estilos.tituloElementoMenu}>
                Mis favoritos
              </Text>

              <Text style={estilos.flecha}>›</Text>
            </TouchableOpacity>
          </View>

          {/* INFORMACIÓN PERSONAL */}
          <View style={estilos.tarjetaSeccion}>
            <View style={estilos.filaIconoTitulo}>
              <Text style={estilos.icono}>👤</Text>

              <Text style={estilos.tituloSeccion}>
                Información personal
              </Text>
            </View>

            <View style={estilos.filaInfo}>
              <Text style={estilos.etiquetaInfo}>
                Nombre
              </Text>

              <Text style={estilos.valorInfo}>
                {usuario.nombre}
              </Text>
            </View>

            <View style={estilos.filaInfo}>
              <Text style={estilos.etiquetaInfo}>
                Correo electrónico
              </Text>

              <Text style={estilos.valorInfo}>
                {usuario.correo}
              </Text>
            </View>

            <View style={estilos.filaInfo}>
              <Text style={estilos.etiquetaInfo}>
                Teléfono
              </Text>

              <Text style={estilos.valorInfo}>
                {usuario.telefono || 'Sin registrar'}
              </Text>
            </View>

            <View style={estilos.filaInfo}>
              <Text style={estilos.etiquetaInfo}>
                Fecha de nacimiento
              </Text>

              <Text style={estilos.valorInfo}>
                {fechaNacimientoTexto(usuario.fecha_nacimiento)}
              </Text>
            </View>

            <View
              style={[
                estilos.filaInfo,
                { borderBottomWidth: 0 },
              ]}
            >
              <Text style={estilos.etiquetaInfo}>
                Ciudad
              </Text>

              <Text style={estilos.valorInfo}>
                {usuario.ciudad || 'Sin registrar'}
              </Text>
            </View>
          </View>

          {/* SOBRE MÍ */}
          <View style={estilos.tarjetaSeccion}>
            <View style={estilos.filaIconoTitulo}>
              <Text style={estilos.icono}>📄</Text>

              <Text style={estilos.tituloSeccion}>
                Sobre mí
              </Text>
            </View>

            <View style={estilos.cajaBiografia}>
              <Text style={estilos.textoBiografia}>
                {usuario.biografia ||
                  'Cuéntale a la comunidad quién eres y qué te gusta enseñar.'}
              </Text>
            </View>
          </View>

          {/* SEGURIDAD */}
          <View style={estilos.tarjetaSeccion}>
            <View style={estilos.filaIconoTitulo}>
              <Text style={estilos.icono}>🛡️</Text>

              <Text style={estilos.tituloSeccion}>
                Seguridad
              </Text>
            </View>

            <TouchableOpacity
              style={estilos.elementoMenu}
              activeOpacity={0.7}
              onPress={() => setModal('contrasena')}
            >
              <Text style={estilos.iconoMenu}>🔒</Text>

              <Text style={estilos.tituloElementoMenu}>
                Cambiar contraseña
              </Text>

              <Text style={estilos.flecha}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                estilos.elementoMenu,
                { borderBottomWidth: 0 },
              ]}
              activeOpacity={0.7}
              onPress={() => setModal('dosPasos')}
            >
              <Text style={estilos.iconoMenu}>🔐</Text>

              <View style={estilos.textoMenuGrupo}>
                <Text style={estilos.tituloElementoMenu}>
                  Verificación en dos pasos
                </Text>

                <Text style={estilos.subtituloElementoMenu}>
                  {usuario.dos_pasos
                    ? 'Activada'
                    : 'Desactivada'}
                </Text>
              </View>

              <Text style={estilos.flecha}>›</Text>
            </TouchableOpacity>
          </View>

          {/* PREFERENCIAS */}
          <View style={estilos.tarjetaSeccion}>
            <View style={estilos.filaIconoTitulo}>
              <Text style={estilos.icono}>⚙️</Text>

              <Text style={estilos.tituloSeccion}>
                Preferencias
              </Text>
            </View>

            <TouchableOpacity
              style={[
                estilos.elementoMenu,
                { borderBottomWidth: 0 },
              ]}
              activeOpacity={0.7}
              onPress={() => setModal('notificaciones')}
            >
              <Text style={estilos.iconoMenu}>🔔</Text>

              <View style={estilos.textoMenuGrupo}>
                <Text style={estilos.tituloElementoMenu}>
                  Notificaciones
                  {noLeidas > 0 ? ` (${noLeidas} nuevas)` : ''}
                </Text>

                <Text style={estilos.subtituloElementoMenu}>
                  {usuario.notificaciones
                    ? 'Activadas'
                    : 'Desactivadas'}
                </Text>
              </View>

              <Text style={estilos.flecha}>›</Text>
            </TouchableOpacity>
          </View>

          {/* CERRAR SESIÓN */}
          <Button
            title="Cerrar sesión"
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
            onPress={salir}
          />
        </ScrollView>
      </View>

      {/* MODALES */}
      <CambiarContrasenaModal
        visible={modal === 'contrasena'}
        usuario={usuario}
        onClose={cerrarModal}
      />

      <DosPasosModal
        visible={modal === 'dosPasos'}
        usuario={usuario}
        onClose={cerrarModal}
        onCambio={refrescarUsuario}
      />

      <NotificacionesModal
        visible={modal === 'notificaciones'}
        usuario={usuario}
        onClose={cerrarModal}
        onCambio={refrescarUsuario}
      />
    </View>
  );
}

// ESTILOS
const estilos = StyleSheet.create({
  cuerpo: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },

  contenidoScroll: {
    paddingBottom: 24,
  },

  tarjetaPerfil: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },

  circuloAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  emojiAvatar: {
    fontSize: 28,
  },

  detallesPerfil: {
    flex: 1,
  },

  nombreUsuario: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },

  correoUsuario: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },

  telefonoUsuario: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },

  tarjetaSeccion: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },

  filaTituloSeccion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },

  filaIconoTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  icono: {
    fontSize: 16,
    marginRight: 8,
  },

  tituloSeccion: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },

  filaInfo: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },

  etiquetaInfo: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 2,
  },

  valorInfo: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    fontWeight: typography.fontWeights.medium,
  },

  cajaBiografia: {
    backgroundColor: '#F8FAFC',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: 4,
  },

  textoBiografia: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    lineHeight: 18,
  },

  elementoMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },

  iconoMenu: {
    fontSize: 16,
    marginRight: 8,
  },

  tituloElementoMenu: {
    flex: 1,
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    fontWeight: typography.fontWeights.medium,
  },

  textoMenuGrupo: {
    flex: 1,
  },

  subtituloElementoMenu: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },

  flecha: {
    fontSize: 18,
    color: colors.textMuted,
  },
});
