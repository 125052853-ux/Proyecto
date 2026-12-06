import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router, Redirect } from 'expo-router';
import { globalStyles } from '../styles/globalStyles';
import { colors, spacing, typography } from '../styles/theme';
import Input from '../components/Input';
import Button from '../components/Button';
import ModalBase from '../components/ModalBase';
import { useAuth } from '../context/AuthContext';
import { rutaInicio } from '../services/usuarios';

export default function LoginScreen() {
  const { usuario, iniciarSesion, confirmarPin, cancelarPin, pendientePin, entrarComoInvitado } = useAuth();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [pin, setPin] = useState('');
  const [errorPin, setErrorPin] = useState('');

  if (usuario) return <Redirect href={rutaInicio(usuario)} />;

  const entrar = async () => {
    setError('');
    setEnviando(true);
    try {
      const r = await iniciarSesion(correo, contrasena, false);
      // Si no requiere PIN, el cambio de sesión redirige automáticamente a su inicio
      if (r.requierePin) {
        setPin('');
        setErrorPin('');
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  const entrarConPin = async () => {
    try {
      await confirmarPin(pin);
    } catch (e) {
      setErrorPin(e.message);
    }
  };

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
          keyboardShouldPersistTaps="handled"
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

          {error ? <Text style={extra.error}>{error}</Text> : null}

          <View style={styles.optionsRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/olvido')}
            >
              <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>
          </View>

          <Button
            title={enviando ? 'Ingresando...' : 'Iniciar sesión'}
            style={styles.loginButton}
            disabled={enviando}
            onPress={entrar}
          />

          <Button
            title="Continuar como invitado"
            variant="secondary"
            style={styles.secondaryBtn}
            onPress={async () => {
              await entrarComoInvitado();
            }}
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

      <ModalBase
        visible={pendientePin}
        titulo="Verificación en dos pasos"
        subtitulo="Ingresa tu PIN de seguridad"
        onClose={cancelarPin}
      >
        <Input
          label="PIN de seguridad"
          placeholder="4 a 6 dígitos"
          keyboardType="number-pad"
          secureTextEntry
          value={pin}
          onChangeText={setPin}
        />
        {errorPin ? <Text style={extra.error}>{errorPin}</Text> : null}
        <Button title="Verificar y entrar" onPress={entrarConPin} />
      </ModalBase>
    </View>
  );
}

const extra = StyleSheet.create({
  error: {
    color: colors.dangerText,
    backgroundColor: colors.dangerBg,
    borderRadius: 8,
    padding: spacing.sm,
    marginBottom: spacing.md,
    fontSize: typography.fontSizes.sm,
  },
});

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
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: spacing.xl,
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