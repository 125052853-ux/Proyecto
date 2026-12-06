import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import CategoryIcon from '../../components/CategoryIcon';
import { useAuth } from '../../context/AuthContext';
import { getDb } from '../../database/db';
import { listarServiciosDisponibles } from '../../services/catalogo';
import { solicitudesRecibidas } from '../../services/intercambios';
import { resumenCreditos } from '../../services/creditos';
import { contarNoLeidas } from '../../services/actividad';
import { fechaCorta, nombreCorto } from '../../utils/formato';
import { confirmar } from '../../utils/dialogos';

export default function ParticipanteInicioScreen() {
  const { usuario, esInvitado, cerrarSesion } = useAuth();
  const [metricas, setMetricas] = useState({ habilidades: 0, servicios: 0, pendientes: 0 });
  const [serviciosDisponibles, setServiciosDisponibles] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [creditos, setCreditos] = useState(null);
  const [noLeidas, setNoLeidas] = useState(0);

  const cargar = useCallback(async () => {
    setServiciosDisponibles(await listarServiciosDisponibles({ excluirUsuarioId: usuario?.id || 0, limite: 3 }));
    if (esInvitado || !usuario?.id) return;
    const m = await getDb().getFirstAsync(
      `SELECT
         (SELECT COUNT(*) FROM habilidades WHERE usuario_id = ?1) AS habilidades,
         (SELECT COUNT(*) FROM servicios WHERE usuario_id = ?1 AND estado <> 'Eliminado') AS servicios,
         (SELECT COUNT(*) FROM solicitudes WHERE oferente_id = ?1 AND estado = 'Pendiente') AS pendientes`,
      usuario.id
    );
    setMetricas(m);
    const recibidas = await solicitudesRecibidas(usuario.id);
    setPendientes(recibidas.filter((s) => s.estado === 'Pendiente').slice(0, 3));
    setCreditos(await resumenCreditos(usuario.id));
    setNoLeidas(await contarNoLeidas(usuario.id));
  }, [usuario, esInvitado]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  // El invitado solo puede explorar; las demás secciones requieren una cuenta
  const ir = async (ruta, permitidaInvitado = false) => {
    if (esInvitado && !permitidaInvitado) {
      const ok = await confirmar(
        'Necesitas una cuenta',
        'Inicia sesión o regístrate para usar esta sección.',
        'Iniciar sesión'
      );
      if (ok) {
        await cerrarSesion();
        router.replace('/');
      }
      return;
    }
    router.push(ruta);
  };

  const primerNombre = (usuario?.nombre || '').split(' ')[0];

  return (
    <View style={globalStyles.screenContainer}>
      <View style={estilos.encabezadoSuperior}>
        <View>
          <Text style={estilos.tituloSaludo}>Hola, {primerNombre}</Text>
          <Text style={estilos.subtituloSaludo}>
            {esInvitado
              ? 'Explora los servicios de la comunidad'
              : `Bienvenido, participante · ${creditos?.saldo ?? 0} créditos`}
          </Text>
        </View>

        <TouchableOpacity
          style={estilos.botonAvatarUsuario}
          activeOpacity={0.8}
          onPress={() => ir('/(tabs)/perfil')}
        >
          {usuario?.foto_uri ? (
            <Image source={{ uri: usuario.foto_uri }} style={extra.foto} />
          ) : (
            <Text style={{ fontSize: 20 }}>👤</Text>
          )}
          {noLeidas > 0 ? (
            <View style={extra.puntoNotif}>
              <Text style={extra.textoNotif}>{noLeidas > 9 ? '9+' : noLeidas}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
        >
          {!esInvitado ? (
            <View style={estilos.filaMetricas}>
              <TouchableOpacity
                style={[estilos.tarjetaMetrica, { backgroundColor: '#E8EDF9' }]}
                activeOpacity={0.8}
                onPress={() => router.push('/(tabs)/habilidades')}
              >
                <Text style={estilos.iconoMetrica}>🧑‍🚒</Text>
                <Text style={estilos.numeroMetrica}>{metricas.habilidades}</Text>
                <Text style={estilos.etiquetaMetrica}>Mis habilidades</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[estilos.tarjetaMetrica, { backgroundColor: '#E6F8F0' }]}
                activeOpacity={0.8}
                onPress={() => router.push('/(tabs)/publicar')}
              >
                <Text style={estilos.iconoMetrica}>📄</Text>
                <Text style={estilos.numeroMetrica}>{metricas.servicios}</Text>
                <Text style={estilos.etiquetaMetrica}>Servicios publicados</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[estilos.tarjetaMetrica, { backgroundColor: '#FEF6E6' }]}
                activeOpacity={0.8}
                onPress={() => router.push('/(tabs)/solicitudes')}
              >
                <Text style={estilos.iconoMetrica}>🕒</Text>
                <Text style={estilos.numeroMetrica}>{metricas.pendientes}</Text>
                <Text style={estilos.etiquetaMetrica}>Solicitudes pendientes</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={estilos.filaAccesosRapidos}>
            <TouchableOpacity
              style={estilos.accesoRapido}
              onPress={() => ir('/cursos', true)}
            >
              <Text style={estilos.textoAccesoRapido}>🎓 Cursos</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={estilos.accesoRapido}
              onPress={() => ir('/intercambios')}
            >
              <Text style={estilos.textoAccesoRapido}>🔄 Intercambios</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={estilos.accesoRapido}
              onPress={() => ir('/mis-creditos')}
            >
              <Text style={estilos.textoAccesoRapido}>⏳ Créditos</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={estilos.accesoRapido}
              onPress={() => ir('/mis-favoritos')}
            >
              <Text style={estilos.textoAccesoRapido}>❤️ Favoritos</Text>
            </TouchableOpacity>
          </View>

          <View style={estilos.filaEncabezadoSeccion}>
            <Text style={estilos.tituloSeccion}>Servicios disponibles</Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/pedir-servicio')}
            >
              <Text style={estilos.enlaceVerTodos}>Ver todos</Text>
            </TouchableOpacity>
          </View>

          {serviciosDisponibles.length === 0 ? (
            <Text style={extra.vacio}>Aún no hay servicios publicados por otros participantes.</Text>
          ) : null}

          {serviciosDisponibles.map((servicio) => (
            <TouchableOpacity
              key={servicio.id}
              style={estilos.tarjetaServicio}
              activeOpacity={0.85}
              onPress={() => ir(`/confirmar-servicio?servicioId=${servicio.id}`)}
            >
              <CategoryIcon type={servicio.tipo} size={48} />

              <View style={estilos.infoServicio}>
                <View style={estilos.filaTituloServicio}>
                  <Text style={estilos.tituloServicio}>{servicio.titulo}</Text>
                  <View style={estilos.insigniaDisponible}>
                    <Text style={estilos.textoInsigniaDisponible}>
                      {servicio.estado}
                    </Text>
                  </View>
                </View>

                <Text style={estilos.categoriaServicio}>
                  {servicio.categoria} · {nombreCorto(servicio.autor)}
                </Text>
                <Text style={estilos.descServicio}>{servicio.descripcion}</Text>
              </View>
            </TouchableOpacity>
          ))}

          {!esInvitado ? (
            <>
              <View style={[estilos.filaEncabezadoSeccion, { marginTop: spacing.md }]}>
                <Text style={estilos.tituloSeccion}>Solicitudes pendientes</Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => router.push('/(tabs)/solicitudes')}
                >
                  <Text style={estilos.enlaceVerTodos}>Ver todas</Text>
                </TouchableOpacity>
              </View>

              {pendientes.length === 0 ? (
                <Text style={extra.vacio}>No tienes solicitudes por responder.</Text>
              ) : null}

              {pendientes.map((s) => (
                <TouchableOpacity
                  key={s.id}
                  style={estilos.tarjetaPendiente}
                  activeOpacity={0.8}
                  onPress={() => router.push(`/detalle-intercambio?solicitudId=${s.id}`)}
                >
                  <View style={estilos.avatarPendiente}>
                    <Text style={{ fontSize: 20 }}>👥</Text>
                  </View>

                  <View style={estilos.infoPendiente}>
                    <View style={estilos.filaTituloPendiente}>
                      <Text style={estilos.tituloPendiente}>{s.titulo}</Text>
                      <View style={estilos.pildoraPendiente}>
                        <Text style={estilos.textoPildoraPendiente}>Pendiente</Text>
                      </View>
                    </View>

                    <Text style={estilos.remitentePendiente}>
                      {nombreCorto(s.solicitante)} · {s.horas} h
                    </Text>
                    <Text style={estilos.fechaPendiente}>📅 Recibida el {fechaCorta(s.fecha_solicitud)}</Text>
                  </View>

                  <Text style={estilos.flecha}>›</Text>
                </TouchableOpacity>
              ))}
            </>
          ) : null}
        </ScrollView>
      </View>
    </View>
  );
}

const extra = StyleSheet.create({
  foto: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
  },
  puntoNotif: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accentRed,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  textoNotif: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
  },
  vacio: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.sm,
    marginBottom: spacing.md,
  },
});

const estilos = StyleSheet.create({
  encabezadoSuperior: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: 48,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloSaludo: {
    color: colors.white,
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
  },
  subtituloSaludo: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: typography.fontSizes.xs,
    marginTop: 2,
  },
  botonAvatarUsuario: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  filaMetricas: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tarjetaMetrica: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoMetrica: {
    fontSize: 16,
    marginBottom: 4,
  },
  numeroMetrica: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  etiquetaMetrica: {
    fontSize: 10,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  filaAccesosRapidos: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  accesoRapido: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: borderRadius.md,
    paddingVertical: 8,
    alignItems: 'center',
  },
  textoAccesoRapido: {
    fontSize: 10,
    fontWeight: typography.fontWeights.semiBold,
    color: colors.primary,
  },
  filaEncabezadoSeccion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  tituloSeccion: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  enlaceVerTodos: {
    fontSize: typography.fontSizes.xs,
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
  tarjetaServicio: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  infoServicio: {
    flex: 1,
    marginLeft: spacing.md,
  },
  filaTituloServicio: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloServicio: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  insigniaDisponible: {
    backgroundColor: '#E6F8F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  textoInsigniaDisponible: {
    fontSize: 10,
    color: '#065F46',
    fontWeight: typography.fontWeights.semiBold,
  },
  categoriaServicio: {
    fontSize: 11,
    color: colors.textMuted,
    marginVertical: 2,
  },
  descServicio: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    lineHeight: 15,
  },
  tarjetaPendiente: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  avatarPendiente: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  infoPendiente: {
    flex: 1,
  },
  filaTituloPendiente: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloPendiente: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  pildoraPendiente: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  textoPildoraPendiente: {
    fontSize: 10,
    color: '#92400E',
    fontWeight: typography.fontWeights.semiBold,
  },
  remitentePendiente: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  fechaPendiente: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  flecha: {
    fontSize: 18,
    color: colors.textMuted,
    marginLeft: 6,
  },
});
