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
import SelectModal from '../../components/SelectModal';
import { useAuth } from '../../context/AuthContext';
import { listarCategorias, obtenerHabilidad, guardarHabilidad } from '../../services/catalogo';
import { opcionPorTipo } from '../../utils/categorias';
import { avisar } from '../../utils/dialogos';

const NIVEL_A_TEXTO = { basic: 'Básico', intermediate: 'Intermedio', advanced: 'Avanzado' };
const TEXTO_A_NIVEL = { Básico: 'basic', Intermedio: 'intermediate', Avanzado: 'advanced' };

export default function AgregarHabilidadScreen() {
  const { id } = useLocalSearchParams();
  const editando = !!id;
  const { usuario } = useAuth();
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [nivelSel, setNivelSel] = useState('intermediate');
  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState(null);
  const [verCategorias, setVerCategorias] = useState(false);
  const [error, setError] = useState('');

  const niveles = [
    { id: 'basic', etiqueta: 'Básico' },
    { id: 'intermediate', etiqueta: 'Intermedio' },
    { id: 'advanced', etiqueta: 'Avanzado' },
  ];

  useEffect(() => {
    (async () => {
      setCategorias(await listarCategorias());
      if (editando) {
        const h = await obtenerHabilidad(usuario.id, Number(id));
        if (!h) {
          avisar('Habilidad no encontrada', '', () => router.back());
          return;
        }
        setNombre(h.nombre);
        setDescripcion(h.descripcion);
        setNivelSel(TEXTO_A_NIVEL[h.nivel]);
        setCategoriaId(h.categoria_id);
      }
    })();
  }, [id]);

  const categoria = categorias.find((c) => c.id === categoriaId);

  const guardar = async () => {
    setError('');
    try {
      await guardarHabilidad(
        usuario.id,
        { nombre, categoriaId, nivel: NIVEL_A_TEXTO[nivelSel], descripcion },
        editando ? Number(id) : null
      );
      avisar(editando ? 'Habilidad actualizada' : 'Habilidad registrada', nombre.trim(), () => router.back());
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title={editando ? 'Editar habilidad' : 'Agregar habilidad'}
        subtitle={editando ? 'Actualiza los datos de tu habilidad' : 'Registra una nueva habilidad'}
        showBack={true}
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={estilos.tarjetaFormulario}>
            <Input
              label="Nombre de la habilidad"
              placeholder="Ej. Programación en Python"
              value={nombre}
              onChangeText={setNombre}
              maxLength={60}
            />

            <View style={estilos.grupoCampo}>
              <Text style={estilos.etiquetaCampo}>Categoría</Text>
              <TouchableOpacity
                style={estilos.botonDesplegable}
                activeOpacity={0.7}
                onPress={() => setVerCategorias(true)}
              >
                <View style={estilos.izquierdaDesplegable}>
                  <Text style={estilos.iconoCarpetaDesplegable}>
                    {categoria ? opcionPorTipo(categoria.tipo).emoji : '📁'}
                  </Text>
                  <Text
                    style={[
                      estilos.marcadorDesplegable,
                      categoria && { color: colors.textPrimary },
                    ]}
                  >
                    {categoria ? categoria.nombre : 'Selecciona una categoría'}
                  </Text>
                </View>
                <Text style={estilos.flechaDesplegable}>▾</Text>
              </TouchableOpacity>
            </View>

            <View style={estilos.grupoCampo}>
              <Text style={estilos.etiquetaCampo}>Nivel</Text>
              <View style={estilos.filaPildorasNivel}>
                {niveles.map((nivel) => {
                  const seleccionado = nivelSel === nivel.id;
                  return (
                    <TouchableOpacity
                      key={nivel.id}
                      style={[
                        estilos.pildoraNivel,
                        seleccionado && estilos.pildoraNivelSeleccionada,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => setNivelSel(nivel.id)}
                    >
                      <Text
                        style={[
                          estilos.textoPildoraNivel,
                          seleccionado && estilos.textoPildoraNivelSeleccionada,
                        ]}
                      >
                        {nivel.etiqueta}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <Input
              label="Descripción"
              placeholder="Cuenta qué sabes hacer y qué puedes enseñar."
              multiline={true}
              numberOfLines={4}
              charLimit={300}
              value={descripcion}
              onChangeText={setDescripcion}
            />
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
              title={editando ? 'Guardar cambios' : 'Guardar habilidad'}
              icon={<Text style={estilos.iconoCheck}>✓</Text>}
              style={estilos.botonGuardar}
              onPress={guardar}
            />
          </View>
        </ScrollView>
      </View>

      <SelectModal
        visible={verCategorias}
        titulo="Categoría"
        subtitulo="¿En qué área se encuentra tu habilidad?"
        opciones={categorias.map((c) => ({
          valor: c.id,
          etiqueta: c.nombre,
          descripcion: c.descripcion,
          icono: opcionPorTipo(c.tipo).emoji,
        }))}
        seleccionado={categoriaId}
        onSelect={setCategoriaId}
        onClose={() => setVerCategorias(false)}
        vacio="Aún no hay categorías. Un administrador debe registrarlas."
      />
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
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  grupoCampo: {
    marginBottom: spacing.lg,
  },
  etiquetaCampo: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semiBold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  botonDesplegable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 50,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
  },
  izquierdaDesplegable: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconoCarpetaDesplegable: {
    fontSize: 16,
    marginRight: 8,
  },
  marcadorDesplegable: {
    fontSize: typography.fontSizes.sm,
    color: colors.textMuted,
  },
  flechaDesplegable: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  filaPildorasNivel: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pildoraNivel: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: borderRadius.full,
    borderWidth: 1.2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  pildoraNivelSeleccionada: {
    backgroundColor: '#DCE6F8',
    borderColor: colors.primary,
  },
  textoPildoraNivel: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  textoPildoraNivelSeleccionada: {
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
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
});
