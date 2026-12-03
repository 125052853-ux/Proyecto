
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

import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { colors, spacing, borderRadius } from '../../styles/theme';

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
      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      {/* ENCABEZADO */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <Ionicons name="arrow-back" size={21} color="#FFFFFF" />
        </TouchableOpacity>

        <View>
          <Text style={styles.headerTitle}>
            Agregar administrador
          </Text>
          <Text style={styles.headerSubtitle}>
            Registra un nuevo administrador
          </Text>
        </View>
      </View>

      {/* CONTENIDO */}
      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.formCard}>

          {/* CAMPOS */}
          <Campo
            titulo="Nombre completo"
            placeholder="Ej. Jorge Barrera"
            icono="person"
          />

          <Campo
            titulo="Correo electrónico"
            placeholder="correo@upq.edu.mx"
            icono="mail"
          />

          <Campo
            titulo="Contraseña temporal"
            placeholder="Mínimo 8 caracteres"
            icono="lock-closed"
            secureTextEntry
          />

          {/* ROLES */}
          <View style={styles.seccion}>
            <Text style={styles.label}>Rol</Text>

            <View style={styles.rolesContainer}>
              {['Super admin', 'Moderador', 'Soporte'].map((item) => (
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

          {/* PERMISOS */}
          <View style={styles.seccion}>
            <Text style={styles.label}>Permisos</Text>

            <Permiso
              titulo="Gestionar usuarios"
              permiso="usuarios"
            />

            <Permiso
              titulo="Gestionar categorías y habilidades"
              permiso="categorias"
            />

            <Permiso
              titulo="Ver y exportar reportes"
              permiso="reportes"
            />

            <Permiso
              titulo="Gestionar administradores"
              permiso="administradores"
            />
          </View>

          {/* CUENTA ACTIVA */}
          <View style={styles.cuentaContainer}>
            <View>
              <Text style={styles.cuentaTitulo}>
                Cuenta activa
              </Text>
              <Text style={styles.cuentaSubtitulo}>
                Puede iniciar sesión de inmediato
              </Text>
            </View>

            <Switch
              value={activo}
              onValueChange={setActivo}
              trackColor={{
                false: '#CBD5E1',
                true: colors.primary,
              }}
              thumbColor="#FFFFFF"
            />
          </View>

        </Card>

        {/* BOTONES */}
        <View style={styles.botonesContainer}>
          <Button
            title="Cancelar"
            variant="secondary"
            style={styles.botonCancelar}
            textStyle={styles.botonTexto}
          />

          <Button
            title="Guardar administrador"
            icon={
              <Ionicons
                name="checkmark"
                size={16}
                color="#FFFFFF"
              />
            }
            style={styles.botonGuardar}
            textStyle={styles.botonTextoBlanco}
          />
        </View>

      </ScrollView>

      {/* NAVEGACIÓN INFERIOR */}
      <View style={styles.bottomNav}>
        {[
          { label: 'Panel', icon: 'stats-chart-outline' },
          { label: 'Usuarios', icon: 'people-outline' },
          { label: 'Admins', icon: 'shield-checkmark-outline' },
          { label: 'Reportes', icon: 'document-text-outline' },
          { label: 'Perfil', icon: 'person-outline' },
        ].map((item) => {
          const seleccionado = item.label === 'Admins';

          return (
            <View key={item.label} style={styles.navItem}>
              {seleccionado && (
                <View style={styles.navIndicator} />
              )}

              <Ionicons
                name={item.icon}
                size={19}
                color={seleccionado ? colors.primary : '#64748B'}
              />

              <Text
                style={[
                  styles.navText,
                  seleccionado && styles.navTextActivo,
                ]}
              >
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },

  // ENCABEZADO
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

  // CUERPO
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

  // CAMPOS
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

  // ROLES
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

  // PERMISOS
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

  // CUENTA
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

  // BOTONES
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

  // NAVEGACIÓN
  bottomNav: {
    height: 58,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  navItem: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  navIndicator: {
    position: 'absolute',
    top: 0,
    width: 25,
    height: 2,
    backgroundColor: '#E11D48',
  },

  navText: {
    fontSize: 8,
    color: '#64748B',
    marginTop: 3,
  },

  navTextActivo: {
    color: colors.primary,
    fontWeight: '700',
  },

});
