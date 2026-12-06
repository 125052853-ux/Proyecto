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
import { verificarIdentidad, restablecerContrasena } from '../services/auth';
import { avisar } from '../utils/dialogos';

export default function OlvidoContrasenaScreen() {
  const [correo, setCorreo] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [telefono, setTelefono] = useState('');
  const [usuarioId, setUsuarioId] = useState(null);
  const [nueva, setNueva] = useState('');
  const [confirmarNueva, setConfirmarNueva] = useState('');
  const [error, setError] = useState('');

  // Paso 1: se valida la identidad con el correo y el teléfono registrados
  const verificar = async () => {
    setError('');
    try {
      const id = await verificarIdentidad(correo, telefono);
      setUsuarioId(id);
      setEnviado(true);
    } catch (e) {
      setError(e.message);
    }
  };

  // Paso 2: se guarda la nueva contraseña
  const guardar = async () => {
    setError('');
    try {
      await restablecerContrasena(usuarioId, nueva, confirmarNueva);
      avisar('Contraseña restablecida', 'Ya puedes iniciar sesión con tu nueva contraseña.', () => router.replace('/'));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <View style={globalStyles.screenContainer}>
      <View style={estilos.barraSuperior}>
        <TouchableOpacity
          style={estilos.botonVolver}
          activeOpacity={0.7}
          onPress={() => router.back()}
        >
          <Text style={estilos.flechaVolver}>←</Text>
        </TouchableOpacity>
        <View style={estilos.insigniaLogo}>
          <View style={estilos.circuloIconoReloj}>
            <Text style={estilos.emojiReloj}>🕒</Text>
          </View>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <View style={estilos.contenedorTitulo}>
        <Text style={estilos.tituloApp}>Banco de Tiempo y Talento</Text>
        <Text style={estilos.subtituloApp}>
          Intercambia habilidades, comparte tiempo
        </Text>
      </View>

      <View style={globalStyles.bodyContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={globalStyles.scrollContent}
        >
          <Text style={estilos.titulo}>Restablecer contraseña</Text>
          <Text style={estilos.subtitulo}>Recupera el acceso a tu cuenta</Text>

          <View style={estilos.cajaIlustracion}>
            <View style={estilos.circuloCandado}>
              <Text style={estilos.iconoCandado}>🔒</Text>
            </View>
            <Text style={estilos.encabezadoSeccion}>¿Olvidaste tu contraseña?</Text>
            <Text style={estilos.textoInfo}>
              {enviado
                ? 'Identidad verificada. Crea una nueva contraseña para tu cuenta.'
                : 'Ingresa el correo y el teléfono con los que te registraste para verificar tu identidad y crear una nueva contraseña.'}
            </Text>
          </View>

          {!enviado ? (
            <>
              <Input
                label="Correo electrónico"
                placeholder="correo@ejemplo.com"
                keyboardType="email-address"
                value={correo}
                onChangeText={setCorreo}
              />
              <Input
                label="Teléfono registrado"
                placeholder="+52 000 000 0000"
                keyboardType="phone-pad"
                value={telefono}
                onChangeText={setTelefono}
              />
            </>
          ) : (
            <>
              <Text style={estilos.confirmacion}>
                Cuenta encontrada: {correo.trim().toLowerCase()}
              </Text>
              <Input
                label="Nueva contraseña"
                placeholder="Mínimo 8 caracteres, letras y números"
                secureTextEntry
                value={nueva}
                onChangeText={setNueva}
              />
              <Input
                label="Confirmar contraseña"
                placeholder="Repite tu nueva contraseña"
                secureTextEntry
                value={confirmarNueva}
                onChangeText={setConfirmarNueva}
              />
            </>
          )}

          {error ? (
            <Text style={{ color: colors.dangerText, backgroundColor: colors.dangerBg, borderRadius: 8, padding: spacing.sm, marginBottom: spacing.md, fontSize: typography.fontSizes.sm }}>
              {error}
            </Text>
          ) : null}

          <Button
            title={enviado ? 'Guardar nueva contraseña' : 'Verificar identidad'}
            icon={<Text style={estilos.iconoEnviar}>{enviado ? '🔑' : '✈️'}</Text>}
            style={estilos.botonEnviar}
            onPress={enviado ? guardar : verificar}
          />

          <View style={estilos.filaPie}>
            <Text style={estilos.textoRecordado}>¿Ya la recordaste?</Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.replace('/')}
            >
              <Text style={estilos.textoVolverLogin}>Volver a iniciar sesión</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barraSuperior: {
    paddingTop: 44,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  botonVolver: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flechaVolver: {
    color: colors.white,
    fontSize: 24,
    fontWeight: 'bold',
  },
  insigniaLogo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.accentRed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circuloIconoReloj: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiReloj: {
    fontSize: 18,
    color: colors.white,
  },
  contenedorTitulo: {
    alignItems: 'center',
    paddingVertical: spacing.md,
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
  cajaIlustracion: {
    alignItems: 'center',
    marginVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  circuloCandado: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E8EDF9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  iconoCandado: {
    fontSize: 32,
  },
  encabezadoSeccion: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  textoInfo: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  confirmacion: {
    color: colors.accentGreen,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semiBold,
    marginBottom: spacing.sm,
  },
  iconoEnviar: {
    fontSize: 16,
    marginRight: 6,
  },
  botonEnviar: {
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  filaPie: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  textoRecordado: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  textoVolverLogin: {
    fontSize: typography.fontSizes.sm,
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
});
