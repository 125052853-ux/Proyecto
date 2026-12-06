/**
 * Alertas y confirmaciones que funcionan igual en Android, iOS y web.
 */
import { Alert, Platform } from 'react-native';

export function avisar(titulo, mensaje = '', alCerrar) {
  if (Platform.OS === 'web') {
    window.alert(mensaje ? `${titulo}\n\n${mensaje}` : titulo);
    if (alCerrar) alCerrar();
    return;
  }
  Alert.alert(titulo, mensaje, [{ text: 'Aceptar', onPress: alCerrar }], { cancelable: !alCerrar });
}

export function confirmar(titulo, mensaje, textoConfirmar = 'Confirmar', destructivo = false) {
  return new Promise((resolve) => {
    if (Platform.OS === 'web') {
      resolve(window.confirm(`${titulo}\n\n${mensaje}`));
      return;
    }
    Alert.alert(
      titulo,
      mensaje,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        {
          text: textoConfirmar,
          style: destructivo ? 'destructive' : 'default',
          onPress: () => resolve(true),
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}

/** Ejecuta una operación de negocio y muestra el error si lo hay. */
export async function ejecutar(operacion, mensajeExito) {
  try {
    const r = await operacion();
    if (mensajeExito) avisar('Listo', mensajeExito);
    return { ok: true, valor: r };
  } catch (e) {
    avisar('No se pudo completar', e?.message || 'Ocurrió un error inesperado.');
    return { ok: false, error: e };
  }
}
