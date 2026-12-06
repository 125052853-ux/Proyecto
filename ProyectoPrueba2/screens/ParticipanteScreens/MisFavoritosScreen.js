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
import CategoryIcon from '../../components/CategoryIcon';
import Input from '../../components/Input';
import { colors } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';
import {
  listarServiciosFavoritos,
  listarUsuariosFavoritos,
  quitarFavorito,
} from '../../services/valoraciones';
import { nombreCorto } from '../../utils/formato';
import { avisar } from '../../utils/dialogos';

export default function MisFavoritosScreen() {
  const { usuario } = useAuth();
  const [pestana, setPestana] = useState('Servicios');
  const [busqueda, setBusqueda] = useState('');
  const [listaFavoritos, setListaFavoritos] = useState([]);
  const [usuariosFav, setUsuariosFav] = useState([]);

  const cargar = useCallback(async () => {
    setListaFavoritos(await listarServiciosFavoritos(usuario.id));
    setUsuariosFav(await listarUsuariosFavoritos(usuario.id));
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const eliminarFavorito = async (favoritoId) => {
    await quitarFavorito(usuario.id, favoritoId);
    cargar();
  };

  const solicitar = (item) => {
    if (item.estado !== 'Disponible' || !item.autor_activo) {
      avisar('No disponible', 'Este servicio está pausado o ya no está disponible.');
      return;
    }
    router.push(`/confirmar-servicio?servicioId=${item.id}`);
  };

  const texto = busqueda.toLowerCase();
  const resultados = listaFavoritos.filter(
    (item) => item.titulo.toLowerCase().includes(texto) || item.autor.toLowerCase().includes(texto)
  );
  const usuariosFiltrados = usuariosFav.filter((u) => u.nombre.toLowerCase().includes(texto));

  const TarjetaFavorito = ({ item }) => (
    <Card style={styles.favoriteCard}>
      <View style={styles.cardContent}>
        <CategoryIcon type={item.tipo} size={43} />

        <View style={styles.favoriteInfo}>
          <Text style={styles.favoriteTitle}>{item.titulo}</Text>
          <Badge
            label={item.estado === 'Disponible' ? item.categoria : `${item.categoria} · ${item.estado}`}
            type={item.estado === 'Disponible' ? 'tag' : 'pending'}
          />
          <Text style={styles.description}>{item.descripcion}</Text>

          <View style={styles.userDetails}>
            <View style={styles.userIcon}>
              <Ionicons name="person" size={11} color={colors.primary} />
            </View>
            <Text style={styles.userName}>{nombreCorto(item.autor)}</Text>
            <Ionicons name="star" size={12} color="#F59E0B" />
            <Text style={styles.rating}>{item.resenas ? item.calificacion : '—'}</Text>
            <Text style={styles.reviews}>({item.resenas})</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => eliminarFavorito(item.favorito_id)}
        >
          <Ionicons name="heart" size={19} color="#E8485E" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.requestButton}
        activeOpacity={0.8}
        onPress={() => solicitar(item)}
      >
        <Text style={styles.requestText}>Solicitar</Text>
      </TouchableOpacity>
    </Card>
  );

  const TarjetaUsuario = ({ item }) => (
    <Card style={styles.favoriteCard}>
      <View style={styles.cardContent}>
        <CategoryIcon type="education" size={43} iconText="👤" />

        <View style={styles.favoriteInfo}>
          <Text style={styles.favoriteTitle}>{item.nombre}</Text>
          <Badge label={`${item.servicios} servicio(s) disponibles`} type="tag" />
          <Text style={styles.description}>{item.ciudad || 'Participante de la comunidad'}</Text>

          <View style={styles.userDetails}>
            <Ionicons name="star" size={12} color="#F59E0B" />
            <Text style={styles.rating}>{item.resenas ? item.calificacion : '—'}</Text>
            <Text style={styles.reviews}>({item.resenas} reseñas)</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => eliminarFavorito(item.favorito_id)}
        >
          <Ionicons name="heart" size={19} color="#E8485E" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.requestButton}
        activeOpacity={0.8}
        onPress={() => router.push(`/pedir-servicio?usuarioId=${item.id}`)}
      >
        <Text style={styles.requestText}>Ver servicios</Text>
      </TouchableOpacity>
    </Card>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

      <Header
        title="Mis favoritos"
        subtitle="Servicios y personas que guardaste"
        showBack={true}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[styles.tab, pestana === 'Servicios' && styles.tabActive]}
              onPress={() => setPestana('Servicios')}
            >
              <Ionicons
                name="heart"
                size={13}
                color={pestana === 'Servicios' ? '#FFFFFF' : '#475569'}
              />
              <Text
                style={[
                  styles.tabText,
                  pestana === 'Servicios' && styles.tabTextActive,
                ]}
              >
                Servicios ({listaFavoritos.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, pestana === 'Usuarios' && styles.tabActive]}
              onPress={() => setPestana('Usuarios')}
            >
              <Ionicons
                name="person"
                size={13}
                color={pestana === 'Usuarios' ? '#FFFFFF' : '#475569'}
              />
              <Text
                style={[
                  styles.tabText,
                  pestana === 'Usuarios' && styles.tabTextActive,
                ]}
              >
                Usuarios ({usuariosFav.length})
              </Text>
            </TouchableOpacity>
          </View>

          <Input
            placeholder="Buscar en favoritos..."
            value={busqueda}
            onChangeText={setBusqueda}
            icon={<Ionicons name="search-outline" size={16} color="#94A3B8" />}
            style={styles.searchInput}
          />

          {pestana === 'Servicios' ? (
            resultados.length ? (
              resultados.map((item) => <TarjetaFavorito key={item.favorito_id} item={item} />)
            ) : (
              <Card style={styles.emptyCard}>
                <Ionicons name="heart-outline" size={35} color="#94A3B8" />
                <Text style={styles.emptyText}>
                  No hay servicios favoritos. Toca 🤍 en un servicio para guardarlo.
                </Text>
              </Card>
            )
          ) : usuariosFiltrados.length ? (
            usuariosFiltrados.map((item) => <TarjetaUsuario key={item.favorito_id} item={item} />)
          ) : (
            <Card style={styles.emptyCard}>
              <Ionicons name="people-outline" size={35} color="#94A3B8" />
              <Text style={styles.emptyText}>No hay usuarios para mostrar</Text>
            </Card>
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
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  scrollContent: {
    paddingBottom: 15,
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  tabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  searchInput: {
    marginBottom: 11,
  },
  favoriteCard: {
    padding: 11,
    borderRadius: 12,
    marginBottom: 10,
    minHeight: 117,
    elevation: 0,
    shadowOpacity: 0,
    position: 'relative',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  favoriteInfo: {
    flex: 1,
    marginLeft: 11,
    paddingRight: 4,
  },
  favoriteTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 5,
  },
  description: {
    fontSize: 10,
    color: '#475569',
    marginTop: 5,
    lineHeight: 14,
  },
  heartButton: {
    padding: 1,
    marginLeft: 2,
  },
  userDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
    gap: 5,
  },
  userIcon: {
    width: 20,
    height: 20,
    borderRadius: 12,
    backgroundColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 9,
    color: '#475569',
    marginRight: 3,
  },
  rating: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  reviews: {
    fontSize: 9,
    color: colors.textSecondary,
  },
  requestButton: {
    position: 'absolute',
    right: 11,
    bottom: 11,
    backgroundColor: colors.primary,
    height: 29,
    minWidth: 68,
    paddingHorizontal: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  requestText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  emptyCard: {
    minHeight: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 8,
  },
});
