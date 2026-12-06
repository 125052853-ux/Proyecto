import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { globalStyles } from '../../styles/globalStyles';
import { colors, spacing, borderRadius, typography } from '../../styles/theme';
import Header from '../../components/Header';
import CategoryIcon from '../../components/CategoryIcon';
import ModalBase from '../../components/ModalBase';
import Input from '../../components/Input';
import Button from '../../components/Button';
import SelectModal from '../../components/SelectModal';
import DatePickerModal from '../../components/DatePickerModal';
import { useAuth } from '../../context/AuthContext';
import { listarCategorias } from '../../services/catalogo';
import {
  listarCursos,
  crearCurso,
  inscribirse,
  cancelarInscripcion,
  finalizarCurso,
  cancelarCurso,
} from '../../services/cursos';
import { estiloCategoria, opcionPorTipo } from '../../utils/categorias';
import { fechaPunto, fechaLarga, nombreCorto, hoyISO, textoCreditos } from '../../utils/formato';
import { avisar, confirmar, ejecutar } from '../../utils/dialogos';

export default function CursosScreen() {
  const { usuario, esInvitado, cerrarSesion } = useAuth();
  const [busqueda, setBusqueda] = useState('');
  const [filtroSel, setFiltroSel] = useState('Todos');
  const [filtros, setFiltros] = useState([{ id: 'todos', etiqueta: 'Todos' }]);
  const [categorias, setCategorias] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [creando, setCreando] = useState(false);
  const [form, setForm] = useState({});
  const [selector, setSelector] = useState(null);
  const [errorForm, setErrorForm] = useState('');

  const cargar = useCallback(async () => {
    const cats = await listarCategorias();
    setCategorias(cats);
    setFiltros([{ id: 'todos', etiqueta: 'Todos' }, { id: 'mios', etiqueta: 'Mis cursos' }, ...cats.map((c) => ({ id: c.id, etiqueta: c.nombre }))]);
    setCursos(await listarCursos(usuario?.id || 0));
  }, [usuario]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const pedirCuenta = async () => {
    const ok = await confirmar('Necesitas una cuenta', 'Inicia sesión o regístrate para inscribirte a cursos.', 'Iniciar sesión');
    if (ok) {
      await cerrarSesion();
      router.replace('/');
    }
  };

  const filtrados = cursos.filter((c) => {
    const okFiltro =
      filtroSel === 'Todos' ||
      (filtroSel === 'Mis cursos' ? c.instructor_id === usuario?.id || !!c.mi_inscripcion : c.categoria === filtroSel);
    const okTexto = c.titulo.toLowerCase().includes(busqueda.toLowerCase());
    return okFiltro && okTexto;
  });

  const inscribir = async (curso) => {
    if (esInvitado) return pedirCuenta();
    const ok = await confirmar(
      'Inscribirme',
      `"${curso.titulo}" (${fechaLarga(curso.fecha_hora)}). Se apartarán ${textoCreditos(curso.duracion_horas)} que se transferirán al instructor cuando finalice el curso.`,
      'Inscribirme'
    );
    if (!ok) return;
    const r = await ejecutar(() => inscribirse(usuario.id, curso.id), '¡Inscripción realizada!');
    if (r.ok) cargar();
  };

  const accionInscrito = async (curso) => {
    const ok = await confirmar(
      'Cancelar inscripción',
      `¿Cancelar tu inscripción a "${curso.titulo}"? Se te devolverán ${textoCreditos(curso.duracion_horas)}.`,
      'Cancelar inscripción',
      true
    );
    if (!ok) return;
    const r = await ejecutar(() => cancelarInscripcion(usuario.id, curso.id), 'Inscripción cancelada.');
    if (r.ok) cargar();
  };

  const accionInstructor = async (curso, accion) => {
    if (accion === 'finalizar') {
      const ok = await confirmar(
        'Finalizar curso',
        `Confirma que impartiste "${curso.titulo}". Recibirás ${textoCreditos(curso.duracion_horas * (curso.inscritos || 0))}.`,
        'Finalizar'
      );
      if (!ok) return;
      const r = await ejecutar(() => finalizarCurso(usuario.id, curso.id));
      if (r.ok) {
        avisar('Curso finalizado', `Recibiste ${textoCreditos(r.valor)}.`);
        cargar();
      }
    } else {
      const ok = await confirmar('Cancelar curso', 'Se devolverán los créditos a todos los inscritos.', 'Cancelar curso', true);
      if (!ok) return;
      const r = await ejecutar(() => cancelarCurso(usuario.id, curso.id), 'Curso cancelado.');
      if (r.ok) cargar();
    }
  };

  const abrirCrear = () => {
    setForm({ titulo: '', descripcion: '', categoriaId: null, fechaHora: null, duracion: 2, cupo: 10 });
    setErrorForm('');
    setCreando(true);
  };

  const guardarCurso = async () => {
    try {
      await crearCurso(usuario.id, form);
      setCreando(false);
      cargar();
      avisar('Curso publicado', 'Tu curso ya aparece en la lista para que otros se inscriban.');
    } catch (e) {
      setErrorForm(e.message);
    }
  };

  const categoriaForm = categorias.find((c) => c.id === form.categoriaId);

  const Contador = ({ etiqueta, valor, min, max, onCambio }) => (
    <View style={extra.contador}>
      <Text style={extra.etiqueta}>{etiqueta}</Text>
      <View style={extra.controles}>
        <TouchableOpacity style={extra.botonContador} onPress={() => onCambio(Math.max(min, valor - 1))}>
          <Text style={extra.textoBotonContador}>−</Text>
        </TouchableOpacity>
        <Text style={extra.valorContador}>{valor}</Text>
        <TouchableOpacity style={extra.botonContador} onPress={() => onCambio(Math.min(max, valor + 1))}>
          <Text style={extra.textoBotonContador}>＋</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={globalStyles.screenContainer}>
      <Header
        title="Cursos"
        subtitle="Aprende en vivo con otros participantes"
        showBack={true}
      />

      <View style={estilos.cuerpo}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
        >
          <View style={estilos.barraBusqueda}>
            <Text style={estilos.iconoBusqueda}>🔍</Text>
            <TextInput
              style={estilos.entradaBusqueda}
              placeholder="Buscar cursos..."
              placeholderTextColor={colors.textMuted}
              value={busqueda}
              onChangeText={setBusqueda}
            />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={estilos.filaFiltros}>
              {filtros
                .filter((f) => !(esInvitado && f.id === 'mios'))
                .map((filtro) => {
                  const seleccionado = filtroSel === filtro.etiqueta;
                  return (
                    <TouchableOpacity
                      key={filtro.id}
                      style={[
                        estilos.filtro,
                        seleccionado && estilos.filtroSeleccionado,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => setFiltroSel(filtro.etiqueta)}
                    >
                      <Text
                        style={[
                          estilos.textoFiltro,
                          seleccionado && estilos.textoFiltroSeleccionado,
                        ]}
                      >
                        {filtro.etiqueta}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
            </View>
          </ScrollView>

          {!esInvitado ? (
            <Button
              title="Crear curso"
              icon={<Text style={{ color: colors.white, fontSize: 16 }}>＋</Text>}
              style={{ marginBottom: spacing.md }}
              onPress={abrirCrear}
            />
          ) : null}

          {filtrados.length === 0 ? (
            <Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: spacing.lg }}>
              No hay cursos programados con esos filtros.
            </Text>
          ) : null}

          {filtrados.map((curso) => {
            const est = estiloCategoria(curso.tipo);
            const estaLleno = curso.inscritos >= curso.cupo_max;
            const soyInstructor = curso.instructor_id === usuario?.id;
            const inscrito = curso.mi_inscripcion === 'Inscrito';
            const programado = curso.estado === 'Programado';
            return (
              <View key={curso.id} style={estilos.tarjetaCurso}>
                <View style={estilos.filaSuperiorTarjeta}>
                  <CategoryIcon type={curso.tipo} size={48} />

                  <View style={estilos.detallesCurso}>
                    <Text style={estilos.tituloCurso}>{curso.titulo}</Text>
                    <View
                      style={[
                        estilos.etiquetaCategoria,
                        { backgroundColor: est.fondoEtiqueta },
                      ]}
                    >
                      <Text
                        style={[
                          estilos.textoEtiquetaCategoria,
                          { color: est.colorEtiqueta },
                        ]}
                      >
                        {curso.categoria} · {curso.duracion_horas} h
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      estilos.insigniaCupo,
                      estaLleno || !programado
                        ? estilos.insigniaCupoLleno
                        : estilos.insigniaCupoDisponible,
                    ]}
                  >
                    <Text
                      style={[
                        estilos.textoCupo,
                        estaLleno || !programado
                          ? estilos.textoCupoLleno
                          : estilos.textoCupoDisponible,
                      ]}
                    >
                      {programado ? `Cupo ${curso.inscritos}/${curso.cupo_max}` : curso.estado}
                    </Text>
                  </View>
                </View>

                {curso.descripcion ? <Text style={extra.descripcion}>{curso.descripcion}</Text> : null}

                <View style={estilos.filaInferiorTarjeta}>
                  <View style={estilos.grupoMeta}>
                    <View style={estilos.filaInstructor}>
                      <Text style={{ fontSize: 12, marginRight: 4 }}>👤</Text>
                      <Text style={estilos.nombreInstructor}>
                        {soyInstructor ? 'Tú impartes' : nombreCorto(curso.instructor)}
                      </Text>
                    </View>
                    <Text style={estilos.textoFechaHora}>📅 {fechaPunto(curso.fecha_hora)}</Text>
                  </View>

                  {!programado ? (
                    <View style={estilos.botonLleno}>
                      <Text style={estilos.textoBotonLleno}>
                        {curso.mi_inscripcion === 'Completada' ? 'Tomado ✓' : curso.estado}
                      </Text>
                    </View>
                  ) : soyInstructor ? (
                    <View style={{ flexDirection: 'row' }}>
                      <TouchableOpacity
                        style={[estilos.botonLleno, { marginRight: 6 }]}
                        onPress={() => accionInstructor(curso, 'cancelar')}
                      >
                        <Text style={estilos.textoBotonLleno}>Cancelar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={estilos.botonInscribir}
                        activeOpacity={0.8}
                        onPress={() => accionInstructor(curso, 'finalizar')}
                      >
                        <Text style={estilos.textoBotonInscribir}>Finalizar</Text>
                      </TouchableOpacity>
                    </View>
                  ) : inscrito ? (
                    <TouchableOpacity style={extra.botonInscrito} onPress={() => accionInscrito(curso)}>
                      <Text style={extra.textoInscrito}>Inscrito ✓</Text>
                    </TouchableOpacity>
                  ) : estaLleno ? (
                    <View style={estilos.botonLleno}>
                      <Text style={estilos.textoBotonLleno}>Cupo lleno</Text>
                    </View>
                  ) : (
                    <TouchableOpacity style={estilos.botonInscribir} activeOpacity={0.8} onPress={() => inscribir(curso)}>
                      <Text style={estilos.textoBotonInscribir}>Inscribirme</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>

      <ModalBase visible={creando} titulo="Crear curso" subtitulo="Imparte un curso grupal en vivo" onClose={() => setCreando(false)}>
        <Input
          label="Título del curso"
          placeholder="Ej. Excel desde cero"
          value={form.titulo}
          onChangeText={(t) => setForm({ ...form, titulo: t })}
          maxLength={80}
        />
        <Input
          label="Descripción (opcional)"
          placeholder="¿Qué aprenderán los participantes?"
          value={form.descripcion}
          onChangeText={(t) => setForm({ ...form, descripcion: t })}
          multiline
          charLimit={200}
        />
        <Text style={extra.etiqueta}>Categoría</Text>
        <TouchableOpacity style={extra.selector} onPress={() => setSelector('categoria')}>
          <Text style={categoriaForm ? extra.selectorTexto : extra.selectorVacio}>
            {categoriaForm ? `${opcionPorTipo(categoriaForm.tipo).emoji} ${categoriaForm.nombre}` : 'Selecciona una categoría'}
          </Text>
          <Text>▾</Text>
        </TouchableOpacity>
        <Text style={extra.etiqueta}>Fecha y hora</Text>
        <TouchableOpacity style={extra.selector} onPress={() => setSelector('fecha')}>
          <Text style={form.fechaHora ? extra.selectorTexto : extra.selectorVacio}>
            {form.fechaHora ? fechaLarga(form.fechaHora) : 'Selecciona fecha y hora'}
          </Text>
          <Text>📅</Text>
        </TouchableOpacity>
        {Contador({ etiqueta: 'Duración (horas)', valor: form.duracion || 1, min: 1, max: 8, onCambio: (v) => setForm({ ...form, duracion: v }) })}
        {Contador({ etiqueta: 'Cupo máximo', valor: form.cupo || 2, min: 2, max: 50, onCambio: (v) => setForm({ ...form, cupo: v }) })}
        <Text style={extra.aviso}>
          Cada participante inscrito aporta {textoCreditos(form.duracion || 1)}. Los recibirás al finalizar el curso.
        </Text>
        {errorForm ? <Text style={extra.error}>{errorForm}</Text> : null}
        <Button title="Publicar curso" onPress={guardarCurso} />
      </ModalBase>

      <SelectModal
        visible={selector === 'categoria'}
        titulo="Categoría"
        opciones={categorias.map((c) => ({ valor: c.id, etiqueta: c.nombre, icono: opcionPorTipo(c.tipo).emoji }))}
        seleccionado={form.categoriaId}
        onSelect={(v) => setForm((f) => ({ ...f, categoriaId: v }))}
        onClose={() => setSelector(null)}
      />
      <DatePickerModal
        visible={selector === 'fecha'}
        titulo="Fecha del curso"
        valor={form.fechaHora}
        conHora
        minimo={hoyISO()}
        onConfirm={(v) => setForm((f) => ({ ...f, fechaHora: v }))}
        onClose={() => setSelector(null)}
      />
    </View>
  );
}

const extra = StyleSheet.create({
  descripcion: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  botonInscrito: {
    backgroundColor: colors.accentGreenBg,
    borderRadius: borderRadius.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  textoInscrito: {
    color: '#065F46',
    fontWeight: '700',
    fontSize: typography.fontSizes.sm,
  },
  etiqueta: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semiBold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  selector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 50,
    marginBottom: spacing.lg,
  },
  selectorTexto: {
    color: colors.textPrimary,
    fontSize: typography.fontSizes.md,
  },
  selectorVacio: {
    color: colors.textMuted,
    fontSize: typography.fontSizes.md,
  },
  contador: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  controles: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  botonContador: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotonContador: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  valorContador: {
    width: 40,
    textAlign: 'center',
    fontSize: typography.fontSizes.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  aviso: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  error: {
    color: colors.dangerText,
    backgroundColor: colors.dangerBg,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 13,
  },
});

const estilos = StyleSheet.create({
  cuerpo: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  contenidoScroll: {
    paddingBottom: 24,
  },
  barraBusqueda: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 48,
    marginBottom: spacing.md,
  },
  iconoBusqueda: {
    fontSize: 16,
    color: colors.textMuted,
    marginRight: 8,
  },
  entradaBusqueda: {
    flex: 1,
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
  },
  filaFiltros: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  filtro: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  filtroSeleccionado: {
    backgroundColor: '#DCE6F8',
    borderColor: '#B8CDF0',
  },
  textoFiltro: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  textoFiltroSeleccionado: {
    color: colors.primary,
    fontWeight: typography.fontWeights.bold,
  },
  tarjetaCurso: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  filaSuperiorTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detallesCurso: {
    flex: 1,
    marginLeft: spacing.md,
  },
  tituloCurso: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  etiquetaCategoria: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    marginTop: 4,
  },
  textoEtiquetaCategoria: {
    fontSize: 10,
    fontWeight: typography.fontWeights.semiBold,
  },
  insigniaCupo: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  insigniaCupoDisponible: {
    backgroundColor: '#DCFCE7',
  },
  textoCupoDisponible: {
    color: '#15803D',
    fontSize: 10,
    fontWeight: typography.fontWeights.semiBold,
  },
  insigniaCupoLleno: {
    backgroundColor: '#FCE7F3',
  },
  textoCupoLleno: {
    color: '#BE123C',
    fontSize: 10,
    fontWeight: typography.fontWeights.semiBold,
  },
  filaInferiorTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.xs,
  },
  grupoMeta: {
    flex: 1,
  },
  filaInstructor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nombreInstructor: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  textoFechaHora: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  botonInscribir: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
  },
  textoBotonInscribir: {
    color: colors.white,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
  },
  botonLleno: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
  },
  textoBotonLleno: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.medium,
  },
});
