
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
import Card from '../../components/Card';
import BottomNav from '../../components/BottomNav';
import Button from '../../components/Button';

import { colors, spacing, borderRadius } from '../../styles/theme';

export default function CalificarServicioScreen() {

  const [calificacion, setCalificacion] = useState(4);
  const [comentario, setComentario] = useState(
    'Luis me ayudó a crear el logo de mi proyecto, muy claro y paciente. ¡Lo recomiendo!'
  );

  const [favorito, setFavorito] = useState(true);

  const [aspectos, setAspectos] = useState([
    'Puntual',
    'Explica bien',
  ]);

  const opciones = [
    'Puntual',
    'Explica bien',
    'Amable',
    'Domina el tema',
    'Buen material',
  ];

  const cambiarAspecto = (item) => {
    if (aspectos.includes(item)) {
      setAspectos(aspectos.filter((a) => a !== item));
    } else {
      setAspectos([...aspectos, item]);
    }
  };

  const obtenerTextoCalificacion = () => {
    if (calificacion === 5) return 'Excelente';
    if (calificacion === 4) return 'Muy bueno';
    if (calificacion === 3) return 'Bueno';
    if (calificacion === 2) return 'Regular';
    return 'Malo';
  };

  return (
    <SafeAreaView style={styles.container}>

      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      {/* ENCABEZADO */}
      <Header
        title="Calificar servicio"
        subtitle="Cuéntanos cómo te fue en el intercambio"
        showBack={true}
      />

      {/* CONTENIDO */}
      <View style={styles.body}>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* INFORMACIÓN DEL SERVICIO */}
          <Card style={styles.serviceCard}>

            <View style={styles.serviceIcon}>
              <Ionicons
                name="color-palette"
                size={19}
                color="#E11D48"
              />
            </View>

            <View style={styles.serviceInfo}>

              <Text style={styles.serviceTitle}>
                Diseño de logos
              </Text>

              <View style={styles.serviceDetails}>

                <View style={styles.userIcon}>
                  <Ionicons
                    name="person"
                    size={11}
                    color={colors.primary}
                  />
                </View>

                <Text style={styles.detailText}>
                  Luis M.
                </Text>

                <Text style={styles.detailText}>·</Text>

                <Text style={styles.detailText}>
                  25 nov 2026 · 1 h
                </Text>

              </View>

            </View>

          </Card>

          {/* CALIFICACIÓN */}
          <Card style={styles.ratingCard}>

            <Text style={styles.sectionTitleCenter}>
              ¿Cómo calificarías el servicio?
            </Text>

            <View style={styles.starsContainer}>

              {[1, 2, 3, 4, 5].map((item) => (

                <TouchableOpacity
                  key={item}
                  onPress={() => setCalificacion(item)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={item <= calificacion ? 'star' : 'star-outline'}
                    size={31}
                    color={item <= calificacion ? '#F59E0B' : '#CBD5E1'}
                  />
                </TouchableOpacity>

              ))}

            </View>

            <Text style={styles.ratingLabel}>
              {obtenerTextoCalificacion()}
            </Text>

          </Card>

          {/* ASPECTOS DESTACADOS */}
          <Card style={styles.commentCard}>

            <Text style={styles.sectionTitle}>
              ¿Qué destacarías?
            </Text>

            <View style={styles.tagsContainer}>

              {opciones.map((item) => {

                const seleccionado = aspectos.includes(item);

                return (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.tag,
                      seleccionado && styles.tagSelected,
                    ]}
                    onPress={() => cambiarAspecto(item)}
                    activeOpacity={0.8}
                  >

                    {seleccionado && (
                      <Ionicons
                        name="checkmark"
                        size={13}
                        color={colors.primary}
                      />
                    )}

                    <Text
                      style={[
                        styles.tagText,
                        seleccionado && styles.tagTextSelected,
                      ]}
                    >
                      {item}
                    </Text>

                  </TouchableOpacity>
                );
              })}

            </View>

            {/* COMENTARIO */}
            <Text style={styles.sectionTitle}>
              Comentario
            </Text>

            <TextInput
              style={styles.commentInput}
              multiline
              textAlignVertical="top"
              maxLength={300}
              value={comentario}
              onChangeText={setComentario}
              placeholder="Escribe tu comentario..."
              placeholderTextColor="#94A3B8"
            />

            <Text style={styles.characterCount}>
              {comentario.length}/300
            </Text>

            {/* FAVORITOS */}
            <TouchableOpacity
              style={styles.favoriteContainer}
              onPress={() => setFavorito(!favorito)}
              activeOpacity={0.8}
            >

              <View
                style={[
                  styles.checkbox,
                  favorito && styles.checkboxSelected,
                ]}
              >

                {favorito && (
                  <Ionicons
                    name="checkmark"
                    size={14}
                    color="#FFFFFF"
                  />
                )}

              </View>

              <Text style={styles.favoriteText}>
                Agregar a Luis M. a mis favoritos
              </Text>

            </TouchableOpacity>

          </Card>

          {/* BOTONES */}
          <View style={styles.buttonsContainer}>

            <Button
              title="Omitir"
              variant="secondary"
              style={styles.skipButton}
            />

            <Button
              title="Enviar calificación"
              icon={
                <Ionicons
                  name="send"
                  size={15}
                  color="#FFFFFF"
                />
              }
              style={styles.sendButton}
            />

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
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    borderRadius: 12,
    marginBottom: 11,
    elevation: 0,
    shadowOpacity: 0,
  },

  serviceIcon: {
    width: 43,
    height: 43,
    borderRadius: 10,
    backgroundColor: '#FCE7E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  serviceInfo: {
    flex: 1,
  },

  serviceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 5,
  },

  serviceDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  userIcon: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  detailText: {
    fontSize: 9,
    color: colors.textSecondary,
  },

  // CALIFICACIÓN
  ratingCard: {
    height: 118,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 11,
    elevation: 0,
    shadowOpacity: 0,
  },

  sectionTitleCenter: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
  },

  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  ratingLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 7,
  },

  // COMENTARIO Y ETIQUETAS
  commentCard: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 11,
    elevation: 0,
    shadowOpacity: 0,
  },

  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 9,
  },

  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 12,
  },

  tag: {
    minHeight: 29,
    paddingHorizontal: 11,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  tagSelected: {
    backgroundColor: '#E0E8FA',
    borderColor: '#C4D2F4',
  },

  tagText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },

  tagTextSelected: {
    color: colors.primary,
  },

  // CAMPO DE COMENTARIO
  commentInput: {
    height: 73,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FFFFFF',
    borderRadius: 9,
    padding: 10,
    fontSize: 11,
    color: colors.textPrimary,
    lineHeight: 17,
  },

  characterCount: {
    fontSize: 9,
    color: colors.textSecondary,
    textAlign: 'right',
    marginTop: 4,
    marginBottom: 5,
  },

  // FAVORITOS
  favoriteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },

  checkbox: {
    width: 17,
    height: 17,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },

  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  favoriteText: {
    fontSize: 10,
    color: '#334155',
  },

  // BOTONES
  buttonsContainer: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 10,
  },

  skipButton: {
    flex: 1,
    height: 38,
    borderRadius: 8,
  },

  sendButton: {
    flex: 1.35,
    height: 38,
    borderRadius: 8,
    shadowOpacity: 0,
    elevation: 0,
  },

});

