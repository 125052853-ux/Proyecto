
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { puede, rutaInicio } from '../services/usuarios';
import { colors, spacing, typography } from '../styles/theme';
import Button from './Button';

export default function Protegida({ roles, permiso, children }) {
  const { usuario } = useAuth();
  if (!usuario) return <Redirect href="/" />;
  if (roles && !roles.includes(usuario.rol)) {
    if (usuario.invitado) return <AccesoRestringido invitado />;
    return <Redirect href={rutaInicio(usuario)} />;
  }
  if (permiso && !puede(usuario, permiso)) return <AccesoRestringido />;
  return children;
}

export function AccesoRestringido({ invitado = false }) {
  const { cerrarSesion } = useAuth();
  return (
    <View style={styles.contenedor}>
      <Text style={styles.icono}>{invitado ? '👤' : '🔒'}</Text>
      <Text style={styles.titulo}>{invitado ? 'Inicia sesión para continuar' : 'Acceso restringido'}</Text>
      <Text style={styles.texto}>
        {invitado
          ? 'Como invitado solo puedes explorar los servicios y cursos. Crea una cuenta o inicia sesión para usar esta sección.'
          : 'Tu cuenta no tiene permiso para esta sección. Solicita el permiso a un usuario Root.'}
      </Text>
      {invitado ? (
        <Button
          title="Iniciar sesión"
          style={{ alignSelf: 'stretch' }}
          onPress={async () => {
            await cerrarSesion();
            router.replace('/');
          }}
        />
      ) : (
        <Button
          title="Volver"
          variant="secondary"
          style={{ alignSelf: 'stretch' }}
          onPress={() => (router.canGoBack() ? router.back() : null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxxl,
  },
  icono: {
    fontSize: 44,
    marginBottom: spacing.md,
  },
  titulo: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  texto: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
});
