import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../context/AuthContext';
import { useTema } from '../../../context/useTema';
import { puede } from '../../../services/usuarios';

export default function AdministradorTabsLayout() {
  const { usuario } = useAuth();
  const { tabBar } = useTema();
  // Las pestañas se muestran según los permisos asignados por el usuario Root
  const sinPermiso = (permiso) => (puede(usuario, permiso) ? {} : { href: null });

  return (
    <Tabs screenOptions={{ headerShown: false, ...tabBar }}>
      <Tabs.Screen
        name="usuarios"
        options={{
          title: 'Usuarios',
          ...sinPermiso('usuarios'),
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="categorias"
        options={{
          title: 'Categorías',
          ...sinPermiso('categorias'),
          tabBarIcon: ({ color, size }) => <Ionicons name="folder-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="reportes"
        options={{
          title: 'Reportes',
          ...sinPermiso('reportes'),
          tabBarIcon: ({ color, size }) => <Ionicons name="document-text-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
