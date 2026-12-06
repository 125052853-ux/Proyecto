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
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import { colors } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';
import {
  calificacionesRecibidas,
  calificacionesRealizadas,
  resumenCalificaciones,
  eliminarCalificacion,
  puedeEditarse,
} from '../../services/valoraciones';
import { diaMes, iniciales } from '../../utils/formato';
import { confirmar, ejecutar, avisar } from '../../utils/dialogos';

const PALETA = [
  { color: '#FFF0DE', colorTexto: '#C76B00' },
  { color: '#E3E9FA', colorTexto: '#1D3B8B' },
  { color: '#DFF5E9', colorTexto: '#16864D' },
  { color: '#EAE7FC', colorTexto: '#5145CD' },
];

export default function CalificacionesScreen() {
  const { usuario } = useAuth();
  const [tab, setTab] = useState('recibidas');
  const [recibidas, setRecibidas] = useState([]);
  const [realizadas, setRealizadas] = useState([]);
  const [resumen, setResumen] = useState({ total: 0, promedio: 0, distribucion: [] });
  const [verTodas, setVerTodas] = useState(false);

  const cargar = useCallback(async () => {
    setRecibidas(await calificacionesRecibidas(usuario.id));
    setRealizadas(await calificacionesRealizadas(usuario.id));
    setResumen(await resumenCalificaciones(usuario.id));
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const Estrellas = ({ cantidad = 5, size = 14 }) => (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((item) => (
        <Ionicons
          key={item}
          name={item <= Math.round(cantidad) ? 'star' : 'star-outline'}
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
        <View style={[styles.progressFill, { width: `${porcentaje}%` }]} />
      </View>
      <Text style={styles.percentage}>{cantidad}</Text>
    </View>
  );

  const editar = (item) => {
    if (!puedeEditarse(item)) {
      avisar('No editable', 'Las calificaciones solo pueden modificarse durante 7 días.');
      return;
    }
    router.push(`/calificar-servicio?intercambioId=${item.intercambio_id}`);
  };

  const eliminar = async (item) => {
    const ok = await confirmar('Eliminar reseña', `¿Eliminar tu reseña para ${item.evaluado}?`, 'Eliminar', true);
    if (!ok) return;
    const r = await ejecutar(() => eliminarCalificacion(usuario.id, item.id));
    if (r.ok) cargar();
  };

  const TarjetaResena = ({ item, realizada }) => {
    const paleta = PALETA[item.id % PALETA.length];
    const persona = realizada ? item.evaluado : item.evaluador;
    return (
      <Card style={styles.reviewCard}>
        <View style={styles.reviewHeader}>
          <View style={[styles.avatar, { backgroundColor: paleta.color }]}>
            <Text style={[styles.avatarText, { color: paleta.colorTexto }]}>
              {iniciales(persona)}
            </Text>
          </View>

          <View style={styles.reviewInfo}>
            <Text style={styles.reviewerName}>{realizada ? `Para: ${persona}` : persona}</Text>
            <View style={styles.reviewMeta}>
              <Estrellas cantidad={item.estrellas} size={12} />
              <Badge label={item.categoria} type="tag" />
            </View>
          </View>

          {realizada && puedeEditarse(item) ? (
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.actionButton} onPress={() => editar(item)}>
                <Ionicons name="pencil" size={15} color="#374151" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton} onPress={() => eliminar(item)}>
                <Ionicons name="trash" size={15} color="#E11D48" />
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.reviewDate}>{diaMes(item.fecha)}</Text>
          )}
        </View>

        <Text style={styles.reviewText}>
          {item.comentario || 'Sin comentario.'}
          {item.aspectos ? `\n✓ ${item.aspectos.split(',').join(' · ')}` : ''}
        </Text>
      </Card>
    );
  };

  const lista = tab === 'recibidas' ? recibidas : realizadas;
  const ultima = realizadas[0];

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

      <Header
        title="Calificaciones"
        subtitle="Lo que opinan de tus servicios"
        showBack={true}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Card style={styles.ratingCard}>
            <View style={styles.ratingMain}>
              <Text style={styles.ratingValue}>{resumen.total ? resumen.promedio.toFixed(1) : '—'}</Text>
              <Estrellas cantidad={resumen.promedio} size={12} />
              <Text style={styles.totalReviews}>
                {resumen.total} {resumen.total === 1 ? 'reseña' : 'reseñas'}
              </Text>
            </View>

            <View style={styles.ratingDivider} />

            <View style={styles.ratingBars}>
              {resumen.distribucion.map((d) => (
                <BarraCalificacion
                  key={d.estrellas}
                  numero={String(d.estrellas)}
                  porcentaje={d.porcentaje}
                  cantidad={`${d.porcentaje}%`}
                />
              ))}
            </View>
          </Card>

          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[styles.tab, tab === 'recibidas' && styles.tabActive]}
              activeOpacity={0.8}
              onPress={() => setTab('recibidas')}
            >
              <Text
                style={
                  tab === 'recibidas' ? styles.tabTextActive : styles.tabText
                }
              >
                Recibidas ({recibidas.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, tab === 'realizadas' && styles.tabActive]}
              activeOpacity={0.8}
              onPress={() => setTab('realizadas')}
            >
              <Text
                style={
                  tab === 'realizadas' ? styles.tabTextActive : styles.tabText
                }
              >
                Realizadas ({realizadas.length})
              </Text>
            </TouchableOpacity>
          </View>

          {lista.length === 0 ? (
            <Card style={styles.reviewCard}>
              <Text style={styles.reviewText}>
                {tab === 'recibidas'
                  ? 'Aún no recibes calificaciones. Completa intercambios para obtener reseñas.'
                  : 'Aún no calificas ningún intercambio.'}
              </Text>
            </Card>
          ) : null}

          {(verTodas ? lista : lista.slice(0, 5)).map((item) => (
            <TarjetaResena key={item.id} item={item} realizada={tab === 'realizadas'} />
          ))}

          {lista.length > 5 ? (
            <TouchableOpacity onPress={() => setVerTodas(!verTodas)} style={{ alignItems: 'center', marginBottom: 12 }}>
              <Text style={styles.seeAll}>{verTodas ? 'Ver menos' : `Ver todas (${lista.length})`}</Text>
            </TouchableOpacity>
          ) : null}

          {ultima ? (
            <>
              <View style={styles.latestHeader}>
                <Text style={styles.latestTitle}>Tu última reseña</Text>
                <TouchableOpacity onPress={() => setTab('realizadas')}>
                  <Text style={styles.seeAll}>Ver todas</Text>
                </TouchableOpacity>
              </View>

              <Card style={styles.latestCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.latestAvatar}>
                    <Text style={styles.latestAvatarText}>{iniciales(ultima.evaluado)}</Text>
                  </View>

                  <View style={styles.reviewInfo}>
                    <Text style={styles.reviewerName}>Para: {ultima.evaluado}</Text>
                    <View style={styles.reviewMeta}>
                      <Estrellas cantidad={ultima.estrellas} size={12} />
                      <Badge label={ultima.categoria} type="tag" />
                    </View>
                  </View>

                  <View style={styles.actionButtons}>
                    <TouchableOpacity style={styles.actionButton} onPress={() => editar(ultima)}>
                      <Ionicons name="pencil" size={15} color="#374151" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={() => eliminar(ultima)}>
                      <Ionicons name="trash" size={15} color="#E11D48" />
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.reviewText}>{ultima.comentario || 'Sin comentario.'}</Text>
              </Card>
            </>
          ) : null}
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
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  scrollContent: {
    paddingBottom: 15,
  },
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
