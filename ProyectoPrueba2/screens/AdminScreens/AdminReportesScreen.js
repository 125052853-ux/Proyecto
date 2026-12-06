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
import SelectModal from '../../components/SelectModal';
import DatePickerModal from '../../components/DatePickerModal';
import { useAuth } from '../../context/AuthContext';
import { rutaPerfil } from '../../services/usuarios';
import {
  indicadores,
  resumenPorRango,
  intercambiosPorCategoria,
  rangoPeriodo,
  PERIODOS,
  TIPOS_REPORTE,
} from '../../services/reportes';
import { estiloCategoria } from '../../utils/categorias';
import { ddmmaaaa, aTextoFecha } from '../../utils/formato';
import { avisar } from '../../utils/dialogos';

const reportTypes = [
  { id: 'usuarios', title: 'Reporte de usuarios', subtitle: 'Lista de todos los usuarios con su rol y estado.', icon: '👥', bg: '#E0E7FF' },
  { id: 'participantes', title: 'Reporte de participantes', subtitle: 'Participantes activos, habilidades y servicios.', icon: '👤', bg: '#DCFCE7' },
  { id: 'habilidades', title: 'Reporte de habilidades', subtitle: 'Habilidades registradas por categoría y participante.', icon: '🧑‍🚒', bg: '#FEF3C7' },
  { id: 'solicitudes', title: 'Reporte de solicitudes', subtitle: 'Solicitudes de servicios e intercambios.', icon: '📄', bg: '#FCE7F3' },
  { id: 'intercambios', title: 'Reporte de intercambios', subtitle: 'Intercambios realizados y créditos transferidos.', icon: '🔄', bg: '#CFFAFE' },
  { id: 'general', title: 'Reporte general', subtitle: 'Vista general de la actividad del sistema.', icon: '📊', bg: '#EDE9FE' },
];

function inicioDeMes() {
  const d = new Date();
  return aTextoFecha(new Date(d.getFullYear(), d.getMonth(), 1));
}

export default function AdminReportesScreen() {
  const { usuario } = useAuth();
  const [ind, setInd] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [porCategoria, setPorCategoria] = useState([]);
  const [periodo, setPeriodo] = useState('mes');
  const [verPeriodos, setVerPeriodos] = useState(false);
  const [tipo, setTipo] = useState('general');
  const [verTipos, setVerTipos] = useState(false);
  const [desde, setDesde] = useState(inicioDeMes());
  const [hasta, setHasta] = useState(aTextoFecha(new Date()));
  const [calendario, setCalendario] = useState(null); // 'desde' | 'hasta'

  const cargar = useCallback(async () => {
    const rango = rangoPeriodo(periodo);
    const [i, r, c] = await Promise.all([
      indicadores(),
      resumenPorRango(rango.desde, rango.hasta),
      intercambiosPorCategoria(rango.desde, rango.hasta),
    ]);
    setInd(i);
    setChartData(r);
    setPorCategoria(c);
  }, [periodo]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const irADescarga = (tipoReporte = tipo) => {
    if (desde.slice(0, 10) > hasta.slice(0, 10)) {
      avisar('Rango inválido', 'La fecha "desde" no puede ser mayor que la fecha "hasta".');
      return;
    }
    router.push(
      `/descargar-reportes?tipo=${tipoReporte}&desde=${encodeURIComponent(desde.slice(0, 10))}&hasta=${encodeURIComponent(hasta.slice(0, 10))}`
    );
  };

  const maxVal = Math.max(1, ...chartData.map((c) => c.value));
  const maxCat = Math.max(1, ...porCategoria.map((c) => c.value));
  const etiquetaPeriodo = PERIODOS.find((p) => p.id === periodo)?.etiqueta;

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Reportes"
        subtitle="Consulta y genera reportes del sistema"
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
          <View style={styles.statsRow}>
            <View style={[styles.statBox, { backgroundColor: '#E8EDF9' }]}>
              <Text style={styles.statIcon}>👥</Text>
              <Text style={styles.statNumber}>{ind?.usuarios ?? 0}</Text>
              <Text style={styles.statLabel}>Usuarios registrados</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: '#E6F8F0' }]}>
              <Text style={styles.statIcon}>👤</Text>
              <Text style={styles.statNumber}>{ind?.participantes_activos ?? 0}</Text>
              <Text style={styles.statLabel}>Participantes activos</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: '#FEF6E6' }]}>
              <Text style={styles.statIcon}>🧑‍🚒</Text>
              <Text style={styles.statNumber}>{ind?.habilidades ?? 0}</Text>
              <Text style={styles.statLabel}>Habilidades registradas</Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: '#FDECF0' }]}>
              <Text style={styles.statIcon}>📄</Text>
              <Text style={styles.statNumber}>{ind?.solicitudes_pendientes ?? 0}</Text>
              <Text style={styles.statLabel}>Solicitudes pendientes</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={[styles.statBox, { backgroundColor: '#EDE9FE' }]}>
              <Text style={styles.statIcon}>🔄</Text>
              <Text style={styles.statNumber}>{ind?.intercambios_completados ?? 0}</Text>
              <Text style={styles.statLabel}>Intercambios completados</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: '#CFFAFE' }]}>
              <Text style={styles.statIcon}>⏳</Text>
              <Text style={styles.statNumber}>{ind?.horas_intercambiadas ?? 0}</Text>
              <Text style={styles.statLabel}>Horas intercambiadas</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: '#E6F8F0' }]}>
              <Text style={styles.statIcon}>🛠️</Text>
              <Text style={styles.statNumber}>{ind?.servicios ?? 0}</Text>
              <Text style={styles.statLabel}>Servicios disponibles</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: '#FEF6E6' }]}>
              <Text style={styles.statIcon}>📁</Text>
              <Text style={styles.statNumber}>{ind?.categorias ?? 0}</Text>
              <Text style={styles.statLabel}>Categorías</Text>
            </View>
          </View>

          <View style={styles.filterCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.filterTitle}>▼ Filtros</Text>
            </View>

            <View style={styles.filterFieldsRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Tipo de reporte</Text>
                <TouchableOpacity style={styles.dropdownBox} onPress={() => setVerTipos(true)}>
                  <Text style={styles.dropdownText} numberOfLines={1}>
                    {TIPOS_REPORTE.find((t) => t.id === tipo)?.etiqueta.replace('Reporte de ', '').replace('Reporte ', '')}
                  </Text>
                  <Text style={styles.dropdownArrow}>▾</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Fecha desde</Text>
                <TouchableOpacity style={styles.dateBox} onPress={() => setCalendario('desde')}>
                  <Text style={styles.dateText}>{ddmmaaaa(desde)}</Text>
                  <Text>📅</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Fecha hasta</Text>
                <TouchableOpacity style={styles.dateBox} onPress={() => setCalendario('hasta')}>
                  <Text style={styles.dateText}>{ddmmaaaa(hasta)}</Text>
                  <Text>📅</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Button
              title="Generar y descargar reporte"
              icon={<Text style={styles.btnIcon}>🔍</Text>}
              style={styles.generateButton}
              onPress={() => irADescarga()}
            />
          </View>

          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Resumen general</Text>
              <TouchableOpacity style={styles.periodPill} onPress={() => setVerPeriodos(true)}>
                <Text style={styles.periodText}>{etiquetaPeriodo} ▾</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.chartContainer}>
              {chartData.map((item, idx) => {
                const barHeight = (item.value / maxVal) * 110;
                return (
                  <View key={idx} style={styles.barColumn}>
                    <Text style={styles.barValue}>{item.value}</Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            height: Math.max(barHeight, item.value > 0 ? 4 : 0),
                            backgroundColor: item.color,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.barLabel}>{item.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Intercambios por categoría</Text>
              <View style={styles.periodPill}>
                <Text style={styles.periodText}>{etiquetaPeriodo}</Text>
              </View>
            </View>
            {porCategoria.map((c) => {
              const est = estiloCategoria(c.tipo);
              return (
                <View key={c.label} style={extra.filaBarra}>
                  <Text style={extra.etiquetaBarra} numberOfLines={1}>
                    {c.label}
                  </Text>
                  <View style={extra.pistaBarra}>
                    <View
                      style={[
                        extra.rellenoBarra,
                        { width: `${(c.value / maxCat) * 100}%`, backgroundColor: est.iconColor },
                      ]}
                    />
                  </View>
                  <Text style={extra.valorBarra}>{c.value}</Text>
                </View>
              );
            })}
            {porCategoria.every((c) => c.value === 0) ? (
              <Text style={extra.sinDatos}>Aún no hay intercambios completados en este periodo.</Text>
            ) : null}
          </View>

          <View style={styles.reportTypesCard}>
            <Text style={styles.reportTypesHeader}>Tipos de reportes</Text>

            {reportTypes.map((rt) => (
              <TouchableOpacity
                key={rt.id}
                style={styles.reportTypeRow}
                activeOpacity={0.7}
                onPress={() => irADescarga(rt.id)}
              >
                <View style={[styles.reportIconBox, { backgroundColor: rt.bg }]}>
                  <Text style={{ fontSize: 18 }}>{rt.icon}</Text>
                </View>

                <View style={styles.reportTextGroup}>
                  <Text style={styles.reportItemTitle}>{rt.title}</Text>
                  <Text style={styles.reportItemSubtitle}>{rt.subtitle}</Text>
                </View>

                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      <SelectModal
        visible={verPeriodos}
        titulo="Periodo de la gráfica"
        opciones={PERIODOS.map((p) => ({ valor: p.id, etiqueta: p.etiqueta }))}
        seleccionado={periodo}
        onSelect={setPeriodo}
        onClose={() => setVerPeriodos(false)}
      />
      <SelectModal
        visible={verTipos}
        titulo="Tipo de reporte"
        opciones={TIPOS_REPORTE.map((t) => ({ valor: t.id, etiqueta: t.etiqueta }))}
        seleccionado={tipo}
        onSelect={setTipo}
        onClose={() => setVerTipos(false)}
      />
      <DatePickerModal
        visible={!!calendario}
        titulo={calendario === 'desde' ? 'Fecha desde' : 'Fecha hasta'}
        valor={calendario === 'desde' ? desde : hasta}
        permitirAnio
        onConfirm={(f) => (calendario === 'desde' ? setDesde(f) : setHasta(f))}
        onClose={() => setCalendario(null)}
      />
    </View>
  );
}

const extra = StyleSheet.create({
  filaBarra: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  etiquetaBarra: {
    width: 86,
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
  pistaBarra: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.background,
    overflow: 'hidden',
    marginHorizontal: spacing.sm,
  },
  rellenoBarra: {
    height: '100%',
    borderRadius: 5,
  },
  valorBarra: {
    width: 24,
    textAlign: 'right',
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  sinDatos: {
    fontSize: typography.fontSizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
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
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.md,
  },
  statBox: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  statNumber: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 9,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
    lineHeight: 11,
  },
  filterCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  sectionHeaderRow: {
    marginBottom: spacing.sm,
  },
  filterTitle: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  filterFieldsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.md,
  },
  fieldLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  dropdownBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    paddingHorizontal: 8,
    height: 38,
  },
  dropdownText: {
    fontSize: 12,
    color: colors.textPrimary,
  },
  dropdownArrow: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  dateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    paddingHorizontal: 6,
    height: 38,
  },
  dateText: {
    fontSize: 11,
    color: colors.textPrimary,
  },
  generateButton: {
    height: 42,
  },
  btnIcon: {
    fontSize: 14,
    color: colors.white,
    marginRight: 6,
  },
  chartCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  chartTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  periodPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barValue: {
    fontSize: 11,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  barTrack: {
    width: 28,
    height: 110,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    width: '100%',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  barLabel: {
    fontSize: 9,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
  reportTypesCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  reportTypesHeader: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  reportTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  reportIconBox: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  reportTextGroup: {
    flex: 1,
  },
  reportItemTitle: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semiBold,
    color: colors.textPrimary,
  },
  reportItemSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  chevron: {
    fontSize: 20,
    color: colors.textMuted,
  },
});
