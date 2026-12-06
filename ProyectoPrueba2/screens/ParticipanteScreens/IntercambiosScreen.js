import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import { colors } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';
import { listarIntercambios, marcarCompletado, cancelarIntercambio } from '../../services/intercambios';
import { estiloCategoria } from '../../utils/categorias';
import { diaMesHora, textoCreditos } from '../../utils/formato';
import { avisar, confirmar, ejecutar } from '../../utils/dialogos';

export default function IntercambiosScreen() {
  const { usuario } = useAuth();
  const [filtro, setFiltro] = useState('En curso');
  const [intercambios, setIntercambios] = useState([]);

  const cargar = useCallback(async () => {
    const lista = await listarIntercambios(usuario.id);
    setIntercambios(
      lista.map((i) => {
        const enseno = i.oferente_id === usuario.id;
        const est = estiloCategoria(i.tipo);
        return {
          ...i,
          nombre: i.titulo,
          persona: enseno ? i.receptor : i.oferente,
          rolTexto: enseno ? 'Tú enseñas' : 'Tú recibes',
          fecha: diaMesHora(i.fecha_programada),
          horasTexto: `${i.horas} h`,
          creditos: `${enseno ? '+' : '−'}${textoCreditos(i.horas)}`,
          icono: est.ionicon,
          color: est.iconColor,
          fondo: est.iconBg,
          yaConfirme: enseno ? !!i.confirmado_oferente : !!i.confirmado_receptor,
        };
      })
    );
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const cuenta = {
    'En curso': intercambios.filter((i) => i.estado === 'En curso' || i.estado === 'Por confirmar').length,
    Completados: intercambios.filter((i) => i.estado === 'Completado').length,
    Cancelados: intercambios.filter((i) => i.estado === 'Cancelado').length,
  };

  const pestañas = [
    { nombre: 'En curso', cantidad: cuenta['En curso'] },
    { nombre: 'Completados', cantidad: cuenta.Completados },
    { nombre: 'Cancelados', cantidad: cuenta.Cancelados },
  ];

  const filtrarIntercambios = () => {
    if (filtro === 'En curso') {
      return intercambios.filter(
        (item) => item.estado === 'En curso' || item.estado === 'Por confirmar'
      );
    }
    if (filtro === 'Completados') {
      return intercambios.filter((item) => item.estado === 'Completado');
    }
    return intercambios.filter((item) => item.estado === 'Cancelado');
  };

  const marcar = async (item) => {
    const ok = await confirmar(
      'Marcar completado',
      'Confirma que el servicio se realizó. Cuando ambas personas confirmen, se transferirán los créditos.',
      'Confirmar'
    );
    if (!ok) return;
    const r = await ejecutar(() => marcarCompletado(usuario.id, item.id));
    if (!r.ok) return;
    await cargar();
    if (r.valor === 'Completado') {
      avisar('¡Intercambio completado!', 'Los créditos fueron transferidos.', () =>
        router.push(`/calificar-servicio?intercambioId=${item.id}`)
      );
    } else {
      avisar('Confirmación registrada', `Falta que ${item.persona} confirme el intercambio.`);
    }
  };

  const cancelar = async (item) => {
    const ok = await confirmar(
      'Cancelar intercambio',
      `Se cancelará "${item.nombre}" y se devolverán ${textoCreditos(item.horas)} a quien recibe el servicio.`,
      'Cancelar intercambio',
      true
    );
    if (!ok) return;
    const r = await ejecutar(() => cancelarIntercambio(usuario.id, item.id));
    if (r.ok) cargar();
  };

  const verDetalle = (item) => router.push(`/detalle-intercambio?solicitudId=${item.solicitud_id}`);

  const resultados = filtrarIntercambios();

  const renderTarjeta = (item) => {
    const enCurso = item.estado === 'En curso';
    const porConfirmar = item.estado === 'Por confirmar';
    const completado = item.estado === 'Completado';

    return (
      <View style={styles.exchangeCard} key={item.id}>
        <View style={styles.cardHeader}>
          <View style={[styles.categoryIcon, { backgroundColor: item.fondo }]}>
            <Ionicons name={item.icono} size={19} color={item.color} />
          </View>

          <View style={styles.cardInfo}>
            <Text style={styles.serviceName}>{item.nombre}</Text>

            <View style={styles.personRow}>
              <View style={styles.personIcon}>
                <Ionicons name="person" size={11} color={colors.primary} />
              </View>

              <Text style={styles.personName}>{item.persona}</Text>

              <View style={styles.typeBadge}>
                <Text style={styles.typeText}>{item.rolTexto}</Text>
              </View>
            </View>

            <View style={styles.detailsRow}>
              <Ionicons name="calendar-outline" size={12} color="#64748B" />
              <Text style={styles.detailText}>{item.fecha}</Text>
              <Ionicons name="time-outline" size={12} color="#64748B" />
              <Text style={styles.detailText}>{item.horasTexto}</Text>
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

        <View style={styles.cardActions}>
          {porConfirmar && item.yaConfirme ? (
            <>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => cancelar(item)}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.detailsButton}
                activeOpacity={0.8}
                onPress={() => verDetalle(item)}
              >
                <Text style={styles.detailsText}>Ver detalles</Text>
              </TouchableOpacity>
            </>
          ) : completado || item.estado === 'Cancelado' ? (
            <TouchableOpacity
              style={styles.detailsButton}
              activeOpacity={0.8}
              onPress={() => verDetalle(item)}
            >
              <Text style={styles.detailsText}>Ver detalles</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={styles.detailsButton}
                activeOpacity={0.8}
                onPress={() => verDetalle(item)}
              >
                <Text style={styles.detailsText}>Ver detalles</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.completeButton}
                onPress={() => marcar(item)}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                <Text style={styles.completeText}>{porConfirmar ? 'Confirmar' : 'Marcar completado'}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

      <Header
        title="Intercambios"
        subtitle="Consulta tus intercambios de servicios"
        showBack={true}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.tabsContainer}>
            {pestañas.map((item) => {
              const activo = filtro === item.nombre;
              return (
                <TouchableOpacity
                  key={item.nombre}
                  style={[styles.tabButton, activo && styles.tabActive]}
                  onPress={() => setFiltro(item.nombre)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[styles.tabText, activo && styles.tabTextActive]}
                  >
                    {item.nombre} ({item.cantidad})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{cuenta['En curso']}</Text>
              <Text style={styles.statLabel}>En curso</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={[styles.statNumber, styles.greenNumber]}>{cuenta.Completados}</Text>
              <Text style={styles.statLabel}>Completados</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={[styles.statNumber, styles.redNumber]}>{cuenta.Cancelados}</Text>
              <Text style={styles.statLabel}>Cancelados</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>
            {filtro === 'En curso'
              ? 'Intercambios en curso'
              : filtro === 'Completados'
                ? 'Intercambios completados'
                : 'Intercambios cancelados'}
          </Text>

          {resultados.length > 0 ? (
            resultados.map(renderTarjeta)
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="file-tray-outline" size={32} color="#94A3B8" />
              <Text style={styles.emptyText}>
                No hay intercambios en esta sección
              </Text>
            </View>
          )}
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
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 9,
    marginLeft: 2,
  },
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
