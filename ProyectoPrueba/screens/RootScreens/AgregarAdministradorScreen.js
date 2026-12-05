import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { colors } from '../../styles/theme';

export default function AgregarAdministradorScreen() {
  const [rol, setRol] = useState('Moderador');
  const [activo, setActivo] = useState(true);

  const [permisos, setPermisos] = useState({
    usuarios: true,
    categorias: true,
    reportes: true,
    administradores: false,
  });

  const cambiarPermiso = (permiso) => {
    setPermisos({
      ...permisos,
      [permiso]: !permisos[permiso],
    });
  };

  const Campo = ({ titulo, placeholder, icono, secureTextEntry }) => (
    <View style={styles.campo}>
      <Text style={styles.label}>{titulo}</Text>

      <View style={styles.inputContainer}>
        <Ionicons name={icono} size={15} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          secureTextEntry={secureTextEntry}
        />
      </View>
    </View>
  );

  const Permiso = ({ titulo, permiso }) => (
    <TouchableOpacity
      style={styles.permiso}
      onPress={() => cambiarPermiso(permiso)}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.checkbox,
          permisos[permiso] && styles.checkboxActivo,
        ]}
      >
        {permisos[permiso] && (
          <Ionicons name="checkmark" size={13} color="#FFFFFF" />
        )}
      </View>

      <Text style={styles.textoPermiso}>{titulo}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={21} color="#FFFFFF" />
        </TouchableOpacity>

        <View>
          <Text style={styles.headerTitle}>Agregar administrador</Text>
          <Text style={styles.headerSubtitle}>
            Registra un nuevo administrador
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.formCard}>
          <Campo
            titulo="Nombre completo"
            placeholder="Ej. Antonio Ramirez"
            icono="person"
          />

          <Campo
            titulo="Correo electrónico"
            placeholder="correo@upq.edu.mx"
            icono="mail"
          />

          <Campo
            titulo="Contraseña"
            placeholder="Mínimo 8 caracteres"
            icono="lock-closed"
            secureTextEntry
          />

          <View style={styles.seccion}>
            <Text style={styles.label}>Rol</Text>

            <View style={styles.rolesContainer}>
              {['Root', 'Administrador', 'Participante'].map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => setRol(item)}
                  style={[
                    styles.rolButton,
                    rol === item && styles.rolActivo,
                  ]}
                >
                  <Text
                    style={[
                      styles.rolTexto,
                      rol === item && styles.rolTextoActivo,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

         
        </Card>

        <View style={styles.botonesContainer}>
          <Button
            title="Cancelar"
            variant="secondary"
            style={styles.botonCancelar}
            textStyle={styles.botonTexto}
            onPress={() => router.back()}
          />

          <Button
            title="Guardar administrador"
            icon={<Ionicons name="checkmark" size={16} color="#FFFFFF" />}
            style={styles.botonGuardar}
            textStyle={styles.botonTextoBlanco}
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  header: {
    height: 58,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  backButton: {
    marginRight: 10,
    padding: 3,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#D5DDF0',
    fontSize: 9,
    marginTop: 2,
  },
  body: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  scrollContent: {
    paddingHorizontal: 10,
    paddingTop: 11,
    paddingBottom: 12,
  },
  formCard: {
    padding: 9,
    marginBottom: 9,
    borderRadius: 11,
    elevation: 0,
    shadowOpacity: 0,
    borderWidth: 0,
  },
  campo: {
    marginBottom: 9,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  inputContainer: {
    height: 34,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
  },
  input: {
    flex: 1,
    fontSize: 9,
    marginLeft: 8,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  seccion: {
    marginBottom: 9,
  },
  rolesContainer: {
    flexDirection: 'row',
    gap: 5,
  },
  rolButton: {
    flex: 1,
    height: 27,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rolActivo: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  rolTexto: {
    fontSize: 9,
    fontWeight: '600',
    color: '#334155',
  },
  rolTextoActivo: {
    color: '#FFFFFF',
  },
  permiso: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 7,
  },
  checkbox: {
    width: 13,
    height: 13,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  checkboxActivo: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  textoPermiso: {
    fontSize: 9,
    color: '#334155',
  },
  cuentaContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cuentaTitulo: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cuentaSubtitulo: {
    fontSize: 8,
    color: colors.textSecondary,
  },
  botonesContainer: {
    flexDirection: 'row',
    gap: 7,
  },
  botonCancelar: {
    flex: 1,
    height: 28,
    paddingHorizontal: 3,
    borderRadius: 6,
  },
  botonGuardar: {
    flex: 1.35,
    height: 28,
    paddingHorizontal: 3,
    borderRadius: 6,
  },
  botonTexto: {
    fontSize: 9,
  },
  botonTextoBlanco: {
    fontSize: 9,
  },
});
