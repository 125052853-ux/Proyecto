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
import CategoryIcon from '../../components/CategoryIcon';
import ModalBase from '../../components/ModalBase';
import Button from '../../components/Button';
import Input from '../../components/Input';
import DatePickerModal from '../../components/DatePickerModal';
import { useAuth } from '../../context/AuthContext';
import {
  solicitudesRecibidas,
  solicitudesEnviadas,
  aceptarSolicitud,
  rechazarSolicitud,
  MODALIDADES,
} from '../../services/intercambios';
import { fechaCorta, fechaLarga, nombreCorto, hoyISO, aTextoFecha, sumarDias } from '../../utils/formato';
import { avisar, ejecutar } from '../../utils/dialogos';

const NOTAS = {
  Pendiente: 'Esperando la respuesta del usuario.',
  Aceptada: 'El usuario aceptó tu solicitud.',
  Rechazada: 'El usuario rechazó tu solicitud.',
  Cancelada: 'La solicitud fue cancelada.',
};

function tipoEstado(estado) {
  if (estado === 'Aceptada') return 'active';
  if (estado === 'Rechazada' || estado === 'Cancelada') return 'inactive';
  return 'pending';
}

function fechaSugerida() {
  const d = sumarDias(new Date(), 1);
  d.setHours(17, 0, 0, 0);
  return aTextoFecha(d);
}

export default function GestionarSolicitudesScreen() {
  const { usuario } = useAuth();
  const [pestana, setPestana] = useState('recibidas');
  const [recibidas, setRecibidas] = useState([]);
  const [enviadas, setEnviadas] = useState([]);
  const [aceptando, setAceptando] = useState(null);
  const [fecha, setFecha] = useState(fechaSugerida());
  const [modalidad, setModalidad] = useState(MODALIDADES[0]);
  const [verCalendario, setVerCalendario] = useState(false);
  const [rechazando, setRechazando] = useState(null);
  const [motivo, setMotivo] = useState('');

  const cargar = useCallback(async () => {
    if (!usuario?.id) return;
    setRecibidas(await solicitudesRecibidas(usuario.id));
    setEnviadas(await solicitudesEnviadas(usuario.id));
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const confirmarAceptar = async () => {
    const s = aceptando;
    try {
      await aceptarSolicitud(usuario.id, s.id, { fechaProgramada: fecha, modalidad });
      setAceptando(null);
      await cargar();
      avisar(
        'Solicitud aceptada',
        `Se creó el intercambio y se retuvieron ${s.horas} crédito(s) a ${nombreCorto(s.solicitante)}.`,
        () => router.push(`/detalle-intercambio?solicitudId=${s.id}`)
      );
    } catch (e) {
      avisar('No se pudo aceptar', e.message);
    }
  };

  const confirmarRechazo = async () => {
    const r = await ejecutar(() => rechazarSolicitud(usuario.id, rechazando.id, motivo));
    if (r.ok) {
      setRechazando(null);
      cargar();
    }
  };

  const pendientesRecibidas = recibidas.filter((s) => s.estado === 'Pendiente').length;

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Gestionar solicitudes"
        subtitle="Revisa el estado de tus solicitudes"
        showBack={false}
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
        >
          <View style={estilos.contenedorCambioPestana}>
            <TouchableOpacity
              style={
                pestana === 'enviadas'
                  ? estilos.botonPestanaActiva
                  : estilos.botonPestanaInactiva
              }
              activeOpacity={0.7}
              onPress={() => setPestana('enviadas')}
            >
              <Text
                style={
                  pestana === 'enviadas'
                    ? estilos.textoBotonPestanaActiva
                    : estilos.textoBotonPestanaInactiva
                }
              >
                Enviadas ({enviadas.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={
                pestana === 'recibidas'
                  ? estilos.botonPestanaActiva
                  : estilos.botonPestanaInactiva
              }
              activeOpacity={0.7}
              onPress={() => setPestana('recibidas')}
            >
              <Text
                style={
                  pestana === 'recibidas'
                    ? estilos.textoBotonPestanaActiva
                    : estilos.textoBotonPestanaInactiva
                }
              >
                Recibidas ({pendientesRecibidas})
              </Text>
            </TouchableOpacity>
          </View>

          {pestana === 'recibidas' && (
            <>
              <Text style={estilos.tituloSeccion}>Solicitudes recibidas</Text>

              {recibidas.length === 0 ? (
                <Text style={extra.vacio}>Aún no recibes solicitudes. Publica un servicio para empezar.</Text>
              ) : null}

              {recibidas.map((solicitud) => {
                const pendiente = solicitud.estado === 'Pendiente';
                const te = tipoEstado(solicitud.estado);
                return (
                  <View key={solicitud.id} style={estilos.tarjeta}>
                    <View style={estilos.filaEncabezadoTarjeta}>
                      <CategoryIcon type={solicitud.tipo} size={44} />
                      <View style={estilos.grupoInfoEncabezado}>
                        <View style={estilos.filaTituloEstado}>
                          <Text style={estilos.tituloSolicitud}>{solicitud.titulo}</Text>
                          {pendiente ? (
                            <View style={estilos.insigniaPendiente}>
                              <Text style={estilos.textoInsigniaPendiente}>{solicitud.estado}</Text>
                            </View>
                          ) : (
                            <View
                              style={[
                                estilos.pildoraEstado,
                                te === 'active' && estilos.pildoraEstadoAceptada,
                                te === 'inactive' && estilos.pildoraEstadoRechazada,
                              ]}
                            >
                              <Text
                                style={[
                                  estilos.textoPildoraEstado,
                                  te === 'active' && estilos.textoEstadoAceptada,
                                  te === 'inactive' && estilos.textoEstadoRechazada,
                                ]}
                              >
                                {solicitud.estado}
                              </Text>
                            </View>
                          )}
                        </View>

                        <View style={estilos.filaRemitente}>
                          <Text style={{ fontSize: 12, marginRight: 4 }}>👤</Text>
                          <Text style={estilos.nombreRemitente}>{nombreCorto(solicitud.solicitante)}</Text>
                          <Text style={estilos.metaFecha}>
                            {' '}
                            📅 {fechaCorta(solicitud.fecha_solicitud)} · {solicitud.horas} h
                          </Text>
                        </View>
                      </View>
                    </View>

                    <Text style={estilos.textoMensaje}>{solicitud.mensaje}</Text>

                    {pendiente ? (
                      <View style={estilos.filaBotonesAccion}>
                        <TouchableOpacity
                          style={estilos.botonAceptar}
                          activeOpacity={0.8}
                          onPress={() => {
                            setFecha(fechaSugerida());
                            setModalidad(MODALIDADES[0]);
                            setAceptando(solicitud);
                          }}
                        >
                          <Text style={estilos.textoBotonAceptar}>Aceptar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={estilos.botonRechazar}
                          activeOpacity={0.8}
                          onPress={() => {
                            setMotivo('');
                            setRechazando(solicitud);
                          }}
                        >
                          <Text style={estilos.textoBotonRechazar}>Rechazar</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={estilos.filaNotaPie}>
                        <Text style={estilos.textoNota}>
                          {solicitud.estado === 'Aceptada'
                            ? `Intercambio ${solicitud.estado_intercambio?.toLowerCase() || 'creado'}.`
                            : solicitud.motivo || NOTAS[solicitud.estado]}
                        </Text>
                        <TouchableOpacity
                          style={estilos.botonDetalles}
                          activeOpacity={0.8}
                          onPress={() => router.push(`/detalle-intercambio?solicitudId=${solicitud.id}`)}
                        >
                          <Text style={estilos.textoBotonDetalles}>Ver detalles</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })}
            </>
          )}

          {pestana === 'enviadas' && (
            <>
              <Text style={estilos.tituloSeccion}>Solicitudes enviadas</Text>

              {enviadas.length === 0 ? (
                <Text style={extra.vacio}>Aún no envías solicitudes.</Text>
              ) : null}

              {enviadas.map((solicitud) => {
                const te = tipoEstado(solicitud.estado);
                return (
                  <View key={solicitud.id} style={estilos.tarjeta}>
                    <View style={estilos.filaEncabezadoTarjeta}>
                      <CategoryIcon type={solicitud.tipo} size={44} />
                      <View style={estilos.grupoInfoEncabezado}>
                        <View style={estilos.filaTituloEstado}>
                          <Text style={estilos.tituloSolicitud}>{solicitud.titulo}</Text>
                          <View
                            style={[
                              estilos.pildoraEstado,
                              te === 'active' && estilos.pildoraEstadoAceptada,
                              te === 'inactive' && estilos.pildoraEstadoRechazada,
                            ]}
                          >
                            <Text
                              style={[
                                estilos.textoPildoraEstado,
                                te === 'active' && estilos.textoEstadoAceptada,
                                te === 'inactive' && estilos.textoEstadoRechazada,
                              ]}
                            >
                              {solicitud.estado}
                            </Text>
                          </View>
                        </View>

                        <View style={estilos.filaRemitente}>
                          <Text style={{ fontSize: 12, marginRight: 4 }}>👤</Text>
                          <Text style={estilos.nombreRemitente}>
                            {nombreCorto(solicitud.oferente)}
                          </Text>
                          <Text style={estilos.metaFecha}> 📅 {fechaCorta(solicitud.fecha_solicitud)}</Text>
                        </View>
                      </View>
                    </View>

                    <View style={estilos.filaNotaPie}>
                      <Text style={estilos.textoNota}>
                        {solicitud.estado === 'Rechazada' && solicitud.motivo
                          ? `Rechazada: ${solicitud.motivo}`
                          : NOTAS[solicitud.estado]}
                      </Text>
                      <TouchableOpacity
                        style={estilos.botonDetalles}
                        activeOpacity={0.8}
                        onPress={() => router.push(`/detalle-intercambio?solicitudId=${solicitud.id}`)}
                      >
                        <Text style={estilos.textoBotonDetalles}>Ver detalles</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </>
          )}
        </ScrollView>
      </View>

      <ModalBase
        visible={!!aceptando}
        titulo="Aceptar solicitud"
        subtitulo={aceptando ? `${aceptando.titulo} · ${aceptando.horas} h con ${nombreCorto(aceptando.solicitante)}` : ''}
        onClose={() => setAceptando(null)}
      >
        <Text style={extra.etiqueta}>Fecha y hora del servicio</Text>
        <TouchableOpacity style={extra.selector} onPress={() => setVerCalendario(true)}>
          <Text style={extra.selectorTexto}>{fechaLarga(fecha)}</Text>
          <Text>📅</Text>
        </TouchableOpacity>

        <Text style={extra.etiqueta}>Modalidad</Text>
        <View style={extra.chips}>
          {MODALIDADES.map((m) => (
            <TouchableOpacity
              key={m}
              style={[extra.chip, modalidad === m && extra.chipActivo]}
              onPress={() => setModalidad(m)}
            >
              <Text style={[extra.chipTexto, modalidad === m && extra.chipTextoActivo]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={extra.aviso}>
          Al aceptar se retendrán {aceptando?.horas} crédito(s) del solicitante. Se te transferirán cuando ambos
          confirmen que el servicio finalizó.
        </Text>
        <Button title="Aceptar y crear intercambio" onPress={confirmarAceptar} />
      </ModalBase>

      <ModalBase
        visible={!!rechazando}
        titulo="Rechazar solicitud"
        subtitulo={rechazando?.titulo}
        onClose={() => setRechazando(null)}
      >
        <Input
          label="Motivo (opcional)"
          placeholder="Ej. No tengo disponibilidad esta semana"
          value={motivo}
          onChangeText={setMotivo}
          multiline
          charLimit={150}
        />
        <Button title="Rechazar solicitud" variant="destructive" onPress={confirmarRechazo} />
      </ModalBase>

      <DatePickerModal
        visible={verCalendario}
        titulo="Fecha del servicio"
        valor={fecha}
        conHora
        minimo={hoyISO()}
        onConfirm={setFecha}
        onClose={() => setVerCalendario(false)}
      />
    </View>
  );
}

const extra = StyleSheet.create({
  vacio: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.sm,
    textAlign: 'center',
    marginVertical: spacing.lg,
  },
  etiqueta: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semiBold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  selector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 50,
    marginBottom: spacing.lg,
  },
  selectorTexto: {
    color: colors.textPrimary,
    fontSize: typography.fontSizes.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipActivo: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipTexto: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chipTextoActivo: {
    color: colors.white,
  },
  aviso: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 17,
  },
});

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
  contenedorCambioPestana: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  botonPestanaActiva: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotonPestanaActiva: {
    color: colors.white,
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semiBold,
  },
  botonPestanaInactiva: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotonPestanaInactiva: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
  },
  tituloSeccion: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  tarjeta: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  filaEncabezadoTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  grupoInfoEncabezado: {
    flex: 1,
    marginLeft: spacing.md,
  },
  filaTituloEstado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloSolicitud: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  insigniaPendiente: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  textoInsigniaPendiente: {
    fontSize: 10,
    color: '#92400E',
    fontWeight: typography.fontWeights.semiBold,
  },
  filaRemitente: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  nombreRemitente: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  metaFecha: {
    fontSize: 10,
    color: colors.textMuted,
    marginLeft: 6,
  },
  textoMensaje: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginVertical: spacing.md,
    lineHeight: 16,
  },
  filaBotonesAccion: {
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'flex-end',
  },
  botonAceptar: {
    backgroundColor: '#10B981',
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
  },
  textoBotonAceptar: {
    color: colors.white,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
  },
  botonRechazar: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
  },
  textoBotonRechazar: {
    color: '#B91C1C',
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
  },
  pildoraEstado: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  pildoraEstadoAceptada: {
    backgroundColor: '#DCFCE7',
  },
  textoEstadoAceptada: {
    color: '#15803D',
  },
  pildoraEstadoRechazada: {
    backgroundColor: '#FEE2E2',
  },
  textoEstadoRechazada: {
    color: '#B91C1C',
  },
  textoPildoraEstado: {
    fontSize: 10,
    fontWeight: typography.fontWeights.semiBold,
  },
  filaNotaPie: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.xs,
  },
  textoNota: {
    fontSize: 11,
    color: colors.textMuted,
    flex: 1,
  },
  botonDetalles: {
    backgroundColor: '#E8EDF9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.md,
  },
  textoBotonDetalles: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
});
