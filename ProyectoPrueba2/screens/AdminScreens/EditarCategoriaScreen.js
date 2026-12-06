import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { crearCategoria, actualizarCategoria, eliminarCategoria, obtenerCategoria } from '../../services/catalogo';
import { opcionPorId, opcionPorTipo } from '../../utils/categorias';
import { avisar, confirmar, ejecutar } from '../../utils/dialogos';

export default function EditarCategoriaScreen() {
  const { id } = useLocalSearchParams();
  const { usuario } = useAuth();
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [iconoSel, setIconoSel] = useState('1');
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const cat = await obtenerCategoria(Number(id));
      if (!cat) {
        avisar('Categoría no encontrada', 'La categoría ya no existe.', () => router.back());
        return;
      }
      setNombre(cat.nombre);
      setDescripcion(cat.descripcion);
      setIconoSel(opcionPorTipo(cat.tipo).id);
    })();
  }, [id]);

  const guardar = async () => {
    setError('');
    try {
      await actualizarCategoria(usuario, Number(id), { nombre, descripcion, tipo: opcionPorId(iconoSel).tipo });
      avisar('Cambios guardados', 'La categoría se actualizó correctamente.', () => router.back());
    } catch (e) {
      setError(e.message);
    }
  };

  const eliminar = async () => {
    const ok = await confirmar('Eliminar categoría', `¿Eliminar la categoría "${nombre}"?`, 'Eliminar', true);
    if (!ok) return;
    const r = await ejecutar(() => eliminarCategoria(usuario, Number(id)));
    if (r.ok) avisar('Categoría eliminada', '', () => router.back());
  };

  const opcionesIcono = [
    { id: '1', emoji: '💻', fondo: '#DCE6F8' },
    { id: '2', emoji: '💬', fondo: '#D1FAE5' },
    { id: '3', emoji: '🎨', fondo: '#FEF3C7' },
    { id: '4', emoji: '📖', fondo: '#EDE9FE' },
    { id: '5', emoji: '🎵', fondo: '#FCE7F3' },
  ];

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Editar categoría"
        subtitle="Modifica los datos de la categoría"
        showBack={true}
        rightComponent={
          <View style={globalStyles.adminProfilePill}>
            <Text style={{ marginRight: 4 }}>👤</Text>
            <Text style={globalStyles.adminProfileText}>{usuario?.rol} ▾</Text>
          </View>
        }
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
        >
          <View style={estilos.tarjetaFormulario}>
            <Input
              label="Nombre de la categoría"
              value={nombre}
              onChangeText={setNombre}
            />

            <Input
              label="Descripción"
              value={descripcion}
              onChangeText={setDescripcion}
              multiline={true}
              numberOfLines={4}
            />
          </View>

          <View style={estilos.tarjetaSeleccionIcono}>
            <Text style={estilos.tituloSeccion}>Color e icono</Text>

            <View style={estilos.filaIconos}>
              {opcionesIcono.map((opcion) => (
                <TouchableOpacity
                  key={opcion.id}
                  style={[
                    estilos.opcionIcono,
                    { backgroundColor: opcion.fondo },
                    iconoSel === opcion.id && estilos.opcionIconoSeleccionada,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => setIconoSel(opcion.id)}
                >
                  <Text style={estilos.emojiOpcion}>{opcion.emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {error ? (
            <Text style={{ color: colors.dangerText, backgroundColor: colors.dangerBg, borderRadius: 8, padding: 10, marginBottom: 12, fontSize: 13 }}>
              {error}
            </Text>
          ) : null}

          <View style={estilos.filaBotones}>
            <Button
              title="Cancelar"
              variant="secondary"
              style={estilos.botonCancelar}
              onPress={() => router.back()}
            />
            <Button
              title="Guardar cambios"
              icon={<Text style={estilos.iconoCheck}>✓</Text>}
              style={estilos.botonGuardar}
              onPress={guardar}
            />
          </View>

          <Button
            title="Eliminar categoría"
            variant="danger"
            icon={<Text style={{ marginRight: 6 }}>🗑️</Text>}
            style={estilos.botonEliminar}
            onPress={eliminar}
          />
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
  tarjetaFormulario: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  tarjetaSeleccionIcono: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  tituloSeccion: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  filaIconos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  opcionIcono: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opcionIconoSeleccionada: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  emojiOpcion: {
    fontSize: 22,
  },
  filaBotones: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  botonCancelar: {
    flex: 1,
  },
  botonGuardar: {
    flex: 1.3,
  },
  iconoCheck: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  botonEliminar: {
    marginTop: spacing.md,
  },
});
