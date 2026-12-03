
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import Header from '../../components/Header';
import BottomNav from '../../components/BottomNav';
import { colors } from '../../styles/theme';

const intercambios = [
  {
    id: 1,
    mes: 'Noviembre 2026',
    nombre: 'Clases de programación',
    categoria: 'tech',
    icono: 'laptop',
    tipo: 'Impartido a Ana L.',
    fecha: '28 nov',
    estado: 'Completado',
    creditos: '+2',
    estrellas: 5,
  },
  {
    id: 2,
    mes: 'Noviembre 2026',
    nombre: 'Diseño de logos',
    categoria: 'design',
    icono: 'color-palette',
    tipo: 'Recibido de Luis M.',
    fecha: '25 nov',
    estado: 'Completado',
    creditos: '−1',
    estrellas: 0,
  },
  {
    id: 3,
    mes: 'Noviembre 2026',
    nombre: 'Apoyo en matemáticas',
    categoria: 'math',
    icono: 'book',
    tipo: 'Recibido de Sofía G.',
    fecha: '18 nov',
    estado: 'Cancelado',
    creditos: '0',
    estrellas: 0,
  },
  {
    id: 4,
    mes: 'Octubre 2026',
    nombre: 'Práctica de inglés',
    categoria: 'language',
    icono: 'chatbubble',
    tipo: 'Recibido de María T.',
    fecha: '30 oct',
    estado: 'Completado',
    creditos: '−1',
    estrellas: 4,
  },
  {
    id: 5,
    mes: 'Octubre 2026',
    nombre: 'Diseño de presentaciones',
    categoria: 'design',
    icono: 'color-palette',
    tipo: 'Impartido a Carlos R.',
    fecha: '15 oct',
    estado: 'Completado',
    creditos: '+2',
    estrellas: 5,
  },
  {
    id: 6,
    mes: 'Octubre 2026',
    nombre: 'Clases de inglés',
    categoria: 'language',
    icono: 'chatbubble',
    tipo: 'Recibido de Ana L.',
    fecha: '10 oct',
    estado: 'Cancelado',
    creditos: '0',
    estrellas: 0,
  },
];

const filtros = ['Todos', 'Impartidos', 'Recibidos', 'Cancelados'];

export default function HistorialScreen() {

  const [filtro, setFiltro] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const resultados = intercambios.filter((item) => {

    const coincideBusqueda =
      item.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      item.tipo.toLowerCase().includes(busqueda.toLowerCase());

    const coincideFiltro =
      filtro === 'Todos' ||
      (filtro === 'Impartidos' && item.tipo.startsWith('Impartido')) ||
      (filtro === 'Recibidos' && item.tipo.startsWith('Recibido')) ||
      (filtro === 'Cancelados' && item.estado === 'Cancelado');

    return coincideBusqueda && coincideFiltro;
  });

  const meses = [...new Set(resultados.map((item) => item.mes))];

  const coloresCategoria = {
    tech: { fondo: '#EAE7FC', icono: '#4840A9' },
    design: { fondo: '#FCE5E8', icono: '#E84458' },
    math: { fondo: '#FFF0DC', icono: '#F08B19' },
    language: { fondo: '#DFF4E9', icono: '#269F62' },
  };

  const TarjetaIntercambio = ({ item }) => {

    const completado = item.estado === 'Completado';
    const colorCategoria = coloresCategoria[item.categoria];

    return (
      <View style={styles.historyCard}>

        {/* INFORMACIÓN */}
        <View style={styles.cardTop}>

          <View
            style={[
              styles.categoryIcon,
              { backgroundColor: colorCategoria.fondo },
            ]}
          >
            <Ionicons
              name={item.icono}
              size={20}
              color={colorCategoria.icono}
            />
          </View>

          <View style={styles.cardInfo}>

            <Text
              style={styles.serviceName}
              numberOfLines={1}
            >
              {item.nombre}
            </Text>

            <View style={styles.detailsRow}>

              <View style={styles.personIcon}>
                <Ionicons
                  name="person"
                  size={11}
                  color={colors.primary}
                />
              </View>

              <Text
                style={styles.detailText}
                numberOfLines={1}
              >
                {item.tipo}
              </Text>

              <Ionicons
                name="calendar-outline"
                size={11}
                color="#64748B"
              />

              <Text style={styles.detailText}>
                {item.fecha}
              </Text>

            </View>

          </View>

          <Text
            style={[
              styles.creditValue,
              {
                color: completado
                  ? item.creditos.startsWith('+')
                    ? '#16A34A'
                    : '#EF4444'
                  : '#94A3B8',
              },
            ]}
          >
            {item.creditos}
          </Text>

        </View>

        {/* INFORMACIÓN INFERIOR */}
        <View style={styles.cardBottom}>

          <View
            style={[
              styles.statusBadge,
              completado
                ? styles.completedBadge
                : styles.cancelledBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color: completado ? '#16864D' : '#E11D48',
                },
              ]}
            >
              {item.estado}
            </Text>
          </View>

          {completado && item.estrellas > 0 && (

            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                  key={star}
                  name={star <= item.estrellas ? 'star' : 'star-outline'}
                  size={12}
                  color="#F59E0B"
                />
              ))}
            </View>

          )}

          {item.id === 2 && (

            <TouchableOpacity
              style={styles.rateButton}
              activeOpacity={0.8}
            >
              <Ionicons
                name="star-outline"
                size={12}
                color={colors.primary}
              />

              <Text style={styles.rateText}>
                Calificar
              </Text>
            </TouchableOpacity>

          )}

          {!completado && (
            <Text style={styles.noCredits}>
              Sin créditos
            </Text>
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
        title="Historial"
        subtitle="Tus intercambios anteriores"
        showBack={true}
      />

      {/* CONTENIDO */}
      <View style={styles.body}>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* BUSCADOR */}
          <View style={styles.searchContainer}>

            <Ionicons
              name="search-outline"
              size={16}
              color="#94A3B8"
            />

            <TextInput
              style={styles.searchInput}
              placeholder="Buscar en tu historial..."
              placeholderTextColor="#94A3B8"
              value={busqueda}
              onChangeText={setBusqueda}
            />

          </View>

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

          {/* HISTORIAL POR MESES */}
          {meses.map((mes) => {

            const intercambiosMes = resultados.filter(
              (item) => item.mes === mes
            );

            return (
              <View key={mes}>

                <View style={styles.monthHeader}>

                  <Text style={styles.monthTitle}>
                    {mes}
                  </Text>

                  <Text style={styles.monthCount}>
                    {intercambiosMes.length}{' '}
                    {intercambiosMes.length === 1
                      ? 'intercambio'
                      : 'intercambios'}
                  </Text>

                </View>

                {intercambiosMes.map((item) => (
                  <TarjetaIntercambio
                    key={item.id}
                    item={item}
                  />
                ))}

              </View>
            );
          })}

          {/* SIN RESULTADOS */}
          {resultados.length === 0 && (

            <View style={styles.emptyContainer}>
              <Ionicons
                name="search-outline"
                size={30}
                color="#94A3B8"
              />

              <Text style={styles.emptyText}>
                No se encontraron intercambios
              </Text>
            </View>

          )}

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
    paddingHorizontal: 15,
    paddingTop: 15,
  },

  scrollContent: {
    paddingBottom: 15,
  },

  // BUSCADOR
  searchContainer: {
    height: 38,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 11,
    color: colors.textPrimary,
    paddingVertical: 0,
  },

  // FILTROS
  filtersScroll: {
    marginBottom: 12,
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
    alignItems: 'center',
    justifyContent: 'center',
  },

  filterActive: {
    backgroundColor: '#E1E8F9',
    borderColor: '#C8D5F4',
  },

  filterText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '600',
  },

  filterTextActive: {
    color: colors.primary,
  },

  // MESES
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 9,
    paddingHorizontal: 2,
  },

  monthTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  monthCount: {
    fontSize: 9,
    color: colors.textSecondary,
  },

  // TARJETAS
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EDF0F5',
    padding: 11,
    marginBottom: 10,
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  categoryIcon: {
    width: 43,
    height: 43,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  cardInfo: {
    flex: 1,
  },

  serviceName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 5,
  },

  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  personIcon: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  detailText: {
    fontSize: 9,
    color: '#64748B',
  },

  creditValue: {
    fontSize: 12,
    fontWeight: '700',
    alignSelf: 'flex-start',
    marginLeft: 5,
  },

  // PARTE INFERIOR
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
    minHeight: 19,
    paddingLeft: 54,
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 15,
  },

  completedBadge: {
    backgroundColor: '#DFF5E9',
  },

  cancelledBadge: {
    backgroundColor: '#FCE4E8',
  },

  statusText: {
    fontSize: 9,
    fontWeight: '700',
  },

  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },

  rateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E4EAF9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },

  rateText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
  },

  noCredits: {
    fontSize: 9,
    color: '#64748B',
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
