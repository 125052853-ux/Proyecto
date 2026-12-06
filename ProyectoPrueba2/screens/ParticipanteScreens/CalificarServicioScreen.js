import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { colors } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';
import { obtenerIntercambio } from '../../services/intercambios';
import {
  ASPECTOS,
  obtenerMiCalificacion,
  guardarCalificacion,
  puedeEditarse,
  esUsuarioFavorito,
  establecerUsuarioFavorito,
} from '../../services/valoraciones';
import { estiloCategoria } from '../../utils/categorias';
import { fechaCorta, nombreCorto } from '../../utils/formato';
import { avisar } from '../../utils/dialogos';

export default function CalificarServicioScreen() {
  const { intercambioId } = useLocalSearchParams();
  const { usuario } = useAuth();
  const [intercambio, setIntercambio] = useState(null);
  const [existente, setExistente] = useState(null);
  const [calificacion, setCalificacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [favorito, setFavorito] = useState(false);
  const [aspectos, setAspectos] = useState([]);
  const [enviando, setEnviando] = useState(false);

  const opciones = ASPECTOS;

  useEffect(() => {
    (async () => {
      const i = await obtenerIntercambio(Number(intercambioId));
      if (!i || (i.oferente_id !== usuario.id && i.receptor_id !== usuario.id)) {
        avisar('No disponible', 'No se encontró el intercambio.', () => router.back());
        return;
      }
      if (i.estado !== 'Completado') {
        avisar('Aún no puedes calificar', 'Solo se califican intercambios completados.', () => router.back());
        return;
      }
      setIntercambio(i);
      const otroId = i.oferente_id === usuario.id ? i.receptor_id : i.oferente_id;
      setFavorito(await esUsuarioFavorito(usuario.id, otroId));
      const c = await obtenerMiCalificacion(usuario.id, i.id);
      if (c) {
        setExistente(c);
        setCalificacion(c.estrellas);
        setComentario(c.comentario || '');
        setAspectos(c.aspectos ? c.aspectos.split(',') : []);
      }
    })();
  }, [intercambioId]);

  if (!intercambio) return <View style={styles.container} />;

  const soyOferente = intercambio.oferente_id === usuario.id;
  const otroId = soyOferente ? intercambio.receptor_id : intercambio.oferente_id;
  const otroNombre = nombreCorto(soyOferente ? intercambio.receptor : intercambio.oferente);
  const est = estiloCategoria(intercambio.tipo);
  const bloqueada = existente && !puedeEditarse(existente);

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

  const enviar = async () => {
    setEnviando(true);
    try {
      await guardarCalificacion(usuario.id, intercambio.id, { estrellas: calificacion, comentario, aspectos });
      await establecerUsuarioFavorito(usuario.id, otroId, favorito);
      avisar(existente ? 'Calificación actualizada' : '¡Gracias por calificar!', '', () =>
        router.replace('/calificaciones')
      );
    } catch (e) {
      avisar('No se pudo guardar', e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

      <Header
        title={existente ? 'Tu calificación' : 'Calificar servicio'}
        subtitle={soyOferente ? 'Califica a quien recibió tu servicio' : 'Cuéntanos cómo te fue en el intercambio'}
        showBack={true}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.serviceCard}>
            <View style={[styles.serviceIcon, { backgroundColor: est.iconBg }]}>
              <Ionicons name={est.ionicon} size={19} color={est.iconColor} />
            </View>

            <View style={styles.serviceInfo}>
              <Text style={styles.serviceTitle}>{intercambio.titulo}</Text>

              <View style={styles.serviceDetails}>
                <View style={styles.userIcon}>
                  <Ionicons name="person" size={11} color={colors.primary} />
                </View>

                <Text style={styles.detailText}>{otroNombre}</Text>
                <Text style={styles.detailText}>·</Text>
                <Text style={styles.detailText}>
                  {fechaCorta(intercambio.fecha_fin)} · {intercambio.horas} h
                </Text>
              </View>
            </View>
          </Card>

          <Card style={styles.ratingCard}>
            <Text style={styles.sectionTitleCenter}>
              {soyOferente ? `¿Cómo fue tu experiencia con ${otroNombre}?` : '¿Cómo calificarías el servicio?'}
            </Text>

            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => !bloqueada && setCalificacion(item)}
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

            <Text style={styles.ratingLabel}>{obtenerTextoCalificacion()}</Text>
          </Card>

          <Card style={styles.commentCard}>
            <Text style={styles.sectionTitle}>¿Qué destacarías?</Text>

            <View style={styles.tagsContainer}>
              {opciones.map((item) => {
                const seleccionado = aspectos.includes(item);

                return (
                  <TouchableOpacity
                    key={item}
                    style={[styles.tag, seleccionado && styles.tagSelected]}
                    onPress={() => !bloqueada && cambiarAspecto(item)}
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

            <Text style={styles.sectionTitle}>Comentario</Text>

            <TextInput
              style={styles.commentInput}
              multiline
              textAlignVertical="top"
              maxLength={300}
              value={comentario}
              onChangeText={setComentario}
              editable={!bloqueada}
              placeholder="Escribe tu comentario..."
              placeholderTextColor="#94A3B8"
            />

            <Text style={styles.characterCount}>{comentario.length}/300</Text>

            <TouchableOpacity
              style={styles.favoriteContainer}
              onPress={() => setFavorito(!favorito)}
              activeOpacity={0.8}
            >
              <View
                style={[styles.checkbox, favorito && styles.checkboxSelected]}
              >
                {favorito && (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                )}
              </View>

              <Text style={styles.favoriteText}>
                Agregar a {otroNombre} a mis favoritos
              </Text>
            </TouchableOpacity>
          </Card>

          {bloqueada ? (
            <Text style={{ color: '#64748B', fontSize: 12, textAlign: 'center', marginBottom: 12 }}>
              Esta calificación ya no puede modificarse (más de 7 días).
            </Text>
          ) : null}

          <View style={styles.buttonsContainer}>
            <Button
              title={existente ? 'Volver' : 'Omitir'}
              variant="secondary"
              style={styles.skipButton}
              onPress={() => router.back()}
            />

            <Button
              title={existente ? 'Guardar cambios' : 'Enviar calificación'}
              icon={<Ionicons name="send" size={15} color="#FFFFFF" />}
              style={styles.sendButton}
              disabled={enviando || bloqueada}
              onPress={enviar}
            />
          </View>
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
