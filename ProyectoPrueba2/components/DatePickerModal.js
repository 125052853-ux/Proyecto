
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import ModalBase from './ModalBase';
import Button from './Button';
import { colors, spacing, borderRadius, typography } from '../styles/theme';
import { aTextoFecha, parsearFecha, MESES_LARGOS } from '../utils/formato';

const DIAS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const HORAS = Array.from({ length: 15 }, (_, i) => i + 7); // 7:00 a 21:00
const MINUTOS = [0, 15, 30, 45];

export default function DatePickerModal({
  visible,
  titulo = 'Selecciona una fecha',
  valor,
  conHora = false,
  minimo, // 'YYYY-MM-DD'
  maximo,
  permitirAnio = false,
  onConfirm,
  onClose,
}) {
  const inicial = parsearFecha(valor) || new Date();
  const [mesVista, setMesVista] = useState(new Date(inicial.getFullYear(), inicial.getMonth(), 1));
  const [dia, setDia] = useState(inicial);
  const [hora, setHora] = useState(valor ? inicial.getHours() : 17);
  const [minuto, setMinuto] = useState(valor ? inicial.getMinutes() - (inicial.getMinutes() % 15) : 0);

  useEffect(() => {
    if (visible) {
      const d = parsearFecha(valor) || new Date();
      setMesVista(new Date(d.getFullYear(), d.getMonth(), 1));
      setDia(d);
      setHora(valor ? d.getHours() : 17);
      setMinuto(valor ? d.getMinutes() - (d.getMinutes() % 15) : 0);
    }
  }, [visible, valor]);

  const clave = (d) => aTextoFecha(d).slice(0, 10);
  const fueraDeRango = (d) => (minimo && clave(d) < minimo) || (maximo && clave(d) > maximo);

  const primerDia = mesVista.getDay();
  const diasMes = new Date(mesVista.getFullYear(), mesVista.getMonth() + 1, 0).getDate();
  const celdas = [];
  for (let i = 0; i < primerDia; i++) celdas.push(null);
  for (let d = 1; d <= diasMes; d++) celdas.push(new Date(mesVista.getFullYear(), mesVista.getMonth(), d));

  const moverMes = (delta) => setMesVista(new Date(mesVista.getFullYear(), mesVista.getMonth() + delta, 1));
  const moverAnio = (delta) => setMesVista(new Date(mesVista.getFullYear() + delta, mesVista.getMonth(), 1));

  const confirmar = () => {
    const f = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), conHora ? hora : 0, conHora ? minuto : 0, 0);
    onConfirm && onConfirm(aTextoFecha(f));
    onClose && onClose();
  };

  return (
    <ModalBase visible={visible} titulo={titulo} onClose={onClose}>
      <View style={styles.tarjeta}>
        <View style={styles.navegacion}>
          {permitirAnio ? (
            <TouchableOpacity style={styles.botonNav} onPress={() => moverAnio(-1)}>
              <Text style={styles.textoNav}>«</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={styles.botonNav} onPress={() => moverMes(-1)}>
            <Text style={styles.textoNav}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.mes}>
            {MESES_LARGOS[mesVista.getMonth()]} {mesVista.getFullYear()}
          </Text>
          <TouchableOpacity style={styles.botonNav} onPress={() => moverMes(1)}>
            <Text style={styles.textoNav}>›</Text>
          </TouchableOpacity>
          {permitirAnio ? (
            <TouchableOpacity style={styles.botonNav} onPress={() => moverAnio(1)}>
              <Text style={styles.textoNav}>»</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.semana}>
          {DIAS.map((d, i) => (
            <Text key={i} style={styles.diaSemana}>
              {d}
            </Text>
          ))}
        </View>

        <View style={styles.grid}>
          {celdas.map((d, i) => {
            if (!d) return <View key={`v${i}`} style={styles.celda} />;
            const sel = clave(d) === clave(dia);
            const deshabilitado = fueraDeRango(d);
            return (
              <TouchableOpacity
                key={i}
                style={styles.celda}
                disabled={deshabilitado}
                onPress={() => setDia(d)}
                activeOpacity={0.7}
              >
                <View style={[styles.circulo, sel && styles.circuloSel]}>
                  <Text style={[styles.numero, sel && styles.numeroSel, deshabilitado && styles.numeroOff]}>
                    {d.getDate()}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {conHora ? (
        <View style={styles.tarjeta}>
          <Text style={styles.etiqueta}>Hora</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {HORAS.map((h) => (
              <TouchableOpacity
                key={h}
                style={[styles.chip, hora === h && styles.chipSel]}
                onPress={() => setHora(h)}
              >
                <Text style={[styles.chipTexto, hora === h && styles.chipTextoSel]}>
                  {h % 12 === 0 ? 12 : h % 12} {h >= 12 ? 'pm' : 'am'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={[styles.etiqueta, { marginTop: spacing.md }]}>Minutos</Text>
          <View style={{ flexDirection: 'row' }}>
            {MINUTOS.map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.chip, minuto === m && styles.chipSel]}
                onPress={() => setMinuto(m)}
              >
                <Text style={[styles.chipTexto, minuto === m && styles.chipTextoSel]}>
                  :{String(m).padStart(2, '0')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : null}

      <Button title="Confirmar" icon={<Text style={{ color: colors.white }}>✓</Text>} onPress={confirmar} />
    </ModalBase>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  navegacion: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  botonNav: {
    width: 34,
    height: 34,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 2,
  },
  textoNav: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  mes: {
    flex: 1,
    textAlign: 'center',
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    fontSize: typography.fontSizes.md,
  },
  semana: {
    flexDirection: 'row',
  },
  diaSemana: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: typography.fontSizes.xs,
    fontWeight: '600',
    marginBottom: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  celda: {
    width: `${100 / 7}%`,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circulo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circuloSel: {
    backgroundColor: colors.primary,
  },
  numero: {
    color: colors.textPrimary,
    fontSize: typography.fontSizes.sm,
  },
  numeroSel: {
    color: colors.white,
    fontWeight: '700',
  },
  numeroOff: {
    color: colors.border,
  },
  etiqueta: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semiBold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
    backgroundColor: colors.white,
  },
  chipSel: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipTexto: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.sm,
    fontWeight: '600',
  },
  chipTextoSel: {
    color: colors.white,
  },
});
