
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  iniciarSesion as iniciarSesionSrv,
  verificarPinAcceso,
  guardarSesion,
  leerSesion,
  borrarSesion,
} from '../services/auth';
import { obtenerUsuario } from '../services/usuarios';
import { registrarBitacora } from '../services/actividad';

const AuthContext = createContext(null);

export const INVITADO = { id: null, nombre: 'Invitado', rol: 'Invitado', invitado: true, permisos: {} };

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [pendientePin, setPendientePin] = useState(null); // { usuarioId, recordar }

  useEffect(() => {
    (async () => {
      try {
        const u = await leerSesion();
        if (u) setUsuario(u);
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  const iniciarSesion = useCallback(async (correo, contrasena, recordar) => {
    const r = await iniciarSesionSrv(correo, contrasena);
    if (r.requierePin) {
      setPendientePin({ usuarioId: r.usuarioId, recordar });
      return { requierePin: true };
    }
    if (recordar) await guardarSesion(r.usuario.id);
    else await borrarSesion();
    setUsuario(r.usuario);
    return { requierePin: false, usuario: r.usuario };
  }, []);

  const confirmarPin = useCallback(
    async (pin) => {
      if (!pendientePin) throw new Error('No hay un inicio de sesión pendiente.');
      const u = await verificarPinAcceso(pendientePin.usuarioId, pin);
      if (pendientePin.recordar) await guardarSesion(u.id);
      else await borrarSesion();
      setPendientePin(null);
      setUsuario(u);
      return u;
    },
    [pendientePin]
  );

  const cancelarPin = useCallback(() => setPendientePin(null), []);

  const entrarComoInvitado = useCallback(async () => {
    await borrarSesion();
    setUsuario(INVITADO);
  }, []);

  const cerrarSesion = useCallback(async () => {
    if (usuario?.id) await registrarBitacora(usuario.id, 'Cierre de sesión', '');
    await borrarSesion();
    setUsuario(null);
  }, [usuario]);

  /** Vuelve a leer el usuario desde la BD (después de editar perfil, permisos, etc.). */
  const refrescarUsuario = useCallback(async () => {
    if (!usuario?.id) return null;
    const u = await obtenerUsuario(usuario.id);
    if (!u || !u.activo) {
      await borrarSesion();
      setUsuario(null);
      return null;
    }
    setUsuario(u);
    return u;
  }, [usuario]);

  const valor = useMemo(
    () => ({
      usuario,
      cargando,
      esInvitado: !!usuario?.invitado,
      pendientePin: !!pendientePin,
      iniciarSesion,
      confirmarPin,
      cancelarPin,
      entrarComoInvitado,
      cerrarSesion,
      refrescarUsuario,
    }),
    [usuario, cargando, pendientePin, iniciarSesion, confirmarPin, cancelarPin, entrarComoInvitado, cerrarSesion, refrescarUsuario]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
