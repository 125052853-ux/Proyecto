import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { globalStyles } from '../styles/globalStyles';
import { colors, spacing, typography } from '../styles/theme';
import Input from '../components/Input';
import Button from '../components/Button';

export default function LoginScreen() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [recordarme, setRecordarme] = useState(false);

  return (
    <View style={globalStyles.screenContainer}>
      {/* Cabecera institucional con Logo */}
      <View style={styles.heroSection}>
        <View style={styles.logoBadge}>
          <Text style={{ fontSize: 28 }}>🕒</Text>
        </View>
        <Text style={styles.appTitle}>Banco de Tiempo y Talento</Text>
        <Text style={styles.appSubtitle}>
          Intercambia habilidades, comparte tiempo
        </Text>
      </View>

      {/* Contenedor blanco con curva superior */}
      <View style={globalStyles.bodyContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={globalStyles.scrollContent}
        >
          <Text style={styles.loginTitle}>Iniciar sesión</Text>
          <Text style={styles.loginSubtitle}>
            Ingresa con tu cuenta para continuar
          </Text>

          <Input
            label="Correo electrónico"
            placeholder="correo@ejemplo.com"
            keyboardType="email-address"
            value={correo}
            onChangeText={setCorreo}
          />

          <Input
            label="Contraseña"
            placeholder="Ingresa tu contraseña"
            secureTextEntry={true}
            value={contrasena}
            onChangeText={setContrasena}
          />

          <View style={styles.optionsRow}>
            <TouchableOpacity
              style={styles.rememberRow}
              activeOpacity={0.7}
              onPress={() => setRecordarme(!recordarme)}
            >
              
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/olvido')}
            >
              <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>
          </View>

          <Button
            title="Iniciar sesión"
            style={styles.loginButton}
            onPress={() => router.replace('/(tabs)')}
          />

          <Button
            title="Continuar como invitado"
            variant="secondary"
            style={styles.secondaryBtn}
            onPress={() => router.replace('/(tabs)')}
          />

          <Button
            title="Entrar como administrador (prueba)"
            variant="outline"
            style={styles.secondaryBtn}
            onPress={() => router.replace('/(admin)')}
          />

          <Button
            title="Entrar como Root (prueba)"
            variant="outline"
            onPress={() => router.replace('/(root)')}
          />

          <View style={styles.footerRow}>
            <Text style={styles.noAccountText}>¿No tienes cuenta? </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/registro')}
            >
              <Text style={styles.createAccountLink}>Crear cuenta</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroSection: {
    paddingTop: 48,
    paddingBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  logoBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.white,
    borderWidth: 3.5,
    borderColor: colors.accentRed,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  appTitle: {
    color: colors.white,
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    textAlign: 'center',
  },
  appSubtitle: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: typography.fontSizes.xs,
    marginTop: 4,
    textAlign: 'center',
  },
  loginTitle: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  loginSubtitle: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    marginTop: 4,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginRight: 8,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxMark: {
    color: colors.white,
    fontSize: 11,
    fontWeight: 'bold',
  },
  rememberText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
  forgotText: {
    fontSize: typography.fontSizes.xs,
    color: colors.primary,
    fontWeight: typography.fontWeights.semiBold,
  },
  loginButton: {
    marginBottom: spacing.md,
  },
  secondaryBtn: {
    marginBottom: spacing.md,
  },
  footerRow: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xxl,
    gap: 4,
  },
  noAccountText: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  createAccountLink: {
    fontSize: typography.fontSizes.sm,
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
});
