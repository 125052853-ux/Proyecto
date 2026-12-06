import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import Header from '../../components/Header';
import Button from '../../components/Button';
import CategoryIcon from '../../components/CategoryIcon';
import { useAuth } from '../../context/AuthContext';
import { obtenerServicio } from '../../services/catalogo';
import { resumenCreditos } from '../../services/creditos';
import { crearSolicitud, MAX_HORAS } from '../../services/intercambios';
import { esServicioFavorito, alternarServicioFavorito } from '../../services/valoraciones';
import { estiloCategoria } from '../../utils/categorias';
import { nombreCorto, textoCreditos } from '../../utils/formato';
import { avisar } from '../../utils/dialogos';

export default function ConfirmarServicioScreen() {
  const { servicioId } = useLocalSearchParams();
  const { usuario } = useAuth();
  const [servicio, setServicio] = useState(null);
  const [creditos, setCreditos] = useState(null);
  const [favorito, setFavorito] = useState(false);
  const [horas, setHoras] = useState(1);
  const [mensaje, setMensaje] = useState(
    'Hola, me interesa tu servicio. ¿Podemos coordinar días y horario?'
  );
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    const s = await obtenerServicio(Number(servicioId));
    if (!s || s.estado !== 'Disponible') {
      avisar('Servicio no disponible', 'El servicio ya no se encuentra disponible.', () => router.back());
      return;
    }
    setServicio(s);
    setCreditos(await resumenCreditos(usuario.id));
    setFavorito(await esServicioFavorito(usuario.id, s.id));
  }, [servicioId, usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  if (!servicio) return <View style={globalStyles.screenContainer} />;

  const est = estiloCategoria(servicio.tipo);
  const propio = servicio.usuario_id === usuario.id;
  const disponibles = creditos?.disponibles ?? 0;
  const suficiente = disponibles >= horas;
  const primerNombre = servicio.autor.split(' ')[0];

  const enviar = async () => {
    setEnviando(true);
    try {
      await crearSolicitud(usuario.id, servicio.id, horas, mensaje);
      avisar(
        'Solicitud enviada',
        `${primerNombre} recibirá tu solicitud. Los créditos se apartarán cuando la acepte.`,
        () => router.replace('/(tabs)/solicitudes')
      );
    } catch (e) {
      avisar('No se pudo enviar', e.message);
    } finally {
      setEnviando(false);
    }
  };

  const alternarFavorito = async () => {
    try {
      setFavorito(await alternarServicioFavorito(usuario.id, servicio.id));
    } catch (e) {
      avisar('Favoritos', e.message);
    }
  };

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Solicitar servicio"
        subtitle="Confirma tu solicitud"
        showBack={true}
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={estilos.tarjetaResumenServicio}>
            <View style={estilos.filaInfoSuperior}>
              <CategoryIcon type={servicio.tipo} size={48} />
              <View style={estilos.detallesServicio}>
                <Text style={estilos.tituloServicio}>
                  {servicio.titulo}
                </Text>
                <View style={[estilos.etiquetaTecnologia, { backgroundColor: est.fondoEtiqueta }]}>
                  <Text style={[estilos.textoEtiquetaTecnologia, { color: est.colorEtiqueta }]}>
                    {servicio.categoria}
                  </Text>
                </View>
              </View>
              {!propio ? (
                <TouchableOpacity onPress={alternarFavorito} style={{ padding: 4 }}>
                  <Text style={{ fontSize: 20 }}>{favorito ? '❤️' : '🤍'}</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <Text style={estilos.textoDescripcion}>
              {servicio.descripcion}
            </Text>
            {servicio.disponibilidad ? (
              <Text style={[estilos.textoDescripcion, { marginTop: -4 }]}>📅 {servicio.disponibilidad}</Text>
            ) : null}

            <View style={estilos.filaPieResumen}>
              <View style={estilos.grupoAutor}>
                <View style={estilos.avatarAutor}>
                  <Text style={{ fontSize: 13 }}>👤</Text>
                </View>
                <Text style={estilos.nombreAutor}>
                  {nombreCorto(servicio.autor)}
                  {servicio.resenas ? `  ⭐ ${servicio.calificacion} (${servicio.resenas})` : ''}
                </Text>
              </View>

              <Text style={estilos.textoTarifa}>1 crédito / hora</Text>
            </View>
          </View>

          <View style={estilos.tarjetaFormularioSolicitud}>
            <Text style={estilos.etiquetaCampo}>Mensaje para {primerNombre}</Text>
            <TextInput
              style={estilos.inputMensaje}
              value={mensaje}
              onChangeText={setMensaje}
              multiline={true}
              numberOfLines={4}
              maxLength={300}
            />

            <View style={estilos.filaContador}>
              <Text style={estilos.etiquetaContador}>Horas solicitadas</Text>

              <View style={estilos.controlesContador}>
                <TouchableOpacity
                  style={estilos.botonRestaContador}
                  activeOpacity={0.7}
                  onPress={() => setHoras(Math.max(1, horas - 1))}
                >
                  <Text style={estilos.iconoRestaContador}>−</Text>
                </TouchableOpacity>

                <Text style={estilos.valorContador}>{horas}</Text>

                <TouchableOpacity
                  style={estilos.botonSumaContador}
                  activeOpacity={0.7}
                  onPress={() => setHoras(Math.min(MAX_HORAS, horas + 1))}
                >
                  <Text style={estilos.iconoSumaContador}>＋</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={estilos.divisor} />

            <View style={estilos.filaCosto}>
              <Text style={estilos.etiquetaCosto}>Créditos disponibles</Text>
              <Text style={[estilos.valorCosto, !suficiente && { color: colors.danger }]}>
                {textoCreditos(disponibles)}
              </Text>
            </View>

            <View style={estilos.filaCosto}>
              <Text style={estilos.etiquetaCostoTotal}>Total a pagar</Text>
              <Text style={estilos.valorCostoTotal}>
                {horas} {horas === 1 ? 'crédito' : 'créditos'}
              </Text>
            </View>

            <Text style={[estilos.avisoCreditos, !suficiente && { color: colors.dangerText }]}>
              {propio
                ? 'Este es tu propio servicio; no puedes solicitarlo.'
                : !suficiente
                  ? 'No tienes créditos suficientes. Ofrece un servicio para ganar más.'
                  : creditos?.comprometidos
                    ? `Los créditos se descuentan al aceptar la solicitud. Tienes ${textoCreditos(creditos.comprometidos)} apartados en solicitudes pendientes.`
                    : 'Los créditos se descuentan al aceptar la solicitud.'}
            </Text>
          </View>

          <View style={estilos.filaBotones}>
            <Button
              title="Cancelar"
              variant="secondary"
              style={estilos.botonCancelar}
              onPress={() => router.back()}
            />
            <Button
              title={enviando ? 'Enviando...' : 'Enviar solicitud'}
              icon={<Text style={estilos.iconoEnviar}>✈️</Text>}
              style={estilos.botonEnviar}
              disabled={enviando || propio || !suficiente}
              onPress={enviar}
            />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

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
  tarjetaResumenServicio: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  filaInfoSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detallesServicio: {
    flex: 1,
    marginLeft: spacing.md,
  },
  tituloServicio: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  etiquetaTecnologia: {
    backgroundColor: '#EDE9FE',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    marginTop: 4,
  },
  textoEtiquetaTecnologia: {
    fontSize: 10,
    color: '#6D28D9',
    fontWeight: typography.fontWeights.semiBold,
  },
  textoDescripcion: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginVertical: spacing.md,
    lineHeight: 16,
  },
  filaPieResumen: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
  },
  grupoAutor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarAutor: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  nombreAutor: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
  textoTarifa: {
    fontSize: typography.fontSizes.xs,
    color: '#059669',
    fontWeight: typography.fontWeights.bold,
  },
  tarjetaFormularioSolicitud: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  etiquetaCampo: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  inputMensaje: {
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    minHeight: 90,
    textAlignVertical: 'top',
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  filaContador: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  etiquetaContador: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  controlesContador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  botonRestaContador: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoRestaContador: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold',
  },
  valorContador: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    minWidth: 20,
    textAlign: 'center',
  },
  botonSumaContador: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoSumaContador: {
    fontSize: 18,
    color: colors.white,
    fontWeight: 'bold',
  },
  divisor: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: spacing.sm,
  },
  filaCosto: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  etiquetaCosto: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
  valorCosto: {
    fontSize: typography.fontSizes.xs,
    color: colors.textPrimary,
    fontWeight: typography.fontWeights.semiBold,
  },
  etiquetaCostoTotal: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    fontWeight: typography.fontWeights.bold,
  },
  valorCostoTotal: {
    fontSize: typography.fontSizes.sm,
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
  avisoCreditos: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  filaBotones: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  botonCancelar: {
    flex: 1,
  },
  botonEnviar: {
    flex: 1.4,
  },
  iconoEnviar: {
    color: colors.white,
    fontSize: 14,
    marginRight: 6,
  },
});
