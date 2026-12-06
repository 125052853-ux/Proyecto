import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import { colors } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';
import { resumenCreditos, listarMovimientos } from '../../services/creditos';
import { fechaHora, mesAnio } from '../../utils/formato';

const filtros = ['Todos', 'Ganados', 'Gastados', 'Retenidos'];

// Presentación de cada tipo de movimiento del libro de créditos
const PRESENTACION = {
  Bono: { categoria: 'Ganados', icono: 'gift', color: '#269F62', fondo: '#DFF4E9' },
  Abono: { categoria: 'Ganados', icono: 'arrow-down', color: '#269F62', fondo: '#DFF4E9' },
  Cargo: { categoria: 'Gastados', icono: 'arrow-up', color: '#F04458', fondo: '#FCE5E8' },
  Retención: { categoria: 'Retenidos', icono: 'time-outline', color: '#F59E0B', fondo: '#FFF0DC' },
  Reembolso: { categoria: 'Reembolsos', icono: 'refresh', color: '#2563EB', fondo: '#E0E7FF' },
  Liberada: { categoria: 'Liberados', icono: 'close-circle-outline', color: '#94A3B8', fondo: '#F1F5F9' },
};

export default function MisCreditosScreen() {
  const { usuario } = useAuth();
  const [filtro, setFiltro] = useState('Todos');
  const [mes, setMes] = useState('Todos los meses');
  const [mostrarMeses, setMostrarMeses] = useState(false);
  const [resumen, setResumen] = useState({ saldo: 0, ganados: 0, gastados: 0, retenidos: 0, disponibles: 0, comprometidos: 0 });
  const [movimientos, setMovimientos] = useState([]);

  const cargar = useCallback(async () => {
    setResumen(await resumenCreditos(usuario.id));
    setMovimientos(
      (await listarMovimientos(usuario.id)).map((m) => {
        const p = PRESENTACION[m.tipo];
        return {
          ...m,
          ...p,
          nombre: m.concepto,
          descripcion: m.detalle || m.tipo,
          fechaTexto: fechaHora(m.fecha),
          mes: mesAnio(m.fecha),
          cantidadTexto: `${m.cantidad > 0 ? '+' : '−'}${Math.abs(m.cantidad)}`,
        };
      })
    );
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const meses = ['Todos los meses', ...new Set(movimientos.map((m) => m.mes))];

  const resultados = movimientos.filter((item) => {
    const okMes = mes === 'Todos los meses' || item.mes === mes;
    const okTipo = filtro === 'Todos' || item.categoria === filtro;
    return okMes && okTipo;
  });

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

      <Header
        title="Mis créditos"
        subtitle="Consulta tu saldo y movimientos"
        showBack={true}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.balanceCard}>
            <View style={styles.decorativeCircle} />

            <View style={styles.balanceHeader}>
              <View>
                <Text style={styles.balanceLabel}>Saldo disponible</Text>
                <View style={styles.balanceRow}>
                  <Text style={styles.balanceNumber}>{resumen.saldo}</Text>
                  <Text style={styles.balanceUnit}>créditos</Text>
                </View>
                <Text style={styles.balanceDescription}>
                  Equivalen a {resumen.saldo} {resumen.saldo === 1 ? 'hora' : 'horas'} de servicio
                  {resumen.comprometidos ? ` · ${resumen.comprometidos} en solicitudes pendientes` : ''}
                </Text>
              </View>

              <Ionicons name="hourglass" size={20} color="#FFFFFF" />
            </View>

            <View style={styles.balanceStats}>
              <View style={styles.balanceStat}>
                <Text style={styles.balanceStatNumber}>{resumen.ganados}</Text>
                <Text style={styles.balanceStatLabel}>Ganados</Text>
              </View>

              <View style={styles.balanceStat}>
                <Text style={styles.balanceStatNumber}>{resumen.gastados}</Text>
                <Text style={styles.balanceStatLabel}>Gastados</Text>
              </View>

              <View style={styles.balanceStat}>
                <Text style={styles.balanceStatNumber}>{resumen.retenidos}</Text>
                <Text style={styles.balanceStatLabel}>Retenidos</Text>
              </View>
            </View>
          </View>

          <View style={styles.movementsHeader}>
            <Text style={styles.sectionTitle}>Movimientos</Text>

            <TouchableOpacity
              style={styles.monthSelector}
              onPress={() => setMostrarMeses(!mostrarMeses)}
              activeOpacity={0.8}
            >
              <Text style={styles.monthText}>{mes}</Text>
              <Ionicons name="caret-down" size={10} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {mostrarMeses && (
            <View style={styles.monthDropdown}>
              {meses.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={styles.monthOption}
                  onPress={() => {
                    setMes(item);
                    setMostrarMeses(false);
                  }}
                >
                  <Text
                    style={[
                      styles.monthOptionText,
                      mes === item && styles.selectedMonth,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filtersScroll}
            contentContainerStyle={styles.filtersContainer}
          >
            {filtros.map((item) => {
              const activo = filtro === item;
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.filterButton, activo && styles.filterActive]}
                  onPress={() => setFiltro(item)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.filterText,
                      activo && styles.filterTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.movementsCard}>
            {resultados.length > 0 ? (
              resultados.map((item, index) => (
                <View key={item.id}>
                  <View style={styles.movementItem}>
                    <View
                      style={[
                        styles.movementIcon,
                        { backgroundColor: item.fondo },
                      ]}
                    >
                      <Ionicons name={item.icono} size={19} color={item.color} />
                    </View>

                    <View style={styles.movementInfo}>
                      <Text style={styles.movementName}>{item.nombre}</Text>
                      <Text style={styles.movementDescription}>
                        {item.descripcion}
                      </Text>
                      <Text style={styles.movementDate}>{item.fechaTexto}</Text>
                    </View>

                    <View style={styles.movementRight}>
                      <Text
                        style={[
                          styles.movementAmount,
                          { color: item.color },
                          item.tipo === 'Liberada' && { textDecorationLine: 'line-through' },
                        ]}
                      >
                        {item.cantidadTexto}
                      </Text>

                      {item.tipo === 'Retención' && (
                        <View style={styles.retainedBadge}>
                          <Text style={styles.retainedText}>Retenido</Text>
                        </View>
                      )}
                      {item.tipo === 'Liberada' && (
                        <View style={styles.retainedBadge}>
                          <Text style={styles.retainedText}>Liberado</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {index !== resultados.length - 1 && (
                    <View style={styles.separator} />
                  )}
                </View>
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="file-tray-outline" size={30} color="#94A3B8" />
                <Text style={styles.emptyText}>
                  No hay movimientos en esta categoría
                </Text>
              </View>
            )}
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
    paddingHorizontal: 13,
    paddingTop: 15,
  },
  scrollContent: {
    paddingBottom: 15,
  },
  balanceCard: {
    backgroundColor: colors.primary,
    borderRadius: 13,
    padding: 15,
    height: 161,
    justifyContent: 'space-between',
    overflow: 'hidden',
    marginBottom: 14,
  },
  decorativeCircle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.07)',
    right: -27,
    top: -28,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  balanceLabel: {
    fontSize: 10,
    color: '#DCE5FF',
    marginBottom: 2,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  balanceNumber: {
    fontSize: 33,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  balanceUnit: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  balanceDescription: {
    fontSize: 9,
    color: '#DCE5FF',
  },
  balanceStats: {
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.13)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  balanceStat: {
    flex: 1,
    alignItems: 'center',
  },
  balanceStatNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  balanceStatLabel: {
    fontSize: 8,
    color: '#DCE5FF',
    marginTop: 1,
  },
  movementsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 9,
    paddingHorizontal: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    padding: 3,
  },
  monthText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
  },
  monthDropdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 9,
    paddingHorizontal: 10,
  },
  monthOption: {
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  monthOptionText: {
    fontSize: 10,
    color: '#475569',
  },
  selectedMonth: {
    color: colors.primary,
    fontWeight: '700',
  },
  filtersScroll: {
    marginBottom: 11,
    flexGrow: 0,
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    height: 28,
    paddingHorizontal: 13,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterActive: {
    backgroundColor: '#E1E8F9',
    borderColor: '#C8D5F4',
  },
  filterText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  filterTextActive: {
    color: colors.primary,
  },
  movementsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#EDF0F5',
  },
  movementItem: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  movementIcon: {
    width: 36,
    height: 36,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  movementInfo: {
    flex: 1,
  },
  movementName: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  movementDescription: {
    fontSize: 9,
    color: '#64748B',
  },
  movementDate: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 1,
  },
  movementRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    minWidth: 43,
    marginLeft: 5,
  },
  movementAmount: {
    fontSize: 12,
    fontWeight: '700',
  },
  retainedBadge: {
    backgroundColor: '#FFF0DC',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 5,
  },
  retainedText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#D97706',
  },
  separator: {
    height: 1,
    backgroundColor: '#EDF0F5',
    marginLeft: 46,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 35,
  },
  emptyText: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 8,
  },
});
