import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import Header from '../../components/Header';
import CategoryIcon from '../../components/CategoryIcon';
import SelectModal from '../../components/SelectModal';
import { useAuth } from '../../context/AuthContext';
import { listarCategorias, eliminarCategoria } from '../../services/catalogo';
import { rutaPerfil } from '../../services/usuarios';
import { estiloCategoria } from '../../utils/categorias';
import { confirmar, ejecutar } from '../../utils/dialogos';

export default function AdminCategoriasScreen() {
  const { usuario } = useAuth();
  const [busqueda, setBusqueda] = useState('');
  const [categories, setCategories] = useState([]);
  const [menuCat, setMenuCat] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);

  const cargar = useCallback(async () => {
    setCategories(await listarCategorias());
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const totalHabilidades = categories.reduce((a, c) => a + c.total_habilidades, 0);

  const filtradas = categories.filter(
    (c) =>
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.descripcion.toLowerCase().includes(busqueda.toLowerCase())
  );

  const accion = async (valor) => {
    const cat = menuCat;
    if (!cat) return;
    if (valor === 'editar') router.push(`/editar-categoria?id=${cat.id}`);
    if (valor === 'eliminar') {
      const ok = await confirmar('Eliminar categoría', `¿Eliminar la categoría "${cat.nombre}"?`, 'Eliminar', true);
      if (!ok) return;
      const r = await ejecutar(() => eliminarCategoria(usuario, cat.id), 'Categoría eliminada.');
      if (r.ok) cargar();
    }
  };

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Categorías"
        subtitle="Gestiona las categorías del sistema"
        showBack={usuario?.rol === 'Root'}
        rightComponent={
          <TouchableOpacity
            style={globalStyles.adminProfilePill}
            onPress={() => router.push(rutaPerfil(usuario))}
          >
            <Text style={{ marginRight: 4 }}>👤</Text>
            <Text style={globalStyles.adminProfileText}>{usuario?.rol} ▾</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={globalStyles.statsRow}>
            <View style={[globalStyles.statCard, globalStyles.statCardBlue]}>
              <Text style={{ fontSize: 24, marginBottom: 2 }}>📁</Text>
              <Text style={globalStyles.statNumber}>{categories.length}</Text>
              <Text style={globalStyles.statLabel}>Categorías registradas</Text>
            </View>

            <View style={[globalStyles.statCard, globalStyles.statCardGreen]}>
              <Text style={{ fontSize: 24, marginBottom: 2 }}>🧑</Text>
              <Text style={globalStyles.statNumber}>{totalHabilidades}</Text>
              <Text style={globalStyles.statLabel}>Habilidades en total</Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar categoría..."
                placeholderTextColor={colors.textMuted}
                value={busqueda}
                onChangeText={setBusqueda}
              />
            </View>

            <TouchableOpacity
              style={styles.addCategoryButton}
              activeOpacity={0.8}
              onPress={() => router.push('/agregar-categoria')}
            >
              <Text style={styles.addCategoryPlus}>＋</Text>
              <Text style={styles.addCategoryText}>Agregar categoría</Text>
            </TouchableOpacity>
          </View>

          {filtradas.length === 0 ? (
            <Text style={{ textAlign: 'center', color: colors.textSecondary, marginVertical: spacing.xl }}>
              No se encontraron categorías.
            </Text>
          ) : null}

          {filtradas.map((cat) => {
            const est = estiloCategoria(cat.tipo);
            return (
              <TouchableOpacity
                key={cat.id}
                style={styles.categoryCard}
                activeOpacity={0.85}
                onPress={() => router.push(`/editar-categoria?id=${cat.id}`)}
              >
                <CategoryIcon type={cat.tipo} size={48} />

                <View style={styles.categoryInfo}>
                  <View style={styles.categoryTitleRow}>
                    <Text style={styles.categoryName}>{cat.nombre}</Text>
                    <View style={[styles.skillsBadge, { backgroundColor: est.pillBg }]}>
                      <Text style={[styles.skillsBadgeText, { color: est.pillColor }]}>
                        {cat.total_habilidades} {cat.total_habilidades === 1 ? 'habilidad' : 'habilidades'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.categoryDesc}>{cat.descripcion}</Text>
                </View>

                <TouchableOpacity
                  style={styles.dotsButton}
                  onPress={() => {
                    setMenuCat(cat);
                    setMenuVisible(true);
                  }}
                >
                  <Text style={styles.dotsText}>⋮</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <SelectModal
        visible={menuVisible}
        titulo={menuCat?.nombre || ''}
        subtitulo={menuCat ? `${menuCat.total_habilidades} habilidades · ${menuCat.total_servicios} servicios` : ''}
        opciones={[
          { valor: 'editar', etiqueta: 'Editar categoría', icono: '✏️' },
          { valor: 'eliminar', etiqueta: 'Eliminar categoría', icono: '🗑️', destructiva: true },
        ]}
        onSelect={(v) => setTimeout(() => accion(v), 350)}
        onClose={() => setMenuVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2F6',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
  },
  addCategoryButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: borderRadius.md,
  },
  addCategoryPlus: {
    color: colors.white,
    fontSize: 16,
    marginRight: 4,
    fontWeight: 'bold',
  },
  addCategoryText: {
    color: colors.white,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semiBold,
  },
  categoryCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryInfo: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.xs,
  },
  categoryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryName: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  skillsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  skillsBadgeText: {
    fontSize: 11,
    fontWeight: typography.fontWeights.semiBold,
  },
  categoryDesc: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  dotsButton: {
    padding: 4,
  },
  dotsText: {
    fontSize: 18,
    color: colors.textSecondary,
    fontWeight: 'bold',
  },
});
