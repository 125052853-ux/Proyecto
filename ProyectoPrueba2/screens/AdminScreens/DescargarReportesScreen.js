import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import Header from '../../components/Header';
import Button from '../../components/Button';
import DatePickerModal from '../../components/DatePickerModal';
import { useAuth } from '../../context/AuthContext';
import {
  TIPOS_REPORTE,
  generarReporte,
  listarReportesRecientes,
  compartirReporte,
  eliminarReporte,
} from '../../services/reportes';
import { ddmmaaaa, fechaCorta, tamanoArchivo, aTextoFecha } from '../../utils/formato';
import { avisar, confirmar } from '../../utils/dialogos';

const ICONOS_FORMATO = {
  pdf: { icono: '📄', fondo: '#FDECF0' },
  excel: { icono: '📗', fondo: '#E6F8F0' },
  csv: { icono: '🧾', fondo: '#E8EDF9' },
};

export default function DescargarReportesScreen() {
  const params = useLocalSearchParams();
  const { usuario } = useAuth();
  const hoy = aTextoFecha(new Date());
  const [tipoSel, setTipoSel] = useState(
    TIPOS_REPORTE.some((t) => t.id === params.tipo) ? params.tipo : 'usuarios'
  );
  const [formatoSel, setFormatoSel] = useState('pdf');
  const [desde, setDesde] = useState(params.desde ? `${params.desde} 00:00:00` : `${hoy.slice(0, 8)}01 00:00:00`);
  const [hasta, setHasta] = useState(params.hasta ? `${params.hasta} 23:59:59` : `${hoy.slice(0, 10)} 23:59:59`);
  const [calendario, setCalendario] = useState(null);
  const [recientes, setRecientes] = useState([]);
  const [generando, setGenerando] = useState(false);

  const opcionesReporte = TIPOS_REPORTE;

  const opcionesFormato = [
    { id: 'pdf', etiqueta: 'PDF' },
    { id: 'excel', etiqueta: 'Excel' },
    { id: 'csv', etiqueta: 'CSV' },
  ];

  const cargar = useCallback(async () => {
    setRecientes(await listarReportesRecientes(usuario.id));
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const descargar = async () => {
    setGenerando(true);
    try {
      const r = await generarReporte(usuario, {
        tipo: tipoSel,
        formato: formatoSel,
        desde: `${desde.slice(0, 10)} 00:00:00`,
        hasta: `${hasta.slice(0, 10)} 23:59:59`,
      });
      await cargar();
      await compartirReporte(r.uri, formatoSel);
    } catch (e) {
      avisar('No se pudo generar el reporte', e.message);
    } finally {
      setGenerando(false);
    }
  };

  const abrirReciente = async (item) => {
    try {
      await compartirReporte(item.uri, item.formato);
    } catch (e) {
      const borrar = await confirmar('Archivo no disponible', `${e.message}\n\n¿Quitarlo de la lista?`, 'Quitar', true);
      if (borrar) {
        await eliminarReporte(usuario.id, item.id);
        cargar();
      }
    }
  };

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Descargar reportes"
        subtitle="Exporta la información del sistema"
        showBack={true}
        rightComponent={
          <View style={globalStyles.adminProfilePill}>
            <Text style={{ marginRight: 4 }}>👤</Text>
            <Text style={globalStyles.adminProfileText}>{usuario?.rol} ▾</Text>
          </View>
        }
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
        >
          <View style={estilos.tarjeta}>
            <Text style={estilos.tituloSeccionTarjeta}>Tipo de reporte</Text>

            {opcionesReporte.map((opcion) => {
              const seleccionado = tipoSel === opcion.id;
              return (
                <TouchableOpacity
                  key={opcion.id}
                  style={estilos.filaRadio}
                  activeOpacity={0.7}
                  onPress={() => setTipoSel(opcion.id)}
                >
                  <View
                    style={[
                      estilos.radioExterior,
                      seleccionado && estilos.radioExteriorSeleccionado,
                    ]}
                  >
                    {seleccionado && <View style={estilos.radioInterior} />}
                  </View>
                  <Text
                    style={[
                      estilos.etiquetaRadio,
                      seleccionado && estilos.etiquetaRadioSeleccionada,
                    ]}
                  >
                    {opcion.etiqueta}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={estilos.tarjeta}>
            <Text style={estilos.tituloSeccionTarjeta}>Formato</Text>
            <View style={estilos.filaPildorasFormato}>
              {opcionesFormato.map((formato) => {
                const seleccionado = formatoSel === formato.id;
                return (
                  <TouchableOpacity
                    key={formato.id}
                    style={[
                      estilos.pildoraFormato,
                      seleccionado && estilos.pildoraFormatoSeleccionada,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => setFormatoSel(formato.id)}
                  >
                    <Text
                      style={[
                        estilos.textoPildoraFormato,
                        seleccionado && estilos.textoPildoraFormatoSeleccionada,
                      ]}
                    >
                      {formato.etiqueta}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={estilos.tarjeta}>
            <Text style={estilos.tituloSeccionTarjeta}>Rango de fechas</Text>
            <View style={estilos.filaFechas}>
              <TouchableOpacity style={estilos.contenedorEntradaFecha} onPress={() => setCalendario('desde')}>
                <Text style={estilos.valorEntradaFecha}>{ddmmaaaa(desde)}</Text>
                <Text>📅</Text>
              </TouchableOpacity>

              <TouchableOpacity style={estilos.contenedorEntradaFecha} onPress={() => setCalendario('hasta')}>
                <Text style={estilos.valorEntradaFecha}>{ddmmaaaa(hasta)}</Text>
                <Text>📅</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Button
            title={generando ? 'Generando...' : 'Descargar reporte'}
            icon={<Text style={estilos.iconoBotonDescarga}>⬇</Text>}
            style={estilos.botonDescarga}
            disabled={generando}
            onPress={descargar}
          />

          <Text style={estilos.tituloRecientes}>Descargas recientes</Text>

          {recientes.length === 0 ? (
            <Text style={{ color: colors.textSecondary, fontSize: typography.fontSizes.sm, marginBottom: spacing.lg }}>
              Aún no has generado reportes.
            </Text>
          ) : null}

          {recientes.map((item) => {
            const f = ICONOS_FORMATO[item.formato] || ICONOS_FORMATO.csv;
            return (
              <View key={item.id} style={estilos.tarjetaItemReciente}>
                <View style={[estilos.cajaIconoArchivo, { backgroundColor: f.fondo }]}>
                  <Text style={{ fontSize: 18 }}>{f.icono}</Text>
                </View>
                <View style={estilos.detallesArchivo}>
                  <Text style={estilos.nombreArchivo} numberOfLines={1}>
                    {item.nombre_archivo}
                  </Text>
                  <Text style={estilos.metaArchivo}>
                    {fechaCorta(item.fecha)} · {tamanoArchivo(item.tamano)}
                    {item.existe ? '' : ' · no disponible'}
                  </Text>
                </View>
                <TouchableOpacity style={estilos.botonAccionArchivo} onPress={() => abrirReciente(item)}>
                  <Text style={estilos.iconoAccionArchivo}>⬇</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      </View>

      <DatePickerModal
        visible={!!calendario}
        titulo={calendario === 'desde' ? 'Fecha desde' : 'Fecha hasta'}
        valor={calendario === 'desde' ? desde : hasta}
        permitirAnio
        onConfirm={(v) => (calendario === 'desde' ? setDesde(v) : setHasta(v))}
        onClose={() => setCalendario(null)}
      />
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
  tarjeta: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  tituloSeccionTarjeta: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  filaRadio: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  radioExterior: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  radioExteriorSeleccionado: {
    borderColor: colors.primary,
  },
  radioInterior: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  etiquetaRadio: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  etiquetaRadioSeleccionada: {
    color: colors.textPrimary,
    fontWeight: typography.fontWeights.semiBold,
  },
  filaPildorasFormato: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pildoraFormato: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  pildoraFormatoSeleccionada: {
    backgroundColor: '#DCE6F8',
    borderColor: '#B8CDF0',
  },
  textoPildoraFormato: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  textoPildoraFormatoSeleccionada: {
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
  filaFechas: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  contenedorEntradaFecha: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
  },
  valorEntradaFecha: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
  },
  botonDescarga: {
    marginVertical: spacing.md,
  },
  iconoBotonDescarga: {
    color: colors.white,
    fontSize: 16,
    marginRight: 6,
    fontWeight: 'bold',
  },
  tituloRecientes: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  tarjetaItemReciente: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cajaIconoArchivo: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  detallesArchivo: {
    flex: 1,
  },
  nombreArchivo: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  metaArchivo: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  botonAccionArchivo: {
    padding: 8,
  },
  iconoAccionArchivo: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold',
  },
});
