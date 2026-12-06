
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import { colors } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';
import { getDb } from '../../database/db';
import {
  obtenerSolicitud,
  obtenerIntercambio,
  cancelarSolicitud,
  rechazarSolicitud,
  marcarCompletado,
  cancelarIntercambio,
} from '../../services/intercambios';
import { obtenerMiCalificacion } from '../../services/valoraciones';
import { estiloCategoria } from '../../utils/categorias';
import {
  fechaHora,
  fechaLarga,
  iniciales,
  nombreCorto,
  textoCreditos,
} from '../../utils/formato';
import { avisar, confirmar, ejecutar } from '../../utils/dialogos';

const COLORES_ESTADO = {
  Pendiente: { fondo: '#FEF3C7', texto: '#92400E' },
  Rechazada: { fondo: '#FEE2E2', texto: '#991B1B' },
  Cancelada: { fondo: '#FEE2E2', texto: '#991B1B' },
  'En curso': { fondo: '#E0E7FF', texto: '#3730A3' },
  'Por confirmar': { fondo: '#FEF3C7', texto: '#92400E' },
  Completado: { fondo: '#D1FAE5', texto: '#065F46' },
  Cancelado: { fondo: '#FEE2E2', texto: '#991B1B' },
};

export default function DetalleIntercambioScreen() {
  const params = useLocalSearchParams();
  const { usuario } = useAuth();

  const [solicitud, setSolicitud] = useState(null);
  const [intercambio, setIntercambio] = useState(null);
  const [miCalificacion, setMiCalificacion] = useState(null);

  const cargar = useCallback(async () => {
    let solicitudId = params.solicitudId
      ? Number(params.solicitudId)
      : null;

    if (!solicitudId && params.intercambioId) {
      const r = await getDb().getFirstAsync(
        'SELECT solicitud_id FROM intercambios WHERE id = ?',
        Number(params.intercambioId)
      );
      solicitudId = r?.solicitud_id;
    }

    const s = solicitudId
      ? await obtenerSolicitud(solicitudId)
      : null;

    if (
      !s ||
      (s.solicitante_id !== usuario.id &&
        s.oferente_id !== usuario.id)
    ) {
      avisar(
        'No disponible',
        'No se encontró el intercambio o no participas en él.',
        () => router.back()
      );
      return;
    }

    setSolicitud(s);

    if (s.intercambio_id) {
      const i = await obtenerIntercambio(s.intercambio_id);
      setIntercambio(i);
      setMiCalificacion(
        await obtenerMiCalificacion(usuario.id, i.id)
      );
    } else {
      setIntercambio(null);
    }
  }, [params.solicitudId, params.intercambioId, usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  if (!solicitud) {
    return <View style={styles.container} />;
  }

  const soyOferente = solicitud.oferente_id === usuario.id;
  const otroNombre = soyOferente
    ? solicitud.solicitante
    : solicitud.oferente;

  const estado = intercambio
    ? intercambio.estado
    : solicitud.estado;

  const colorEstado =
    COLORES_ESTADO[estado] || COLORES_ESTADO.Pendiente;

  const est = estiloCategoria(solicitud.tipo);

  const yaConfirme =
    intercambio &&
    (soyOferente
      ? intercambio.confirmado_oferente
      : intercambio.confirmado_receptor);

  /* ---------- Seguimiento ---------- */

  const seguimiento = [
    {
      titulo: 'Solicitud enviada',
      fecha: fechaHora(solicitud.fecha_solicitud),
      estado: 'completado',
    },
  ];

  if (solicitud.estado === 'Pendiente') {
    seguimiento.push({
      titulo: 'Solicitud aceptada',
      fecha: 'Esperando respuesta',
      estado: 'actual',
    });

    seguimiento.push({
      titulo: 'Servicio en curso',
      fecha: 'Se agenda al aceptar',
      estado: 'pendiente',
    });

    seguimiento.push({
      titulo: 'Completado y calificado',
      fecha: 'Los créditos se transfieren al confirmar',
      estado: 'pendiente',
    });
  } else if (
    solicitud.estado === 'Rechazada' ||
    solicitud.estado === 'Cancelada'
  ) {
    seguimiento.push({
      titulo: `Solicitud ${solicitud.estado.toLowerCase()}`,
      fecha: `${fechaHora(solicitud.fecha_respuesta)}${
        solicitud.motivo ? ` · ${solicitud.motivo}` : ''
      }`,
      estado: 'completado',
    });
  } else if (intercambio) {
    seguimiento.push({
      titulo: 'Solicitud aceptada',
      fecha: fechaHora(solicitud.fecha_respuesta),
      estado: 'completado',
    });

    if (intercambio.estado === 'Cancelado') {
      seguimiento.push({
        titulo: 'Intercambio cancelado',
        fecha: `${fechaHora(intercambio.fecha_fin)} · créditos devueltos`,
        estado: 'completado',
      });
    } else {
      const enCurso = intercambio.estado === 'En curso';

      seguimiento.push({
        titulo: 'Servicio en curso',
        fecha: fechaLarga(intercambio.fecha_programada),
        estado: enCurso ? 'actual' : 'completado',
      });

      if (intercambio.estado === 'Completado') {
        seguimiento.push({
          titulo: miCalificacion
            ? 'Completado y calificado'
            : 'Completado',
          fecha: `${fechaHora(intercambio.fecha_fin)} · ${textoCreditos(
            intercambio.horas
          )} transferidos`,
          estado: 'completado',
        });
      } else {
        seguimiento.push({
          titulo: 'Completado y calificado',
          fecha:
            intercambio.estado === 'Por confirmar'
              ? yaConfirme
                ? `Esperando la confirmación de ${nombreCorto(otroNombre)}`
                : `${nombreCorto(otroNombre)} ya confirmó; falta tu confirmación`
              : 'Los créditos se transfieren al confirmar',
          estado:
            intercambio.estado === 'Por confirmar'
              ? 'actual'
              : 'pendiente',
        });
      }
    }
  }

  const horas = intercambio?.horas ?? solicitud.horas;

  const datos = [
    {
      etiqueta: 'Fecha y hora',
      valor: intercambio
        ? fechaLarga(intercambio.fecha_programada)
        : 'Por definir',
    },
    {
      etiqueta: 'Modalidad',
      valor: intercambio?.modalidad || 'Por definir',
    },
    {
      etiqueta: 'Horas acordadas',
      valor: `${horas} ${horas === 1 ? 'hora' : 'horas'}`,
    },
    soyOferente
      ? {
          etiqueta: 'Créditos a recibir',
          valor: `+${textoCreditos(horas)}`,
          verde: true,
        }
      : {
          etiqueta: 'Créditos a pagar',
          valor: `−${textoCreditos(horas)}`,
        },
    {
      etiqueta: 'Mensaje',
      valor: solicitud.mensaje,
    },
  ];

  /* ---------- Acciones ---------- */

  const accionCancelar = async () => {
    if (solicitud.estado === 'Pendiente') {
      if (soyOferente) {
        if (
          !(await confirmar(
            'Rechazar solicitud',
            '¿Rechazar esta solicitud?',
            'Rechazar',
            true
          ))
        ) return;

        const r = await ejecutar(() =>
          rechazarSolicitud(usuario.id, solicitud.id)
        );

        if (r.ok) cargar();
      } else {
        if (
          !(await confirmar(
            'Cancelar solicitud',
            '¿Cancelar tu solicitud?',
            'Cancelar solicitud',
            true
          ))
        ) return;

        const r = await ejecutar(() =>
          cancelarSolicitud(usuario.id, solicitud.id)
        );

        if (r.ok) cargar();
      }

      return;
    }

    if (
      intercambio &&
      ['En curso', 'Por confirmar'].includes(intercambio.estado)
    ) {
      const ok = await confirmar(
        'Cancelar intercambio',
        `Se cancelará el intercambio y se devolverán ${textoCreditos(
          intercambio.horas
        )} a ${
          soyOferente ? nombreCorto(otroNombre) : 'ti'
        }.`,
        'Cancelar intercambio',
        true
      );

      if (!ok) return;

      const r = await ejecutar(() =>
        cancelarIntercambio(usuario.id, intercambio.id)
      );

      if (r.ok) cargar();
      return;
    }

    router.back();
  };

  const accionPrincipal = async () => {
    if (solicitud.estado === 'Pendiente') {
      if (soyOferente) {
        router.push('/(tabs)/solicitudes');
      } else {
        router.back();
      }

      return;
    }

    if (
      intercambio &&
      ['En curso', 'Por confirmar'].includes(intercambio.estado)
    ) {
      const ok = await confirmar(
        'Confirmar finalizado',
        'Confirma que el servicio se realizó. Cuando ambos confirmen, los créditos se transferirán.',
        'Confirmar'
      );

      if (!ok) return;

      const r = await ejecutar(() =>
        marcarCompletado(usuario.id, intercambio.id)
      );

      if (!r.ok) return;

      await cargar();

      if (r.valor === 'Completado') {
        avisar(
          '¡Intercambio completado!',
          'Los créditos fueron transferidos. Califica el servicio.',
          () =>
            router.push(
              `/calificar-servicio?intercambioId=${intercambio.id}`
            )
        );
      } else {
        avisar(
          'Confirmación registrada',
          `Falta que ${nombreCorto(otroNombre)} confirme el intercambio.`
        );
      }

      return;
    }

    if (intercambio?.estado === 'Completado') {
      router.push(
        `/calificar-servicio?intercambioId=${intercambio.id}`
      );
      return;
    }

    router.back();
  };

  let textoCancelar = 'Volver';
  let textoPrincipal = 'Volver';
  let iconoPrincipal = 'arrow-back';

  if (solicitud.estado === 'Pendiente') {
    textoCancelar = soyOferente ? 'Rechazar' : 'Cancelar';
    textoPrincipal = soyOferente ? 'Responder' : 'Volver';
    iconoPrincipal = soyOferente
      ? 'chatbubble-ellipses'
      : 'arrow-back';
  } else if (
    intercambio &&
    ['En curso', 'Por confirmar'].includes(intercambio.estado)
  ) {
    textoCancelar = 'Cancelar';
    textoPrincipal = yaConfirme
      ? 'Ya confirmaste'
      : 'Confirmar finalizado';
    iconoPrincipal = 'checkmark-circle';
  } else if (intercambio?.estado === 'Completado') {
    textoPrincipal = miCalificacion
      ? 'Ver mi calificación'
      : 'Calificar';
    iconoPrincipal = 'star';
  }

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      <Header
        title="Detalle del intercambio"
        subtitle="Información del servicio"
        showBack={true}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.serviceCard}>
            <View
              style={[
                styles.serviceIcon,
                { backgroundColor: est.iconBg },
              ]}
            >
              <Ionicons
                name={est.ionicon}
                size={21}
                color={est.iconColor}
              />
            </View>

            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>
                {solicitud.titulo}
              </Text>

              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>
                  {solicitud.categoria}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.courseBadge,
                { backgroundColor: colorEstado.fondo },
              ]}
            >
              <Text
                style={[
                  styles.courseText,
                  { color: colorEstado.texto },
                ]}
              >
                {estado}
              </Text>
            </View>
          </View>

          <View style={styles.participantsCard}>
            <View style={styles.participant}>
              <View style={styles.avatarMe}>
                <Text style={styles.avatarMeText}>
                  {iniciales(usuario.nombre)}
                </Text>
              </View>

              <Text style={styles.personName}>
                Tú ({nombreCorto(usuario.nombre)})
              </Text>

              <Text style={styles.personDescription}>
                {soyOferente
                  ? 'Ofrece el servicio'
                  : 'Recibe el servicio'}
              </Text>
            </View>

            <View style={styles.exchangeIcon}>
              <Ionicons
                name="swap-horizontal"
                size={19}
                color={colors.primary}
              />
            </View>

            <View style={styles.participant}>
              <View style={styles.avatarOther}>
                <Text style={styles.avatarOtherText}>
                  {iniciales(otroNombre)}
                </Text>
              </View>

              <Text style={styles.personName}>
                {otroNombre}
              </Text>

              <Text style={styles.personDescription}>
                {soyOferente
                  ? 'Recibe el servicio'
                  : 'Ofrece el servicio'}
              </Text>
            </View>
          </View>

          <View style={styles.detailsCard}>
            {datos.map((dato, index) => (
              <View key={index} style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  {dato.etiqueta}
                </Text>

                <Text
                  style={[
                    styles.detailValue,
                    dato.verde && styles.greenText,
                    {
                      flexShrink: 1,
                      textAlign: 'right',
                      marginLeft: 12,
                    },
                  ]}
                >
                  {dato.valor}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.trackingCard}>
            <Text style={styles.trackingTitle}>
              Seguimiento
            </Text>

            {seguimiento.map((item, index) => {
              const completado = item.estado === 'completado';
              const actual = item.estado === 'actual';
              const pendiente = item.estado === 'pendiente';

              return (
                <View key={index} style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                    <View
                      style={[
                        styles.timelineCircle,
                        completado && styles.completedCircle,
                        actual && styles.currentCircle,
                        pendiente && styles.pendingCircle,
                      ]}
                    >
                      {completado && (
                        <Ionicons
                          name="checkmark"
                          size={15}
                          color="#FFFFFF"
                        />
                      )}

                      {actual && (
                        <View style={styles.currentDot} />
                      )}
                    </View>

                    {index !== seguimiento.length - 1 && (
                      <View
                        style={[
                          styles.timelineLine,
                          completado && styles.completedLine,
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.timelineInfo}>
                    <Text
                      style={[
                        styles.timelineTitle,
                        pendiente && styles.pendingText,
                      ]}
                    >
                      {item.titulo}
                    </Text>

                    <Text
                      style={[
                        styles.timelineDate,
                        pendiente && styles.pendingText,
                      ]}
                    >
                      {item.fecha}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              activeOpacity={0.8}
              onPress={accionCancelar}
            >
              <Text style={styles.cancelText}>
                {textoCancelar}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.confirmButton,
                yaConfirme &&
                  intercambio?.estado !== 'Completado' && {
                    opacity: 0.55,
                  },
              ]}
              activeOpacity={0.8}
              disabled={
                !!(
                  yaConfirme &&
                  intercambio?.estado !== 'Completado'
                )
              }
              onPress={accionPrincipal}
            >
              <Ionicons
                name={iconoPrincipal}
                size={15}
                color="#FFFFFF"
              />

              <Text style={styles.confirmText}>
                {textoPrincipal}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  body: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 19,
    borderTopRightRadius: 19,
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  scrollContent: {
    paddingBottom: 15,
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#EDF0F5',
  },
  serviceIcon: {
    width: 43,
    height: 43,
    borderRadius: 10,
    backgroundColor: '#EAE7FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EAE7FC',
    borderRadius: 15,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  categoryText: {
    fontSize: 9,
    color: '#5145CD',
    fontWeight: '600',
  },
  courseBadge: {
    backgroundColor: '#E3EAF9',
    borderRadius: 15,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  courseText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
  },
  participantsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#EDF0F5',
  },
  participant: {
    flex: 1,
    alignItems: 'center',
  },
  avatarMe: {
    width: 40,
    height: 40,
    borderRadius: 25,
    backgroundColor: '#EAE7FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  avatarMeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5145CD',
  },
  avatarOther: {
    width: 40,
    height: 40,
    borderRadius: 25,
    backgroundColor: '#FFF0DE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  avatarOtherText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#C76B00',
  },
  personName: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  personDescription: {
    fontSize: 9,
    color: colors.textSecondary,
    marginTop: 2,
  },
  exchangeIcon: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#E3EAF9',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 13,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#EDF0F5',
    gap: 13,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  greenText: {
    color: '#16A34A',
  },
  trackingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 13,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#EDF0F5',
  },
  trackingTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 9,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 35,
  },
  timelineLeft: {
    width: 30,
    alignItems: 'center',
  },
  timelineCircle: {
    width: 21,
    height: 21,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  completedCircle: {
    backgroundColor: '#2FA568',
  },
  currentCircle: {
    backgroundColor: '#E2EAFB',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  currentDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  pendingCircle: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  timelineLine: {
    position: 'absolute',
    top: 20,
    width: 2,
    height: 18,
    backgroundColor: '#CBD5E1',
  },
  completedLine: {
    backgroundColor: '#2FA568',
  },
  timelineInfo: {
    flex: 1,
    paddingLeft: 0,
    paddingBottom: 6,
  },
  timelineTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  timelineDate: {
    fontSize: 9,
    color: colors.textSecondary,
  },
  pendingText: {
    color: '#94A3B8',
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 10,
  },
  cancelButton: {
    flex: 1,
    height: 39,
    borderRadius: 8,
    backgroundColor: '#FCE5E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#E11D48',
  },
  confirmButton: {
    flex: 1.7,
    height: 39,
    borderRadius: 8,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  confirmText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
