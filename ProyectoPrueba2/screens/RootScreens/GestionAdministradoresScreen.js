import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import Button from '../../components/Button';
import StatCard from '../../components/StatCard';
import Input from '../../components/Input';
import Card from '../../components/Card';
import { colors } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';
import { listarAdministradores, eliminarUsuario } from '../../services/usuarios';
import { iniciales, ultimoAcceso } from '../../utils/formato';
import { confirmar, ejecutar } from '../../utils/dialogos';

const PALETA = [
  { color: '#E3E9FA', colorTexto: '#1D3B8B' },
  { color: '#EAE7FC', colorTexto: '#5145CD' },
  { color: '#DFF5E9', colorTexto: '#16864D' },
  { color: '#FFF0DE', colorTexto: '#C76B00' },
];

export default function GestionAdministradoresScreen() {
  const { usuario } = useAuth();
  const [busqueda, setBusqueda] = useState('');
  const [listaAdmins, setListaAdmins] = useState([]);

  const cargar = useCallback(async () => {
    const lista = await listarAdministradores();
    setListaAdmins(
      lista.map((a) => ({
        ...a,
        ...PALETA[a.id % PALETA.length],
        iniciales: iniciales(a.nombre),
        acceso: ultimoAcceso(a.ultimo_acceso),
      }))
    );
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const eliminar = async (admin) => {
    const ok = await confirmar(
      'Eliminar administrador',
      `¿Eliminar la cuenta de ${admin.nombre} (${admin.rol})?`,
      'Eliminar',
      true
    );
    if (!ok) return;
    const r = await ejecutar(() => eliminarUsuario(usuario, admin.id), 'Administrador eliminado.');
    if (r.ok) cargar();
  };

  const filtrados = listaAdmins.filter(
    (a) =>
      a.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      a.correo.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />

      <Header
        title="Gestión de administradores"
        subtitle="Controla quién administra la plataforma"
        showBack={true}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Button
            title="Agregar administrador"
            icon={<Ionicons name="add" size={19} color="#FFFFFF" />}
            style={styles.addButton}
            onPress={() => router.push('/agregar-administrador')}
          />

          <View style={styles.statsContainer}>
            <StatCard
              number={String(listaAdmins.length)}
              label="Administradores"
              variant="blue"
              style={styles.stat}
            />
            <StatCard
              number={String(listaAdmins.filter((a) => a.activo).length)}
              label="Activos ahora"
              variant="green"
              style={styles.stat}
            />
            <StatCard number="3" label="Roles" style={styles.statPurple} />
          </View>

          <View style={styles.searchContainer}>
            <Input
              placeholder="Buscar administrador..."
              value={busqueda}
              onChangeText={setBusqueda}
              autoCapitalize="none"
              icon={<Ionicons name="search-outline" size={17} color="#94A3B8" />}
              style={styles.searchInput}
            />
          </View>

          {filtrados.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#64748B', marginVertical: 20 }}>
              No se encontraron administradores.
            </Text>
          ) : null}

          {filtrados.map((admin) => (
            <Card key={admin.id} style={styles.adminCard}>
              <View style={styles.adminHeader}>
                <View style={[styles.avatar, { backgroundColor: admin.color }]}>
                  <Text style={[styles.avatarText, { color: admin.colorTexto }]}>
                    {admin.iniciales}
                  </Text>
                </View>

                <View style={styles.adminInfo}>
                  <View style={styles.nameContainer}>
                    <Text style={styles.adminName} numberOfLines={1}>
                      {admin.nombre}
                      {admin.id === usuario?.id ? ' (tú)' : ''}
                    </Text>

                    <View
                      style={[
                        styles.roleBadge,
                        admin.rol === 'Root'
                          ? styles.superAdminBadge
                          : admin.rol === 'Administrador'
                          ? styles.moderatorBadge
                          : styles.supportBadge,
                      ]}
                    >
                      <Text style={[styles.roleText, { color: admin.colorTexto }]}>
                        {admin.rol}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.email}>{admin.correo}</Text>
                </View>

                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => router.push(`/agregar-administrador?id=${admin.id}`)}
                  >
                    <Ionicons name="pencil" size={17} color="#374151" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => eliminar(admin)}
                  >
                    <Ionicons name="trash" size={17} color="#E11D48" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.adminFooter}>
                <View style={styles.accessContainer}>
                  <Ionicons name="time-outline" size={13} color="#64748B" />
                  <Text style={styles.accessText}>Último acceso: {admin.acceso}</Text>
                </View>

                <View style={styles.statusContainer}>
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: admin.activo ? '#22A06B' : '#CBD5E1' },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: admin.activo ? '#16864D' : '#94A3B8' },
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
    </View>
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
  addButton: {
    height: 43,
    borderRadius: 9,
    marginBottom: 11,
    elevation: 0,
    shadowOpacity: 0,
  },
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 5,
  },
  actionButton: {
    padding: 3,
  },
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
});
