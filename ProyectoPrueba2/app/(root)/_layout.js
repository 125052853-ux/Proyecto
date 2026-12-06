import { Tabs, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTema } from '../../context/useTema';
import { rutaInicio } from '../../services/usuarios';

export default function RootLayout() {
  const { usuario } = useAuth();
  const { tabBar } = useTema();
  if (!usuario) return <Redirect href="/" />;
  if (usuario.rol !== 'Root') return <Redirect href={rutaInicio(usuario)} />;

  return (
    <Tabs screenOptions={{ headerShown: false, ...tabBar }}>
      <Tabs.Screen
        name="administradores"
        options={{
          title: 'Admins',
          tabBarIcon: ({ color, size }) => <Ionicons name="shield-checkmark-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="usuarios"
        options={{
          title: 'Usuarios',
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="reportes"
        options={{
          title: 'Reportes',
          tabBarIcon: ({ color, size }) => <Ionicons name="document-text-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="categorias" options={{ title: 'Categorías', href: null }} />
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
