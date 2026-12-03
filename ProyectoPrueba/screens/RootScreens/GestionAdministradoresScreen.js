
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import Header from '../../components/Header';
import Button from '../../components/Button';
import StatCard from '../../components/StatCard';
import Input from '../../components/Input';
import Card from '../../components/Card';

import { colors, spacing, borderRadius } from '../../styles/theme';

const administradores = [
  {
    id: 1,
    nombre: 'Aaron Cuenca',
    correo: 'aaron.c@upq.edu.mx',
    rol: 'Super admin',
    iniciales: 'AC',
    color: '#E3E9FA',
    colorTexto: '#1D3B8B',
    acceso: 'hoy, 9:12',
    activo: true,
  },
  {
    id: 2,
    nombre: 'Leonardo Suárez',
    correo: 'leonardo.s@upq.edu.mx',
    rol: 'Moderador',
    iniciales: 'LS',
    color: '#EAE7FC',
    colorTexto: '#5145CD',
    acceso: 'hoy, 8:40',
    activo: true,
  },
  {
    id: 3,
    nombre: 'Antonio Ramírez',
    correo: 'antonio.r@upq.edu.mx',
    rol: 'Soporte',
    iniciales: 'AR',
    color: '#DFF5E9',
    colorTexto: '#16864D',
    acceso: 'ayer, 18:05',
    activo: true,
  },
  {
    id: 4,
    nombre: 'Jorge Barrera',
    correo: 'jorge.b@upq.edu.mx',
    rol: 'Moderador',
    iniciales: 'JB',
    color: '#FFF0DE',
    colorTexto: '#C76B00',
    acceso: '28 nov 2026',
    activo: false,
  },
];

export default function GestionAdministradoresScreen() {

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      {/* ENCABEZADO */}
      <Header
        title="Gestión de administradores"
        subtitle="Controla quién administra la plataforma"
        showBack={true}
      />

      {/* CONTENIDO */}
      <View style={styles.body}>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* BOTÓN AGREGAR */}
          <Button
            title="Agregar administrador"
            icon={
              <Ionicons
                name="add"
                size={19}
                color="#FFFFFF"
              />
            }
            style={styles.addButton}
          />

          {/* ESTADÍSTICAS */}
          <View style={styles.statsContainer}>

            <StatCard
              number="4"
              label="Administradores"
              variant="blue"
              style={styles.stat}
            />

            <StatCard
              number="3"
              label="Activos ahora"
              variant="green"
              style={styles.stat}
            />

            <StatCard
              number="3"
              label="Roles"
              style={styles.statPurple}
            />

          </View>

          {/* BUSCADOR */}
          <View style={styles.searchContainer}>
            <Input
              placeholder="Buscar administrador..."
              icon={
                <Ionicons
                  name="search-outline"
                  size={17}
                  color="#94A3B8"
                />
              }
              style={styles.searchInput}
            />
          </View>

          {/* LISTA DE ADMINISTRADORES */}
          {administradores.map((admin) => (

            <Card
              key={admin.id}
              style={styles.adminCard}
            >

              {/* INFORMACIÓN PRINCIPAL */}
              <View style={styles.adminHeader}>

                <View
                  style={[
                    styles.avatar,
                    { backgroundColor: admin.color },
                  ]}
                >
                  <Text
                    style={[
                      styles.avatarText,
                      { color: admin.colorTexto },
                    ]}
                  >
                    {admin.iniciales}
                  </Text>
                </View>

                <View style={styles.adminInfo}>

                  <View style={styles.nameContainer}>
                    <Text
                      style={styles.adminName}
                      numberOfLines={1}
                    >
                      {admin.nombre}
                    </Text>

                    <View
                      style={[
                        styles.roleBadge,
                        admin.rol === 'Super admin'
                          ? styles.superAdminBadge
                          : admin.rol === 'Moderador'
                          ? styles.moderatorBadge
                          : styles.supportBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.roleText,
                          { color: admin.colorTexto },
                        ]}
                      >
                        {admin.rol}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.email}>
                    {admin.correo}
                  </Text>

                </View>

                {/* ACCIONES */}
                <View style={styles.actions}>

                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons
                      name="pencil"
                      size={17}
                      color="#374151"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons
                      name="trash"
                      size={17}
                      color="#E11D48"
                    />
                  </TouchableOpacity>

                </View>

              </View>

              {/* ÚLTIMO ACCESO */}
              <View style={styles.adminFooter}>

                <View style={styles.accessContainer}>
                  <Ionicons
                    name="time-outline"
                    size={13}
                    color="#64748B"
                  />

                  <Text style={styles.accessText}>
                    Último acceso: {admin.acceso}
                  </Text>
                </View>

                <View style={styles.statusContainer}>

                  <View
                    style={[
                      styles.statusDot,
                      {
                        backgroundColor: admin.activo
                          ? '#22A06B'
                          : '#CBD5E1',
                      },
                    ]}
                  />

                  <Text
                    style={[
                      styles.statusText,
                      {
                        color: admin.activo
                          ? '#16864D'
                          : '#94A3B8',
                      },
                    ]}
                  >
                    {admin.activo ? 'Activo' : 'Inactivo'}
                  </Text>

                </View>

              </View>

            </Card>

          ))}

        </ScrollView>
      </View>

      {/* NAVEGACIÓN INFERIOR */}
      <View style={styles.bottomNav}>

        {[
          { label: 'Panel', icon: 'stats-chart' },
          { label: 'Usuarios', icon: 'people' },
          { label: 'Admins', icon: 'shield-checkmark' },
          { label: 'Reportes', icon: 'document-text' },
          { label: 'Perfil', icon: 'person' },
        ].map((item) => {

          const active = item.label === 'Admins';

          return (
            <View key={item.label} style={styles.navItem}>

              {active && <View style={styles.navIndicator} />}

              <Ionicons
                name={active ? item.icon : `${item.icon}-outline`}
                size={19}
                color={active ? colors.primary : '#64748B'}
              />

              <Text
                style={[
                  styles.navText,
                  active && styles.navTextActive,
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

  body: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 15,
    paddingTop: 15,
  },

  scrollContent: {
    paddingBottom: 15,
  },

  // BOTÓN AGREGAR
  addButton: {
    height: 43,
    borderRadius: 9,
    marginBottom: 11,
    elevation: 0,
    shadowOpacity: 0,
  },

  // ESTADÍSTICAS
  statsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 11,
  },

  stat: {
    flex: 1,
    height: 51,
    padding: 9,
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginBottom: 0,
    borderRadius: 12,
  },

  statPurple: {
    flex: 1,
    height: 51,
    padding: 9,
    alignItems: 'flex-start',
    justifyContent: 'center',
    backgroundColor: '#EAE7FC',
    borderRadius: 12,
    marginBottom: 0,
  },

  // BUSCADOR
  searchContainer: {
    height: 39,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    marginBottom: 11,
    justifyContent: 'center',
  },

  searchInput: {
    marginBottom: 0,
  },

  // TARJETAS
  adminCard: {
    padding: 11,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 0,
    shadowOpacity: 0,
    borderWidth: 1,
    borderColor: '#E9EDF3',
  },

  adminHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 39,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  avatarText: {
    fontSize: 14,
    fontWeight: '700',
  },

  adminInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },

  adminName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  email: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 3,
  },

  // ROLES
  roleBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 20,
  },

  superAdminBadge: {
    backgroundColor: '#E0E7FF',
  },

  moderatorBadge: {
    backgroundColor: '#EAE7FC',
  },

  supportBadge: {
    backgroundColor: '#DFF5E9',
  },

  roleText: {
    fontSize: 8,
    fontWeight: '700',
  },

  // ACCIONES
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 5,
  },

  actionButton: {
    padding: 3,
  },

  // PIE DE TARJETA
  adminFooter: {
    borderTopWidth: 1,
    borderTopColor: '#EDF0F5',
    marginTop: 10,
    paddingTop: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  accessContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  accessText: {
    fontSize: 9,
    color: '#64748B',
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
  },

  statusText: {
    fontSize: 9,
    fontWeight: '600',
  },

  // NAVEGACIÓN
  bottomNav: {
    height: 64,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  navItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  navIndicator: {
    position: 'absolute',
    top: 0,
    width: 27,
    height: 3,
    backgroundColor: '#E11D48',
    borderRadius: 3,
  },

  navText: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 4,
  },

  navTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },

});
