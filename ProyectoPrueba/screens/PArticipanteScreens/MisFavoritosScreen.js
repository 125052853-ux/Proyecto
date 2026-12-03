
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
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import CategoryIcon from '../../components/CategoryIcon';
import Input from '../../components/Input';
import BottomNav from '../../components/BottomNav';

import { colors, spacing, borderRadius } from '../../styles/theme';

const favoritos = [
  {
    id: 1,
    nombre: 'Clases de programación',
    categoria: 'Tecnología',
    descripcion: 'Te enseño lo básico de programación en Python.',
    usuario: 'Carlos R.',
    calificacion: '4.9',
    resenas: '18',
    icono: '💻',
    tipo: 'tech',
  },
  {
    id: 2,
    nombre: 'Diseño de logos',
    categoria: 'Diseño',
    descripcion: 'Creación de logos simples y profesionales.',
    usuario: 'Ana L.',
    calificacion: '4.7',
    resenas: '9',
    icono: '🎨',
    tipo: 'design',
  },
  {
    id: 3,
    nombre: 'Práctica de inglés',
    categoria: 'Idiomas',
    descripcion: 'Conversaciones en inglés para mejorar tu fluidez.',
    usuario: 'Luis M.',
    calificacion: '4.8',
    resenas: '12',
    icono: '🗣️',
    tipo: 'languages',
  },
  {
    id: 4,
    nombre: 'Apoyo en matemáticas',
    categoria: 'Matemáticas',
    descripcion: 'Explicación de temas de álgebra y cálculo.',
    usuario: 'María T.',
    calificacion: '4.6',
    resenas: '7',
    icono: '📖',
    tipo: 'education',
  },
];

export default function MisFavoritosScreen() {

  const [pestana, setPestana] = useState('Servicios');

  const [busqueda, setBusqueda] = useState('');

  const [listaFavoritos, setListaFavoritos] = useState(favoritos);

  const eliminarFavorito = (id) => {
    setListaFavoritos(
      listaFavoritos.filter((item) => item.id !== id)
    );
  };

  const resultados = listaFavoritos.filter((item) =>
    item.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const TarjetaFavorito = ({ item }) => (
    <Card style={styles.favoriteCard}>

      <View style={styles.cardContent}>

        {/* ICONO DE CATEGORÍA */}
        <CategoryIcon
          type={item.tipo}
          size={43}
          iconText={item.icono}
        />

        {/* INFORMACIÓN */}
        <View style={styles.favoriteInfo}>

          <Text style={styles.favoriteTitle}>
            {item.nombre}
          </Text>

          <Badge
            label={item.categoria}
            type="tag"
          />

          <Text style={styles.description}>
            {item.descripcion}
          </Text>

          {/* USUARIO Y CALIFICACIÓN */}
          <View style={styles.userDetails}>

            <View style={styles.userIcon}>
              <Ionicons
                name="person"
                size={11}
                color={colors.primary}
              />
            </View>

            <Text style={styles.userName}>
              {item.usuario}
            </Text>

            <Ionicons
              name="star"
              size={12}
              color="#F59E0B"
            />

            <Text style={styles.rating}>
              {item.calificacion}
            </Text>

            <Text style={styles.reviews}>
              ({item.resenas})
            </Text>

          </View>

        </View>

        {/* CORAZÓN */}
        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => eliminarFavorito(item.id)}
        >
          <Ionicons
            name="heart"
            size={19}
            color="#E8485E"
          />
        </TouchableOpacity>

      </View>

      {/* BOTÓN SOLICITAR */}
      <TouchableOpacity
        style={styles.requestButton}
        activeOpacity={0.8}
      >
        <Text style={styles.requestText}>
          Solicitar
        </Text>
      </TouchableOpacity>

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
        title="Mis favoritos"
        subtitle="Servicios y personas que guardaste"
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

            <TouchableOpacity
              style={[
                styles.tab,
                pestana === 'Servicios' && styles.tabActive,
              ]}
              onPress={() => setPestana('Servicios')}
            >
              <Ionicons
                name="heart"
                size={13}
                color={
                  pestana === 'Servicios'
                    ? '#FFFFFF'
                    : '#475569'
                }
              />

              <Text
                style={[
                  styles.tabText,
                  pestana === 'Servicios' && styles.tabTextActive,
                ]}
              >
                Servicios (4)
              </Text>

            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tab,
                pestana === 'Usuarios' && styles.tabActive,
              ]}
              onPress={() => setPestana('Usuarios')}
            >
              <Ionicons
                name="person"
                size={13}
                color={
                  pestana === 'Usuarios'
                    ? '#FFFFFF'
                    : '#475569'
                }
              />

              <Text
                style={[
                  styles.tabText,
                  pestana === 'Usuarios' && styles.tabTextActive,
                ]}
              >
                Usuarios (2)
              </Text>

            </TouchableOpacity>

          </View>

          {/* BUSCADOR */}
          <Input
            placeholder="Buscar en favoritos..."
            value={busqueda}
            onChangeText={setBusqueda}
            icon={
              <Ionicons
                name="search-outline"
                size={16}
                color="#94A3B8"
              />
            }
            style={styles.searchInput}
          />

          {/* LISTA */}
          {pestana === 'Servicios' ? (
            resultados.map((item) => (
              <TarjetaFavorito
                key={item.id}
                item={item}
              />
            ))
          ) : (
            <Card style={styles.emptyCard}>
              <Ionicons
                name="people-outline"
                size={35}
                color="#94A3B8"
              />
              <Text style={styles.emptyText}>
                No hay usuarios para mostrar
              </Text>
            </Card>
          )}

        </ScrollView>

      </View>

      {/* NAVEGACIÓN */}
      <BottomNav
        role="participant"
        activeTab="Inicio"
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

  // BUSCADOR
  searchInput: {
    marginBottom: 11,
  },

  // TARJETAS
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

  // CORAZÓN
  heartButton: {
    padding: 1,
    marginLeft: 2,
  },

  // USUARIO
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

  // BOTÓN SOLICITAR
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

  // ESTADO VACÍO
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
