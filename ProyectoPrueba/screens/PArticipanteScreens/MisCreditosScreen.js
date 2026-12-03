
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import Header from '../../components/Header';
import BottomNav from '../../components/BottomNav';
import { colors } from '../../styles/theme';

const movimientosIniciales = [
  {
    id: 1,
    nombre: 'Clases de programación',
    descripcion: 'Impartido a Ana L. · 2 h',
    fecha: '28 nov 2026, 5:00 pm',
    cantidad: '+2',
    tipo: 'Ganados',
    icono: 'arrow-down',
    color: '#269F62',
    fondo: '#DFF4E9',
  },
  {
    id: 2,
    nombre: 'Diseño de logos',
    descripcion: 'Recibido de Luis M. · 1 h',
    fecha: '25 nov 2026, 11:30 am',
    cantidad: '−1',
    tipo: 'Gastados',
    icono: 'arrow-up',
    color: '#F04458',
    fondo: '#FCE5E8',
  },
  {
    id: 3,
    nombre: 'Práctica de inglés',
    descripcion: 'Solicitado a María T. · 1 h',
    fecha: '24 nov 2026, 4:00 pm',
    cantidad: '−1',
    tipo: 'Retenidos',
    icono: 'time-outline',
    color: '#F59E0B',
    fondo: '#FFF0DC',
  },
  {
    id: 4,
    nombre: 'Clases de programación',
    descripcion: 'Impartido a Sofía G. · 3 h',
    fecha: '20 nov 2026, 6:00 pm',
    cantidad: '+3',
    tipo: 'Ganados',
    icono: 'arrow-down',
    color: '#269F62',
    fondo: '#DFF4E9',
  },
  {
    id: 5,
    nombre: 'Bono de bienvenida',
    descripcion: 'Créditos iniciales',
    fecha: '12 nov 2026',
    cantidad: '+5',
    tipo: 'Ganados',
    icono: 'arrow-down',
    color: '#269F62',
    fondo: '#DFF4E9',
  },
];

const filtros = [
  'Todos',
  'Ganados',
  'Gastados',
  'Retenidos',
];

export default function MisCreditosScreen() {

  const [filtro, setFiltro] = useState('Todos');

  const [mes, setMes] = useState('Noviembre 2026');

  const [mostrarMeses, setMostrarMeses] = useState(false);

  const meses = [
    'Noviembre 2026',
    'Octubre 2026',
    'Septiembre 2026',
  ];

  const resultados = movimientosIniciales.filter((item) => {

    if (filtro === 'Todos') {
      return true;
    }

    return item.tipo === filtro;
  });

  return (
    <SafeAreaView style={styles.container}>

      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      {/* ENCABEZADO */}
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

          {/* TARJETA DE SALDO */}
          <View style={styles.balanceCard}>

            <View style={styles.decorativeCircle} />

            <View style={styles.balanceHeader}>

              <View>
                <Text style={styles.balanceLabel}>
                  Saldo disponible
                </Text>

                <View style={styles.balanceRow}>
                  <Text style={styles.balanceNumber}>
                    8
                  </Text>

                  <Text style={styles.balanceUnit}>
                    créditos
                  </Text>
                </View>

                <Text style={styles.balanceDescription}>
                  Equivalen a 8 horas de servicio
                </Text>
              </View>

              <Ionicons
                name="hourglass"
                size={20}
                color="#FFFFFF"
              />

            </View>

            {/* RESUMEN DE CRÉDITOS */}
            <View style={styles.balanceStats}>

              <View style={styles.balanceStat}>
                <Text style={styles.balanceStatNumber}>
                  14
                </Text>

                <Text style={styles.balanceStatLabel}>
                  Ganados
                </Text>
              </View>

              <View style={styles.balanceStat}>
                <Text style={styles.balanceStatNumber}>
                  6
                </Text>

                <Text style={styles.balanceStatLabel}>
                  Gastados
                </Text>
              </View>

              <View style={styles.balanceStat}>
                <Text style={styles.balanceStatNumber}>
                  1
                </Text>

                <Text style={styles.balanceStatLabel}>
                  Retenidos
                </Text>
              </View>

            </View>

          </View>

          {/* ENCABEZADO DE MOVIMIENTOS */}
          <View style={styles.movementsHeader}>

            <Text style={styles.sectionTitle}>
              Movimientos
            </Text>

            <TouchableOpacity
              style={styles.monthSelector}
              onPress={() => setMostrarMeses(!mostrarMeses)}
              activeOpacity={0.8}
            >
              <Text style={styles.monthText}>
                {mes}
              </Text>

              <Ionicons
                name="caret-down"
                size={10}
                color={colors.primary}
              />

            </TouchableOpacity>

          </View>

          {/* SELECTOR DE MES */}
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

          {/* FILTROS */}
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
                  style={[
                    styles.filterButton,
                    activo && styles.filterActive,
                  ]}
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

          {/* LISTA DE MOVIMIENTOS */}
          <View style={styles.movementsCard}>

            {resultados.length > 0 ? (

              resultados.map((item, index) => (

                <View key={item.id}>

                  <View style={styles.movementItem}>

                    {/* ICONO */}
                    <View
                      style={[
                        styles.movementIcon,
                        { backgroundColor: item.fondo },
                      ]}
                    >
                      <Ionicons
                        name={item.icono}
                        size={19}
                        color={item.color}
                      />
                    </View>

                    {/* INFORMACIÓN */}
                    <View style={styles.movementInfo}>

                      <Text style={styles.movementName}>
                        {item.nombre}
                      </Text>

                      <Text style={styles.movementDescription}>
                        {item.descripcion}
                      </Text>

                      <Text style={styles.movementDate}>
                        {item.fecha}
                      </Text>

                    </View>

                    {/* CANTIDAD */}
                    <View style={styles.movementRight}>

                      <Text
                        style={[
                          styles.movementAmount,
                          { color: item.color },
                        ]}
                      >
                        {item.cantidad}
                      </Text>

                      {item.tipo === 'Retenidos' && (

                        <View style={styles.retainedBadge}>
                          <Text style={styles.retainedText}>
                            Retenido
                          </Text>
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
                <Ionicons
                  name="file-tray-outline"
                  size={30}
                  color="#94A3B8"
                />

                <Text style={styles.emptyText}>
                  No hay movimientos en esta categoría
                </Text>
              </View>

            )}

          </View>

        </ScrollView>

      </View>

      {/* NAVEGACIÓN INFERIOR */}
      <BottomNav
        role="participant"
        activeTab="Perfil"
      />

    </SafeAreaView>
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

  // TARJETA DE SALDO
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

  // ESTADÍSTICAS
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

  // MOVIMIENTOS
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

  // DESPLEGABLE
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

  // FILTROS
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

  // TARJETA DE MOVIMIENTOS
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

  // SIN RESULTADOS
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
