import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import Header from '../../components/Header';
import Button from '../../components/Button';
import CategoryIcon from '../../components/CategoryIcon';
import { useAuth } from '../../context/AuthContext';
import { listarHabilidades, eliminarHabilidad } from '../../services/catalogo';
import { estiloCategoria } from '../../utils/categorias';
import { confirmar, ejecutar } from '../../utils/dialogos';

export default function ParticipanteHabilidadesScreen() {
  const { usuario } = useAuth();
  const [habilidades, setHabilidades] = useState([]);

  const cargar = useCallback(async () => {
    if (usuario?.id) setHabilidades(await listarHabilidades(usuario.id));
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const eliminar = async (h) => {
    const ok = await confirmar('Eliminar habilidad', `¿Eliminar "${h.nombre}"?`, 'Eliminar', true);
    if (!ok) return;
    const r = await ejecutar(() => eliminarHabilidad(usuario.id, h.id));
    if (r.ok) cargar();
  };

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Mis habilidades"
        subtitle="Gestiona tus habilidades"
        showBack={false}
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
        >
          <Button
            title="Agregar habilidad"
            icon={<Text style={estilos.iconoMasBoton}>＋</Text>}
            style={estilos.botonAgregar}
            onPress={() => router.push('/agregar-habilidad')}
          />

          {habilidades.length === 0 ? (
            <Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: spacing.lg }}>
              Aún no registras habilidades. Agrega la primera para poder publicar servicios.
            </Text>
          ) : null}

          {habilidades.map((habilidad) => {
            const est = estiloCategoria(habilidad.tipo);
            return (
              <View key={habilidad.id} style={estilos.tarjetaHabilidad}>
                <CategoryIcon type={habilidad.tipo} size={50} />

                <View style={estilos.infoHabilidad}>
                  <View style={estilos.filaAccionesTitulo}>
                    <Text style={estilos.tituloHabilidad}>{habilidad.nombre}</Text>
                    <View style={estilos.grupoAcciones}>
                      <TouchableOpacity
                        style={estilos.botonIconoAccion}
                        onPress={() => router.push(`/agregar-habilidad?id=${habilidad.id}`)}
                      >
                        <Text style={estilos.iconoEditar}>✏️</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={estilos.botonIconoAccion}
                        onPress={() => eliminar(habilidad)}
                      >
                        <Text style={estilos.iconoEliminar}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View
                    style={[
                      estilos.etiquetaCategoria,
                      { backgroundColor: est.fondoEtiqueta },
                    ]}
                  >
                    <Text
                      style={[
                        estilos.textoEtiquetaCategoria,
                        { color: est.colorEtiqueta },
                      ]}
                    >
                      {habilidad.categoria} · {habilidad.nivel}
                    </Text>
                  </View>

                  <Text style={estilos.descHabilidad}>{habilidad.descripcion}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cuerpo: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  contenidoScroll: {
    paddingBottom: 24,
  },
  botonAgregar: {
    marginBottom: spacing.lg,
  },
  iconoMasBoton: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 6,
  },
  tarjetaHabilidad: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  infoHabilidad: {
    flex: 1,
    marginLeft: spacing.md,
  },
  filaAccionesTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tituloHabilidad: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  grupoAcciones: {
    flexDirection: 'row',
    gap: 8,
  },
  botonIconoAccion: {
    padding: 2,
  },
  iconoEditar: {
    fontSize: 14,
  },
  iconoEliminar: {
    fontSize: 14,
  },
  etiquetaCategoria: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    marginTop: 4,
    marginBottom: 6,
  },
  textoEtiquetaCategoria: {
    fontSize: 10,
    fontWeight: typography.fontWeights.semiBold,
  },
  descHabilidad: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    lineHeight: 16,
  },
});
