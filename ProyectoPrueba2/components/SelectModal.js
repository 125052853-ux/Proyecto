
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ModalBase from './ModalBase';
import { colors, spacing, borderRadius, typography } from '../styles/theme';

export default function SelectModal({ visible, titulo, subtitulo, opciones = [], seleccionado, onSelect, onClose, vacio }) {
  return (
    <ModalBase visible={visible} titulo={titulo} subtitulo={subtitulo} onClose={onClose}>
      {opciones.length === 0 ? (
        <Text style={styles.vacio}>{vacio || 'No hay opciones disponibles.'}</Text>
      ) : (
        opciones.map((op) => {
          const activo = seleccionado !== undefined && seleccionado === op.valor;
          return (
            <TouchableOpacity
              key={String(op.valor)}
              style={[styles.opcion, activo && styles.opcionActiva, op.deshabilitada && { opacity: 0.45 }]}
              activeOpacity={0.75}
              disabled={op.deshabilitada}
              onPress={() => {
                onClose && onClose();
                onSelect && onSelect(op.valor, op);
              }}
            >
              {op.icono ? <Text style={styles.icono}>{op.icono}</Text> : null}
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.etiqueta,
                    activo && styles.etiquetaActiva,
                    op.destructiva && { color: colors.dangerText },
                  ]}
                >
                  {op.etiqueta}
                </Text>
                {op.descripcion ? <Text style={styles.descripcion}>{op.descripcion}</Text> : null}
              </View>
              {activo ? <Text style={styles.check}>✓</Text> : null}
            </TouchableOpacity>
          );
        })
      )}
    </ModalBase>
  );
}

const styles = StyleSheet.create({
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 13,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  opcionActiva: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  icono: {
    fontSize: 18,
    marginRight: spacing.sm,
  },
  etiqueta: {
    fontSize: typography.fontSizes.md,
    color: colors.textPrimary,
    fontWeight: typography.fontWeights.medium,
  },
  etiquetaActiva: {
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
  descripcion: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  check: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 16,
  },
  vacio: {
    textAlign: 'center',
    color: colors.textSecondary,
    paddingVertical: spacing.xl,
  },
});
