import { Stack, Redirect } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { rutaInicio } from '../../services/usuarios';

export default function AdminLayout() {
  const { usuario } = useAuth();
  if (!usuario) return <Redirect href="/" />;
  if (usuario.rol !== 'Administrador') return <Redirect href={rutaInicio(usuario)} />;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="agregarUsuario" />
    </Stack>
  );
}
