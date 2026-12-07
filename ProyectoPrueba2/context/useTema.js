import { useColorScheme } from 'react-native';
import { useAuth } from './AuthContext';
import { colors } from '../styles/theme';

/**
 * Hook de tema para determinar si el modo oscuro está activo y proveer estilos de la barra de pestañas.
 */
export function useTema() {
  const { usuario } = useAuth();
  const sistema = useColorScheme();
  const pref = usuario?.tema || 'sistema';
  const oscuro = pref === 'oscuro' || (pref === 'sistema' && sistema === 'dark');

  const tabBar = {
    tabBarActiveTintColor: oscuro ? '#FFFFFF' : colors.primary,
    tabBarInactiveTintColor: oscuro ? '#94A3B8' : colors.textSecondary,
    tabBarStyle: {
      backgroundColor: oscuro ? '#0F172A' : colors.white,
      borderTopColor: oscuro ? '#1E293B' : colors.border,
    },
  };

  return { oscuro, tabBar };
}
