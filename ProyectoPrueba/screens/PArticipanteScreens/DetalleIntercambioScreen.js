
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
import BottomNav from '../../components/BottomNav';
import { colors } from '../../styles/theme';

export default function DetalleIntercambioScreen() {

  const seguimiento = [
    {
      titulo: 'Solicitud enviada',
      fecha: '25 nov 2026, 10:14 am',
      estado: 'completado',
    },
    {
      titulo: 'Solicitud aceptada',
      fecha: '25 nov 2026, 1:30 pm',
      estado: 'completado',
    },
    {
      titulo: 'Servicio en curso',
      fecha: 'Hoy, 5:00 pm',
      estado: 'actual',
    },
    {
      titulo: 'Completado y calificado',
      fecha: 'Los créditos se transfieren al confirmar',
      estado: 'pendiente',
    },
  ];

  const datos = [
    { etiqueta: 'Fecha y hora', valor: 'Mar 02 dic 2026, 5:00 pm' },
    { etiqueta: 'Modalidad', valor: 'En línea (Meet)' },
    { etiqueta: 'Horas acordadas', valor: '2 horas' },
    { etiqueta: 'Créditos a recibir', valor: '+2 créditos', verde: true },
  ];

  return (
    <SafeAreaView style={styles.container}>

      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      {/* ENCABEZADO */}
      <Header
        title="Detalle del intercambio"
        subtitle="Folio #INT-0187"
        showBack={true}
      />

      <View style={styles.body}>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* SERVICIO */}
          <View style={styles.serviceCard}>

            <View style={styles.serviceIcon}>
              <Ionicons
                name="laptop"
                size={21}
                color="#4840A9"
              />
            </View>

            <View style={styles.serviceInfo}>

              <Text style={styles.serviceName}>
                Clases de programación en Python
              </Text>

              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>
                  Tecnología
                </Text>
              </View>

            </View>

            <View style={styles.courseBadge}>
              <Text style={styles.courseText}>
                En curso
              </Text>
            </View>

          </View>

          {/* PARTICIPANTES */}
          <View style={styles.participantsCard}>

            <View style={styles.participant}>

              <View style={styles.avatarMe}>
                <Text style={styles.avatarMeText}>CR</Text>
              </View>

              <Text style={styles.personName}>
                Tú (Carlos R.)
              </Text>

              <Text style={styles.personDescription}>
                Ofrece el servicio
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
                <Text style={styles.avatarOtherText}>AL</Text>
              </View>

              <Text style={styles.personName}>
                Ana López
              </Text>

              <Text style={styles.personDescription}>
                Recibe el servicio
              </Text>

            </View>

          </View>

          {/* DETALLES DEL INTERCAMBIO */}
          <View style={styles.detailsCard}>

            {datos.map((dato, index) => (

              <View
                key={index}
                style={styles.detailRow}
              >

                <Text style={styles.detailLabel}>
                  {dato.etiqueta}
                </Text>

                <Text
                  style={[
                    styles.detailValue,
                    dato.verde && styles.greenText,
                  ]}
                >
                  {dato.valor}
                </Text>

              </View>

            ))}

          </View>

          {/* SEGUIMIENTO */}
          <View style={styles.trackingCard}>

            <Text style={styles.trackingTitle}>
              Seguimiento
            </Text>

            {seguimiento.map((item, index) => {

              const completado = item.estado === 'completado';
              const actual = item.estado === 'actual';
              const pendiente = item.estado === 'pendiente';

              return (
                <View
                  key={index}
                  style={styles.timelineItem}
                >

                  {/* ICONO DE ESTADO */}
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

                  {/* INFORMACIÓN */}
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

          {/* BOTONES */}
          <View style={styles.buttonsContainer}>

            <TouchableOpacity
              style={styles.cancelButton}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelText}>
                Cancelar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.confirmButton}
              activeOpacity={0.8}
            >

              <Ionicons
                name="checkmark-circle"
                size={15}
                color="#FFFFFF"
              />

              <Text style={styles.confirmText}>
                Confirmar finalizado
              </Text>

            </TouchableOpacity>

          </View>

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
    paddingHorizontal: 15,
    paddingTop: 15,
  },

  scrollContent: {
    paddingBottom: 15,
  },

  // SERVICIO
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

  // PARTICIPANTES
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

  // DETALLES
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

  // SEGUIMIENTO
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

  // BOTONES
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
