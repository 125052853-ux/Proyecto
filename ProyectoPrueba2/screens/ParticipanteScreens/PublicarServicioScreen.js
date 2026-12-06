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
import Input from '../../components/Input';
import Button from '../../components/Button';
import CategoryIcon from '../../components/CategoryIcon';
import SelectModal from '../../components/SelectModal';
import { useAuth } from '../../context/AuthContext';
import { getDb } from '../../database/db';
import {
  listarCategorias,
  listarMisServicios,
  publicarServicio,
  cambiarEstadoServicio,
  DISPONIBILIDADES,
} from '../../services/catalogo';
import { opcionPorTipo } from '../../utils/categorias';
import { avisar, confirmar, ejecutar } from '../../utils/dialogos';
import { fechaCorta } from '../../utils/formato';

export default function PublicarServicioScreen() {
  const { usuario } = useAuth();
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categorias, setCategorias] = useState([]);
  const [categoriasConHabilidad, setCategoriasConHabilidad] = useState(new Set());
  const [categoriaId, setCategoriaId] = useState(null);
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [selector, setSelector] = useState(null); // 'categoria' | 'disponibilidad' | 'servicio'
  const [misServicios, setMisServicios] = useState([]);
  const [servicioMenu, setServicioMenu] = useState(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    if (!usuario?.id) return;
    setCategorias(await listarCategorias());
    const filas = await getDb().getAllAsync(
      'SELECT DISTINCT categoria_id FROM habilidades WHERE usuario_id = ?',
      usuario.id
    );
    setCategoriasConHabilidad(new Set(filas.map((f) => f.categoria_id)));
    setMisServicios(await listarMisServicios(usuario.id));
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const categoria = categorias.find((c) => c.id === categoriaId);

  const publicar = async () => {
    setError('');
    try {
      await publicarServicio(usuario.id, { titulo, categoriaId, descripcion, disponibilidad });
      setTitulo('');
      setDescripcion('');
      setCategoriaId(null);
      setDisponibilidad(null);
      await cargar();
      avisar('Servicio publicado', 'Tu servicio ya es visible para la comunidad.');
    } catch (e) {
      setError(e.message);
    }
  };

  const accionServicio = async (valor) => {
    const s = servicioMenu;
    if (!s) return;
    if (valor === 'eliminar') {
      const ok = await confirmar('Eliminar servicio', `¿Eliminar "${s.titulo}"?`, 'Eliminar', true);
      if (!ok) return;
    }
    const estado = valor === 'pausar' ? 'Pausado' : valor === 'reanudar' ? 'Disponible' : 'Eliminado';
    const r = await ejecutar(() => cambiarEstadoServicio(usuario.id, s.id, estado));
    if (r.ok) cargar();
  };

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Publicar servicio"
        subtitle="Comparte tus habilidades con otros"
        showBack={false}
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={estilos.tarjetaFormulario}>
            <Input
              label="Título del servicio"
              placeholder="Ej. Clases de programación en Python"
              value={titulo}
              onChangeText={setTitulo}
              maxLength={80}
            />

            <View style={estilos.grupoCampo}>
              <Text style={estilos.etiquetaCampo}>Categoría</Text>
              <TouchableOpacity
                style={estilos.botonDesplegable}
                activeOpacity={0.7}
                onPress={() => setSelector('categoria')}
              >
                <View style={estilos.izquierdaDesplegable}>
                  <Text style={estilos.iconoDesplegable}>
                    {categoria ? opcionPorTipo(categoria.tipo).emoji : '📁'}
                  </Text>
                  <Text style={[estilos.marcadorDesplegable, categoria && { color: colors.textPrimary }]}>
                    {categoria ? categoria.nombre : 'Selecciona una categoría'}
                  </Text>
                </View>
                <Text style={estilos.flechaDesplegable}>▾</Text>
              </TouchableOpacity>
            </View>

            <Input
              label="Descripción"
              placeholder="Describe en qué consiste tu servicio, qué aprenderá la persona y cómo lo llevarán a cabo."
              multiline={true}
              numberOfLines={4}
              charLimit={300}
              value={descripcion}
              onChangeText={setDescripcion}
            />

            <View style={estilos.grupoCampo}>
              <Text style={estilos.etiquetaCampo}>Disponibilidad (opcional)</Text>
              <TouchableOpacity
                style={estilos.botonDesplegable}
                activeOpacity={0.7}
                onPress={() => setSelector('disponibilidad')}
              >
                <View style={estilos.izquierdaDesplegable}>
                  <Text style={estilos.iconoDesplegable}>📅</Text>
                  <Text style={[estilos.marcadorDesplegable, disponibilidad && { color: colors.textPrimary }]}>
                    {disponibilidad || 'Selecciona tu disponibilidad'}
                  </Text>
                </View>
                <Text style={estilos.flechaDesplegable}>▾</Text>
              </TouchableOpacity>
            </View>
          </View>

          {error ? (
            <Text style={extra.error}>{error}</Text>
          ) : null}
          {error.includes('habilidad') ? (
            <Button
              title="Registrar una habilidad"
              variant="outline"
              style={{ marginBottom: spacing.md }}
              onPress={() => router.push('/agregar-habilidad')}
            />
          ) : null}

          <Button
            title="Publicar servicio"
            icon={<Text style={estilos.iconoEnviar}>✈️</Text>}
            style={estilos.botonPublicar}
            onPress={publicar}
          />

          <Text style={extra.tituloSeccion}>Mis servicios publicados ({misServicios.length})</Text>
          {misServicios.length === 0 ? (
            <Text style={extra.vacio}>Todavía no publicas servicios.</Text>
          ) : null}
          {misServicios.map((s) => (
            <View key={s.id} style={extra.tarjeta}>
              <CategoryIcon type={s.tipo} size={42} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={extra.titulo}>{s.titulo}</Text>
                <Text style={extra.meta}>
                  {s.categoria} · {fechaCorta(s.fecha_publicacion)}
                  {s.disponibilidad ? ` · ${s.disponibilidad}` : ''}
                </Text>
                <View style={[extra.estado, s.estado === 'Pausado' && extra.estadoPausado]}>
                  <Text style={[extra.textoEstado, s.estado === 'Pausado' && extra.textoPausado]}>{s.estado}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={extra.menu}
                onPress={() => {
                  setServicioMenu(s);
                  setSelector('servicio');
                }}
              >
                <Text style={extra.menuTexto}>⋮</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>

      <SelectModal
        visible={selector === 'categoria'}
        titulo="Categoría del servicio"
        subtitulo="Solo puedes publicar en categorías donde tengas una habilidad"
        opciones={categorias.map((c) => ({
          valor: c.id,
          etiqueta: c.nombre,
          icono: opcionPorTipo(c.tipo).emoji,
          descripcion: categoriasConHabilidad.has(c.id) ? 'Tienes habilidades en esta categoría' : 'Sin habilidad registrada',
        }))}
        seleccionado={categoriaId}
        onSelect={setCategoriaId}
        onClose={() => setSelector(null)}
      />
      <SelectModal
        visible={selector === 'disponibilidad'}
        titulo="Disponibilidad"
        opciones={[
          { valor: null, etiqueta: 'Sin especificar' },
          ...DISPONIBILIDADES.map((d) => ({ valor: d, etiqueta: d })),
        ]}
        seleccionado={disponibilidad}
        onSelect={setDisponibilidad}
        onClose={() => setSelector(null)}
      />
      <SelectModal
        visible={selector === 'servicio'}
        titulo={servicioMenu?.titulo || ''}
        subtitulo={servicioMenu?.estado}
        opciones={[
          servicioMenu?.estado === 'Pausado'
            ? { valor: 'reanudar', etiqueta: 'Reanudar servicio', icono: '▶️' }
            : { valor: 'pausar', etiqueta: 'Pausar servicio', icono: '⏸️', descripcion: 'Deja de mostrarse a los demás' },
          { valor: 'eliminar', etiqueta: 'Eliminar servicio', icono: '🗑️', destructiva: true },
        ]}
        onSelect={(v) => setTimeout(() => accionServicio(v), 350)}
        onClose={() => setSelector(null)}
      />
    </View>
  );
}

const extra = StyleSheet.create({
  error: {
    color: colors.dangerText,
    backgroundColor: colors.dangerBg,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 13,
  },
  tituloSeccion: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
  },
  vacio: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.sm,
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  titulo: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  meta: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  estado: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentGreenBg,
    borderRadius: borderRadius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 6,
  },
  estadoPausado: {
    backgroundColor: colors.accentYellowBg,
  },
  textoEstado: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065F46',
  },
  textoPausado: {
    color: '#92400E',
  },
  menu: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTexto: {
    fontSize: 20,
    color: colors.textSecondary,
  },
});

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
  iconoDesplegable: {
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
  botonPublicar: {
    marginBottom: spacing.lg,
  },
  iconoEnviar: {
    fontSize: 16,
    marginRight: 6,
    color: colors.white,
  },
});
