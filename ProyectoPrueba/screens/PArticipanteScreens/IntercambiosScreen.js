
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

const intercambiosIniciales = [
  {
    id: 1,
    nombre: 'Clases de programación',
    persona: 'Ana López',
    tipo: 'Tú enseñas',
    fecha: '02 dic, 5:00 pm',
    horas: '2 h',
    creditos: '+2 créditos',
    estado: 'En curso',
    icono: 'laptop',
    color: '#4840A9',
    fondo: '#EAE7FC',
  },
  {
    id: 2,
    nombre: 'Diseño de logos',
    persona: 'Luis Martínez',
    tipo: 'Tú recibes',
    fecha: '03 dic, 11:00 am',
    horas: '1 h',
    creditos: '−1 crédito',
    estado: 'En curso',
    icono: 'color-palette',
    color: '#E84458',
    fondo: '#FCE5E8',
  },
  {
    id: 3,
    nombre: 'Práctica de inglés',
    persona: 'María Torres',
    tipo: 'Tú recibes',
    fecha: '05 dic, 4:00 pm',
    horas: '1 h',
    creditos: '−1 crédito',
    estado: 'Por confirmar',
    icono: 'chatbubble',
    color: '#269F62',
    fondo: '#DFF4E9',
  },
  {
    id: 4,
    nombre: 'Apoyo en matemáticas',
    persona: 'Sofía García',
    tipo: 'Tú enseñas',
    fecha: '28 nov, 3:00 pm',
    horas: '2 h',
    creditos: '+2 créditos',
    estado: 'Completado',
    icono: 'book',
    color: '#F08B19',
    fondo: '#FFF0DC',
  },
  {
    id: 5,
    nombre: 'Diseño de presentaciones',
    persona: 'Carlos Ruiz',
    tipo: 'Tú recibes',
    fecha: '20 nov, 10:00 am',
    horas: '1 h',
    creditos: '−1 crédito',
    estado: 'Cancelado',
    icono: 'color-palette',
    color: '#E84458',
    fondo: '#FCE5E8',
  },
];

const pestañas = [
  { nombre: 'En curso', cantidad: 3 },
  { nombre: 'Completados', cantidad: 12 },
  { nombre: 'Cancelados', cantidad: 1 },
];

export default function IntercambiosScreen() {

  const [filtro, setFiltro] = useState('En curso');

  const [intercambios, setIntercambios] = useState(
    intercambiosIniciales
  );

  const filtrarIntercambios = () => {

    if (filtro === 'En curso') {
      return intercambios.filter(
        (item) =>
          item.estado === 'En curso' ||
          item.estado === 'Por confirmar'
      );
    }

    if (filtro === 'Completados') {
      return intercambios.filter(
        (item) => item.estado === 'Completado'
      );
    }

    return intercambios.filter(
      (item) => item.estado === 'Cancelado'
    );
  };

  const marcarCompletado = (id) => {
    setIntercambios((anterior) =>
      anterior.map((item) =>
        item.id === id
          ? { ...item, estado: 'Completado' }
          : item
      )
    );
  };

  const cancelarIntercambio = (id) => {
    setIntercambios((anterior) =>
      anterior.map((item) =>
        item.id === id
          ? { ...item, estado: 'Cancelado' }
          : item
      )
    );
  };

  const resultados = filtrarIntercambios();

  const renderTarjeta = (item) => {

    const enCurso = item.estado === 'En curso';
    const porConfirmar = item.estado === 'Por confirmar';
    const completado = item.estado === 'Completado';

    return (
      <View style={styles.exchangeCard} key={item.id}>

        {/* INFORMACIÓN PRINCIPAL */}
        <View style={styles.cardHeader}>

          <View
            style={[
              styles.categoryIcon,
              { backgroundColor: item.fondo },
            ]}
          >
            <Ionicons
              name={item.icono}
              size={19}
              color={item.color}
            />
          </View>

          <View style={styles.cardInfo}>

            <Text style={styles.serviceName}>
              {item.nombre}
            </Text>

            <View style={styles.personRow}>

              <View style={styles.personIcon}>
                <Ionicons
                  name="person"
                  size={11}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.personName}>
                {item.persona}
              </Text>

              <View style={styles.typeBadge}>
                <Text style={styles.typeText}>
                  {item.tipo}
                </Text>
              </View>

            </View>

            <View style={styles.detailsRow}>

              <Ionicons
                name="calendar-outline"
                size={12}
                color="#64748B"
              />

              <Text style={styles.detailText}>
                {item.fecha}
              </Text>

              <Ionicons
                name="time-outline"
                size={12}
                color="#64748B"
              />

              <Text style={styles.detailText}>
                {item.horas}
              </Text>

              <Text
                style={[
                  styles.creditsText,
                  item.creditos.startsWith('+')
                    ? styles.positiveCredits
                    : styles.negativeCredits,
                ]}
              >
                · {item.creditos}
              </Text>

            </View>

          </View>

          {/* ESTADO */}
          <View
            style={[
              styles.statusBadge,
              enCurso && styles.inProgressBadge,
              porConfirmar && styles.pendingBadge,
              completado && styles.completedBadge,
              item.estado === 'Cancelado' && styles.cancelledBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                enCurso && styles.inProgressText,
                porConfirmar && styles.pendingText,
                completado && styles.completedText,
                item.estado === 'Cancelado' && styles.cancelledText,
              ]}
            >
              {item.estado}
            </Text>
          </View>

        </View>

        {/* BOTONES */}
        <View style={styles.cardActions}>

          {porConfirmar ? (
            <>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => cancelarIntercambio(item.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelText}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.detailsButton}
                activeOpacity={0.8}
              >
                <Text style={styles.detailsText}>
                  Ver detalles
                </Text>
              </TouchableOpacity>
            </>
          ) : completado || item.estado === 'Cancelado' ? (
            <TouchableOpacity
              style={styles.detailsButton}
              activeOpacity={0.8}
            >
              <Text style={styles.detailsText}>
                Ver detalles
              </Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={styles.detailsButton}
                activeOpacity={0.8}
              >
                <Text style={styles.detailsText}>
                  Ver detalles
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.completeButton}
                onPress={() => marcarCompletado(item.id)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="checkmark"
                  size={14}
                  color="#FFFFFF"
                />

                <Text style={styles.completeText}>
                  Marcar completado
                </Text>
              </TouchableOpacity>
            </>
          )}

        </View>

      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>

      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      {/* ENCABEZADO */}
      <Header
        title="Intercambios"
        subtitle="Consulta tus intercambios de servicios"
        showBack={true}
      />

      {/* CONTENIDO */}
      <View style={styles.body}>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* PESTAÑAS */}
          <View style={styles.tabsContainer}>

            {pestañas.map((item) => {

              const activo = filtro === item.nombre;

              return (
                <TouchableOpacity
                  key={item.nombre}
                  style={[
                    styles.tabButton,
                    activo && styles.tabActive,
                  ]}
                  onPress={() => setFiltro(item.nombre)}
                  activeOpacity={0.8}
                >

                  <Text
                    style={[
                      styles.tabText,
                      activo && styles.tabTextActive,
                    ]}
                  >
                    {item.nombre} ({item.cantidad})
                  </Text>

                </TouchableOpacity>
              );
            })}

          </View>

          {/* ESTADÍSTICAS */}
          <View style={styles.statsContainer}>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                3
              </Text>

              <Text style={styles.statLabel}>
                En curso
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={[styles.statNumber, styles.greenNumber]}>
                12
              </Text>

              <Text style={styles.statLabel}>
                Completados
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={[styles.statNumber, styles.redNumber]}>
                1
              </Text>

              <Text style={styles.statLabel}>
                Cancelados
              </Text>
            </View>

          </View>

          {/* TÍTULO DE LA LISTA */}
          <Text style={styles.sectionTitle}>
            {filtro === 'En curso'
              ? 'Intercambios en curso'
              : filtro === 'Completados'
                ? 'Intercambios completados'
                : 'Intercambios cancelados'}
          </Text>

          {/* LISTA DE INTERCAMBIOS */}
          {resultados.length > 0 ? (
            resultados.map(renderTarjeta)
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="file-tray-outline"
                size={32}
                color="#94A3B8"
              />

              <Text style={styles.emptyText}>
                No hay intercambios en esta sección
              </Text>
            </View>
          )}

        </ScrollView>

      </View>

      {/* NAVEGACIÓN INFERIOR */}
      <BottomNav
        role="participant"
        activeTab="Solicitudes"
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

  // PESTAÑAS
  tabsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },

  tabButton: {
    flex: 1,
    height: 36,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },

  tabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  tabText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },

  tabTextActive: {
    color: '#FFFFFF',
  },

  // ESTADÍSTICAS
  statsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 15,
  },

  statCard: {
    flex: 1,
    height: 50,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDF0F5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  statNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },

  greenNumber: {
    color: '#16A34A',
  },

  redNumber: {
    color: '#EF4444',
  },

  statLabel: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 1,
  },

  // TÍTULO
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 9,
    marginLeft: 2,
  },

  // TARJETAS
  exchangeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 11,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EDF0F5',
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  categoryIcon: {
    width: 43,
    height: 43,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  cardInfo: {
    flex: 1,
    paddingTop: 1,
  },

  serviceName: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 5,
  },

  // PERSONA
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 5,
  },

  personIcon: {
    width: 19,
    height: 19,
    borderRadius: 12,
    backgroundColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  personName: {
    fontSize: 9,
    color: '#475569',
  },

  typeBadge: {
    backgroundColor: '#F1F3F6',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },

  typeText: {
    fontSize: 8,
    fontWeight: '600',
    color: '#475569',
  },

  // DETALLES
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },

  detailText: {
    fontSize: 9,
    color: '#64748B',
  },

  creditsText: {
    fontSize: 9,
    fontWeight: '600',
  },

  positiveCredits: {
    color: '#16A34A',
  },

  negativeCredits: {
    color: '#64748B',
  },

  // ESTADOS
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 4,
  },

  inProgressBadge: {
    backgroundColor: '#E3EAF9',
  },

  pendingBadge: {
    backgroundColor: '#FFF0DB',
  },

  completedBadge: {
    backgroundColor: '#DFF5E9',
  },

  cancelledBadge: {
    backgroundColor: '#FCE5E8',
  },

  statusText: {
    fontSize: 8,
    fontWeight: '700',
  },

  inProgressText: {
    color: colors.primary,
  },

  pendingText: {
    color: '#D97706',
  },

  completedText: {
    color: '#16864D',
  },

  cancelledText: {
    color: '#E11D48',
  },

  // BOTONES
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 7,
    marginTop: 8,
  },

  detailsButton: {
    height: 29,
    minWidth: 82,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#E3EAF9',
    justifyContent: 'center',
    alignItems: 'center',
  },

  detailsText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
  },

  completeButton: {
    height: 29,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#2FA568',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  completeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  cancelButton: {
    height: 29,
    minWidth: 67,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#FCE5E8',
    justifyContent: 'center',
    alignItems: 'center',
  },

  cancelText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#E11D48',
  },

  // SIN RESULTADOS
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },

  emptyText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 10,
  },

});
