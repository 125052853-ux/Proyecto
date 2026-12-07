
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
import { registrarParticipante } from '../services/auth';
import { avisar } from '../utils/dialogos';

export default function RegistrarScreen() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [aceptoTerminos, setAceptoTerminos] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const crearCuenta = async () => {
    setError('');
    setEnviando(true);

    try {
      await registrarParticipante({
        nombre,
        correo,
        telefono,
        contrasena,
        confirmar,
        aceptoTerminos,
      });

      avisar(
        'Cuenta creada',
        'Tu cuenta se registró correctamente y recibiste 5 créditos de bienvenida. Inicia sesión para continuar.',
        () => router.replace('/')
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={globalStyles.screenContainer}>
      <View style={estilos.cabecera}>
        <View style={estilos.insigniaLogo}>
          <View style={estilos.circuloIconoReloj}>
            <Text style={estilos.emojiReloj}>🕒</Text>
          </View>
        </View>

        <Text style={estilos.tituloApp}>
          Banco de Tiempo y Talento
        </Text>

        <Text style={estilos.subtituloApp}>
          Intercambia habilidades, comparte tiempo
        </Text>
      </View>

      <View style={globalStyles.bodyContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={globalStyles.scrollContent}
        >
          <Text style={estilos.titulo}>Crear cuenta</Text>

          <Text style={estilos.subtitulo}>
            Regístrate para empezar a intercambiar
          </Text>

          <Input
            label="Nombre completo"
            placeholder="Nombre completo"
            icon={<Text style={estilos.icono}>👤</Text>}
            value={nombre}
            onChangeText={setNombre}
          />

          <Input
            label="Correo electrónico"
            placeholder="correo@ejemplo.com"
            icon={<Text style={estilos.icono}>✉️</Text>}
            keyboardType="email-address"
            value={correo}
            onChangeText={setCorreo}
          />

          <Input
            label="Teléfono"
            placeholder="+52 000 000 0000"
            icon={<Text style={estilos.icono}>📞</Text>}
            keyboardType="phone-pad"
            value={telefono}
            onChangeText={setTelefono}
          />

          <Input
            label="Contraseña"
            placeholder="Mínimo 8 caracteres"
            icon={<Text style={estilos.icono}>🔒</Text>}
            secureTextEntry={true}
            value={contrasena}
            onChangeText={setContrasena}
          />

          <Input
            label="Confirmar contraseña"
            placeholder="Repite tu contraseña"
            icon={<Text style={estilos.icono}>🔒</Text>}
            secureTextEntry={true}
            value={confirmar}
            onChangeText={setConfirmar}
          />

          <TouchableOpacity
            activeOpacity={0.7}
            style={estilos.filaTerminos}
            onPress={() => setAceptoTerminos((prev) => !prev)}
          >
            <View style={[estilos.casilla, aceptoTerminos && estilos.casillaActiva]}>
              {aceptoTerminos ? <Text style={estilos.marcaCasilla}>✓</Text> : null}
            </View>
            <Text style={estilos.textoTerminos}>
              Acepto los{' '}
              <Text
                style={estilos.enlaceTerminos}
                onPress={() =>
                  avisar(
                    'Términos y condiciones',
                    'Al registrarte en Banco de Tiempo y Talento te comprometes a usar la plataforma de forma respetuosa y honesta en el intercambio de horas y servicios.'
                  )
                }
              >
                términos y condiciones
              </Text>
            </Text>
          </TouchableOpacity>

          {error ? (
            <Text style={estilos.error}>
              {error}
            </Text>
          ) : null}

          <Button
            title={enviando ? 'Creando cuenta...' : 'Crear cuenta'}
            style={estilos.botonEnviar}
            disabled={enviando}
            onPress={crearCuenta}
          />

          <View style={estilos.filaPie}>
            <Text style={estilos.textoTieneCuenta}>
              ¿Ya tienes cuenta?
            </Text>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.replace('/')}
            >
              <Text style={estilos.enlaceIniciarSesion}>
                Iniciar sesión
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecera: {
    paddingTop: 44,
    paddingBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },

  insigniaLogo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.accentRed,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },

  circuloIconoReloj: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emojiReloj: {
    fontSize: 20,
    color: colors.white,
  },

  tituloApp: {
    color: colors.white,
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
  },

  subtituloApp: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: typography.fontSizes.xs,
    marginTop: 2,
  },

  titulo: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },

  subtitulo: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    marginTop: 2,
  },

  icono: {
    fontSize: 15,
  },

  filaTerminos: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },

  casilla: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  casillaActiva: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },

  marcaCasilla: {
    color: colors.white,
    fontSize: 14,
    fontWeight: typography.fontWeights.bold,
  },

  textoTerminos: {
    flex: 1,
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },

  enlaceTerminos: {
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },

  error: {
    color: colors.dangerText,
    backgroundColor: colors.dangerBg,
    borderRadius: 8,
    padding: spacing.sm,
    marginBottom: spacing.md,
    fontSize: typography.fontSizes.sm,
  },

  botonEnviar: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },

  filaPie: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingBottom: spacing.lg,
  },

  textoTieneCuenta: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },

  enlaceIniciarSesion: {
    fontSize: typography.fontSizes.sm,
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
});
