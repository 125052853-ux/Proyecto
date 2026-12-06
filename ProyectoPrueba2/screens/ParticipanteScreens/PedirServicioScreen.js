import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import Header from '../../components/Header';
import CategoryIcon from '../../components/CategoryIcon';
import { useAuth } from '../../context/AuthContext';
import { listarCategorias, listarServiciosDisponibles } from '../../services/catalogo';
import { idsServiciosFavoritos, alternarServicioFavorito } from '../../services/valoraciones';
import { estiloCategoria } from '../../utils/categorias';
import { nombreCorto } from '../../utils/formato';
import { avisar, confirmar } from '../../utils/dialogos';

export default function PedirServicioScreen() {
  const { usuarioId: filtroUsuario } = useLocalSearchParams();
  const { usuario, esInvitado, cerrarSesion } = useAuth();
  const [busqueda, setBusqueda] = useState('');
  const [catSel, setCatSel] = useState('Todas');
  const [chipsCategorias, setChipsCategorias] = useState([{ id: 'all', etiqueta: 'Todas' }]);
  const [servicios, setServicios] = useState([]);
  const [favoritos, setFavoritos] = useState(new Set());

  const cargar = useCallback(async () => {
    const cats = await listarCategorias();
    setChipsCategorias([{ id: 'all', etiqueta: 'Todas' }, ...cats.map((c) => ({ id: c.id, etiqueta: c.nombre }))]);
    setServicios(
      await listarServiciosDisponibles({
        excluirUsuarioId: usuario?.id || 0,
        usuarioId: filtroUsuario ? Number(filtroUsuario) : null,
      })
    );
    if (usuario?.id) setFavoritos(await idsServiciosFavoritos(usuario.id));
  }, [usuario, filtroUsuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const pedirCuenta = async () => {
    const ok = await confirmar('Necesitas una cuenta', 'Inicia sesión o regístrate para solicitar servicios.', 'Iniciar sesión');
    if (ok) {
      await cerrarSesion();
      router.replace('/');
    }
  };

  const solicitar = (servicio) => {
    if (esInvitado) return pedirCuenta();
    router.push(`/confirmar-servicio?servicioId=${servicio.id}`);
  };

  const alternarFavorito = async (servicio) => {
    if (esInvitado) return pedirCuenta();
    try {
      const ahora = await alternarServicioFavorito(usuario.id, servicio.id);
      const nuevo = new Set(favoritos);
      if (ahora) nuevo.add(servicio.id);
      else nuevo.delete(servicio.id);
      setFavoritos(nuevo);
    } catch (e) {
      avisar('Favoritos', e.message);
    }
  };

  const filtrados = servicios.filter((s) => {
    const okCat = catSel === 'Todas' || s.categoria === catSel;
    const texto = busqueda.toLowerCase();
    const okText =
      s.titulo.toLowerCase().includes(texto) ||
      s.descripcion.toLowerCase().includes(texto) ||
      s.autor.toLowerCase().includes(texto);
    return okCat && okText;
  });

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Solicitar servicios"
        subtitle={
          filtroUsuario && servicios[0]
            ? `Servicios de ${servicios[0].autor}`
            : 'Encuentra habilidades que te interesan'
        }
        showBack={true}
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
        >
          <View style={estilos.barraBusqueda}>
            <Text style={estilos.iconoBusqueda}>🔍</Text>
            <TextInput
              style={estilos.inputBusqueda}
              placeholder="Buscar servicios..."
              placeholderTextColor={colors.textMuted}
              value={busqueda}
              onChangeText={setBusqueda}
            />
          </View>

          <Text style={estilos.encabezadoSeccion}>Categoría</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={estilos.scrollChips}
          >
            {chipsCategorias.map((chip) => {
              const seleccionado = catSel === chip.etiqueta;
              return (
                <TouchableOpacity
                  key={chip.id}
                  style={[
                    estilos.chip,
                    seleccionado && estilos.chipSeleccionado,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => setCatSel(chip.etiqueta)}
                >
                  <Text
                    style={[
                      estilos.textoChip,
                      seleccionado && estilos.textoChipSeleccionado,
                    ]}
                  >
                    {chip.etiqueta}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {filtrados.length === 0 ? (
            <Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: spacing.xl }}>
              No hay servicios disponibles con esos filtros.
            </Text>
          ) : null}

          {filtrados.map((servicio) => {
            const est = estiloCategoria(servicio.tipo);
            const fav = favoritos.has(servicio.id);
            return (
              <View key={servicio.id} style={estilos.tarjetaServicio}>
                <View style={estilos.filaEncabezadoTarjeta}>
                  <CategoryIcon type={servicio.tipo} size={48} />
                  <View style={estilos.grupoTituloCategoria}>
                    <Text style={estilos.tituloServicio}>{servicio.titulo}</Text>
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
                        {servicio.categoria}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => alternarFavorito(servicio)} style={extra.corazon}>
                    <Text style={{ fontSize: 18 }}>{fav ? '❤️' : '🤍'}</Text>
                  </TouchableOpacity>
                </View>

                <Text style={estilos.textoDescripcion}>{servicio.descripcion}</Text>
                {servicio.disponibilidad ? (
                  <Text style={extra.disponibilidad}>📅 {servicio.disponibilidad}</Text>
                ) : null}

                <View style={estilos.filaPieTarjeta}>
                  <View style={estilos.grupoAutor}>
                    <View style={estilos.avatarAutor}>
                      <Text style={{ fontSize: 13 }}>👤</Text>
                    </View>
                    <Text style={estilos.nombreAutor}>
                      {nombreCorto(servicio.autor)}
                      {servicio.resenas ? `  ⭐ ${servicio.calificacion}` : ''}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={estilos.botonSolicitar}
                    activeOpacity={0.8}
                    onPress={() => solicitar(servicio)}
                  >
                    <Text style={estilos.textoBotonSolicitar}>Solicitar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const extra = StyleSheet.create({
  corazon: {
    paddingLeft: spacing.sm,
    paddingVertical: 4,
  },
  disponibilidad: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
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
  barraBusqueda: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 48,
    marginBottom: spacing.md,
  },
  iconoBusqueda: {
    fontSize: 16,
    color: colors.textMuted,
    marginRight: 8,
  },
  inputBusqueda: {
    flex: 1,
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
  },
  encabezadoSeccion: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  scrollChips: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipSeleccionado: {
    backgroundColor: '#DCE6F8',
    borderColor: '#B8CDF0',
  },
  textoChip: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  textoChipSeleccionado: {
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
  tarjetaServicio: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  filaEncabezadoTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  grupoTituloCategoria: {
    flex: 1,
    marginLeft: spacing.md,
  },
  tituloServicio: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  etiquetaCategoria: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    marginTop: 4,
  },
  textoEtiquetaCategoria: {
    fontSize: 10,
    fontWeight: typography.fontWeights.semiBold,
  },
  textoDescripcion: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginVertical: spacing.md,
    lineHeight: 16,
  },
  filaPieTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  grupoAutor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarAutor: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  nombreAutor: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  botonSolicitar: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
  },
  textoBotonSolicitar: {
    color: colors.white,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
  },
});
