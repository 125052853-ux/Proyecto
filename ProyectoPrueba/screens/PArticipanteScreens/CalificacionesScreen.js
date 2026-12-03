
import React from 'react';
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
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import BottomNav from '../../components/BottomNav';

import { colors, spacing, borderRadius } from '../../styles/theme';

const resenas = [
  {
    id: 1,
    nombre: 'Ana López',
    iniciales: 'AL',
    fecha: '28 nov',
    categoria: 'Programación',
    texto: 'Excelente explicando, resolvió todas mis dudas sobre funciones y ciclos. Muy puntual.',
    color: '#FFF0DE',
    colorTexto: '#C76B00',
    estrellas: 5,
  },
  {
    id: 2,
    nombre: 'Sofía García',
    iniciales: 'SG',
    fecha: '20 nov',
    categoria: 'Programación',
    texto: 'Muy buena clase, me hubiera gustado tener más ejercicios para practicar.',
    color: '#E3E9FA',
    colorTexto: '#1D3B8B',
    estrellas: 4,
  },
];

export default function CalificacionesScreen() {

  const Estrellas = ({ cantidad = 5, size = 14 }) => (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((item) => (
        <Ionicons
          key={item}
          name={item <= cantidad ? 'star' : 'star-outline'}
          size={size}
          color="#F59E0B"
        />
      ))}
    </View>
  );

  const BarraCalificacion = ({ numero, porcentaje, cantidad }) => (
    <View style={styles.ratingRow}>
      <Text style={styles.ratingNumber}>{numero}</Text>

      <Ionicons name="star" size={10} color="#F59E0B" />

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            { width: `${porcentaje}%` },
          ]}
        />
      </View>

      <Text style={styles.percentage}>{cantidad}</Text>
    </View>
  );

  const TarjetaResena = ({ item }) => (
    <Card style={styles.reviewCard}>

      <View style={styles.reviewHeader}>

        <View
          style={[
            styles.avatar,
            { backgroundColor: item.color },
          ]}
        >
          <Text
            style={[
              styles.avatarText,
              { color: item.colorTexto },
            ]}
          >
            {item.iniciales}
          </Text>
        </View>

        <View style={styles.reviewInfo}>

          <Text style={styles.reviewerName}>
            {item.nombre}
          </Text>

          <View style={styles.reviewMeta}>
            <Estrellas cantidad={item.estrellas} size={12} />

            <Badge label={item.categoria} type="tag" />
          </View>

        </View>

        <Text style={styles.reviewDate}>
          {item.fecha}
        </Text>

      </View>

      <Text style={styles.reviewText}>
        {item.texto}
      </Text>

    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>

      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      {/* ENCABEZADO */}
      <Header
        title="Calificaciones"
        subtitle="Lo que opinan de tus servicios"
        showBack={true}
      />

      {/* CONTENIDO */}
      <View style={styles.body}>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* RESUMEN DE CALIFICACIONES */}
          <Card style={styles.ratingCard}>

            <View style={styles.ratingMain}>

              <Text style={styles.ratingValue}>4.8</Text>

              <Estrellas cantidad={5} size={12} />

              <Text style={styles.totalReviews}>
                32 reseñas
              </Text>

            </View>

            <View style={styles.ratingDivider} />

            <View style={styles.ratingBars}>

              <BarraCalificacion
                numero="5"
                porcentaje={78}
                cantidad="78%"
              />

              <BarraCalificacion
                numero="4"
                porcentaje={16}
                cantidad="16%"
              />

              <BarraCalificacion
                numero="3"
                porcentaje={6}
                cantidad="6%"
              />

              <BarraCalificacion
                numero="2"
                porcentaje={0}
                cantidad="0%"
              />

              <BarraCalificacion
                numero="1"
                porcentaje={0}
                cantidad="0%"
              />

            </View>

          </Card>

          {/* PESTAÑAS */}
          <View style={styles.tabsContainer}>

            <TouchableOpacity
              style={[styles.tab, styles.tabActive]}
              activeOpacity={0.8}
            >
              <Text style={styles.tabTextActive}>
                Recibidas (32)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tab}
              activeOpacity={0.8}
            >
              <Text style={styles.tabText}>
                Realizadas (9)
              </Text>
            </TouchableOpacity>

          </View>

          {/* LISTA DE RESEÑAS */}
          {resenas.map((item) => (
            <TarjetaResena key={item.id} item={item} />
          ))}

          {/* ÚLTIMA RESEÑA */}
          <View style={styles.latestHeader}>

            <Text style={styles.latestTitle}>
              Tu última reseña
            </Text>

            <TouchableOpacity>
              <Text style={styles.seeAll}>
                Ver todas
              </Text>
            </TouchableOpacity>

          </View>

          <Card style={styles.latestCard}>

            <View style={styles.reviewHeader}>

              <View style={styles.latestAvatar}>
                <Text style={styles.latestAvatarText}>LM</Text>
              </View>

              <View style={styles.reviewInfo}>

                <Text style={styles.reviewerName}>
                  Para: Luis Martínez
                </Text>

                <View style={styles.reviewMeta}>

                  <Estrellas cantidad={4} size={12} />

                  <Badge label="Diseño" type="tag" />

                </View>

              </View>

              {/* ICONOS */}
              <View style={styles.actionButtons}>

                <TouchableOpacity style={styles.actionButton}>
                  <Ionicons
                    name="pencil"
                    size={15}
                    color="#374151"
                  />
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton}>
                  <Ionicons
                    name="trash"
                    size={15}
                    color="#E11D48"
                  />
                </TouchableOpacity>

              </View>

            </View>

            <Text style={styles.reviewText}>
              Me ayudó a crear el logo de mi proyecto, muy claro y paciente.
            </Text>

          </Card>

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

  // RESUMEN
  ratingCard: {
    height: 93,
    padding: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
    elevation: 0,
    shadowOpacity: 0,
  },

  ratingMain: {
    width: '36%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  ratingValue: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 39,
  },

  stars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },

  totalReviews: {
    fontSize: 9,
    color: colors.textSecondary,
    marginTop: 3,
  },

  ratingDivider: {
    width: 1,
    height: 58,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },

  ratingBars: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 11,
  },

  ratingNumber: {
    fontSize: 9,
    color: colors.textSecondary,
    width: 8,
  },

  progressBackground: {
    flex: 1,
    height: 5,
    backgroundColor: '#E9EDF2',
    borderRadius: 5,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 5,
  },

  percentage: {
    width: 24,
    fontSize: 9,
    color: colors.textSecondary,
    textAlign: 'right',
  },

  // PESTAÑAS
  tabsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 11,
  },

  tab: {
    flex: 1,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  tabText: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '600',
  },

  tabTextActive: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
  },

  // TARJETAS DE RESEÑAS
  reviewCard: {
    padding: 11,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 0,
    shadowOpacity: 0,
  },

  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 39,
    height: 39,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  avatarText: {
    fontSize: 13,
    fontWeight: '700',
  },

  reviewInfo: {
    flex: 1,
  },

  reviewerName: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 3,
  },

  reviewMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  reviewDate: {
    fontSize: 9,
    color: colors.textSecondary,
    alignSelf: 'flex-start',
    marginTop: 3,
  },

  reviewText: {
    fontSize: 10,
    lineHeight: 15,
    color: '#475569',
    marginTop: 10,
  },

  // ÚLTIMA RESEÑA
  latestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
    marginBottom: 9,
  },

  latestTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  seeAll: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
  },

  latestCard: {
    padding: 11,
    borderRadius: 12,
    elevation: 0,
    shadowOpacity: 0,
  },

  latestAvatar: {
    width: 39,
    height: 39,
    borderRadius: 22,
    backgroundColor: '#DFF5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  latestAvatarText: {
    color: '#16864D',
    fontSize: 13,
    fontWeight: '700',
  },

  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  actionButton: {
    padding: 3,
  },

});
