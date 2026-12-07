
import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { initDatabase } from '../database/db';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { useTema } from '../context/useTema';
import { colors } from '../styles/theme';

function Cargando({ error }) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Text style={{ fontSize: 40, marginBottom: 12 }}>🕒</Text>

      {error ? (
        <Text
          style={{
            color: colors.white,
            textAlign: 'center',
          }}
        >
          No se pudo abrir la base de datos: {error}
        </Text>
      ) : (
        <ActivityIndicator color={colors.white} />
      )}
    </View>
  );
}

function Navegacion() {
  const { cargando } = useAuth();
  const { oscuro } = useTema();
  const insets = useSafeAreaInsets();

  if (cargando) {
    return <Cargando />;
  }

  const fondo = oscuro ? '#0F172A' : colors.primary;

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top,
        backgroundColor: fondo,
      }}
    >
      <StatusBar style="light" backgroundColor={fondo} />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: fondo,
          },
        }}
      />
    </View>
  );
}

export default function Layout() {
  const [lista, setLista] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    initDatabase()
      .then(() => {
        setLista(true);
      })
      .catch((e) => {
        setError(e?.message || String(e));
      });
  }, []);

  return (
    <SafeAreaProvider>
      {!lista ? (
        <Cargando error={error} />
      ) : (
        <AuthProvider>
          <Navegacion />
        </AuthProvider>
      )}
    </SafeAreaProvider>
  );
}
