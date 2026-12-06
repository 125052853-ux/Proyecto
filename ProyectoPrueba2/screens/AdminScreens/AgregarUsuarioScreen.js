
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import Header from '../../components/Header';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { crearUsuario } from '../../services/usuarios';
import { avisar } from '../../utils/dialogos';

export default function AgregarUsuarioScreen() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [rol, setRol] = useState('Participante');
  const [error, setError] = useState('');
  const { usuario } = useAuth();

  const guardarUsuario = async () => {
    setError('');
    try {
      await crearUsuario(usuario, { nombre, correo, contrasena, rol });
      avisar(
        'Usuario registrado',
        rol === 'Participante'
          ? `${nombre.trim()} fue registrado y recibió sus créditos de bienvenida.`
          : `${nombre.trim()} fue registrado como ${rol}.`,
        () => router.back()
      );
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Agregar usuario"
        subtitle="Registra un nuevo usuario"
        showBack={true}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Información del usuario</Text>

            <Text style={styles.label}>Nombre completo</Text>
            <TextInput
              style={styles.input}
              placeholder="Ingresa el nombre"
              value={nombre}
              onChangeText={setNombre}
            />

            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
              style={styles.input}
              placeholder="ejemplo@correo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={correo}
              onChangeText={setCorreo}
            />

            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              style={styles.input}
              placeholder="Ingresa una contraseña"
              secureTextEntry
              value={contrasena}
              onChangeText={setContrasena}
            />

            <Text style={styles.label}>Tipo de usuario</Text>

            <View style={styles.rolesContainer}>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  rol === 'Participante' && styles.roleSelected,
                ]}
                onPress={() => setRol('Participante')}
              >
                <Text style={[
                  styles.roleText,
                  rol === 'Participante' && styles.roleTextSelected,
                ]}>
                  Participante
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleButton,
                  rol === 'Administrador' && styles.roleSelected,
                ]}
                onPress={() => setRol('Administrador')}
              >
                <Text style={[
                  styles.roleText,
                  rol === 'Administrador' && styles.roleTextSelected,
                ]}>
                  Administrador
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {usuario?.rol !== 'Root' && rol === 'Administrador' ? (
            <Text style={{ color: '#92400E', backgroundColor: '#FEF3C7', borderRadius: 8, padding: 10, marginBottom: 12, fontSize: 13 }}>
              Solo un usuario Root puede registrar administradores.
            </Text>
          ) : null}
          {error ? (
            <Text style={{ color: colors.dangerText, backgroundColor: colors.dangerBg, borderRadius: 8, padding: 10, marginBottom: 12, fontSize: 13 }}>
              {error}
            </Text>
          ) : null}

          <TouchableOpacity
            style={styles.saveButton}
            onPress={guardarUsuario}
          >
            <Text style={styles.saveButtonText}>Guardar usuario</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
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
    paddingBottom: 30,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  sectionTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 7,
    marginTop: spacing.md,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    color: colors.textPrimary,
    backgroundColor: '#FFFFFF',
  },
  rolesContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  roleButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  roleSelected: {
    backgroundColor: '#DCE6F8',
    borderColor: '#2563EB',
  },
  roleText: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.xs,
  },
  roleTextSelected: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: typography.fontSizes.md,
  },
});
