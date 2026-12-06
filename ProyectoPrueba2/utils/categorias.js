/**
 * Paleta visual de las categorías (mismos colores que usan las interfaces del diseño).
*/

export const OPCIONES_ICONO = [
  { id: '1', tipo: 'tech', emoji: '💻', bg: '#DCE6F8' },
  { id: '2', tipo: 'languages', emoji: '💬', bg: '#D1FAE5' },
  { id: '3', tipo: 'design', emoji: '🎨', bg: '#FEF3C7' },
  { id: '4', tipo: 'education', emoji: '📖', bg: '#EDE9FE' },
  { id: '5', tipo: 'music', emoji: '🎵', bg: '#FCE7F3' },
];

const ESTILOS = {
  tech: {
    pillBg: '#E0E7FF', pillColor: '#3730A3',
    fondoEtiqueta: '#EDE9FE', colorEtiqueta: '#6D28D9',
    ionicon: 'laptop', iconColor: '#4840A9', iconBg: '#EAE7FC',
  },
  languages: {
    pillBg: '#DCFCE7', pillColor: '#166534',
    fondoEtiqueta: '#DCFCE7', colorEtiqueta: '#166534',
    ionicon: 'chatbubble', iconColor: '#269F62', iconBg: '#DFF4E9',
  },
  design: {
    pillBg: '#FFEDD5', pillColor: '#9A3412',
    fondoEtiqueta: '#FEF3C7', colorEtiqueta: '#92400E',
    ionicon: 'color-palette', iconColor: '#E84458', iconBg: '#FCE5E8',
  },
  education: {
    pillBg: '#EDE9FE', pillColor: '#6B21A8',
    fondoEtiqueta: '#EDE9FE', colorEtiqueta: '#6B21A8',
    ionicon: 'book', iconColor: '#F08B19', iconBg: '#FFF0DC',
  },
  music: {
    pillBg: '#FCE7F3', pillColor: '#9D174D',
    fondoEtiqueta: '#FCE7F3', colorEtiqueta: '#9D174D',
    ionicon: 'musical-notes', iconColor: '#DB2777', iconBg: '#FCE7F3',
  },
};

export function estiloCategoria(tipo) {
  return ESTILOS[tipo] || ESTILOS.tech;
}

export function opcionPorTipo(tipo) {
  return OPCIONES_ICONO.find((o) => o.tipo === tipo) || OPCIONES_ICONO[0];
}

export function opcionPorId(id) {
  return OPCIONES_ICONO.find((o) => o.id === id) || OPCIONES_ICONO[0];
}
