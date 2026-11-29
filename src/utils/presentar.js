/**
 * Convierte una fecha de MySQL (texto o Date) a ISO, y deja las fechas
 * de calendario (YYYY-MM-DD) tal cual para no correrlas de día.
 * @param {string|Date|null|undefined} valor
 * @returns {string|null}
 */
function fechaIso(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor.toISOString();
  const texto = String(valor);
  if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) return texto;
  const normalizada = texto.includes('T') ? texto : texto.replace(' ', 'T');
  const fecha = new Date(normalizada);
  return Number.isNaN(fecha.getTime()) ? texto : fecha.toISOString();
}

/**
 * Deja una hora TIME de MySQL en HH:MM.
 * @param {string|null|undefined} valor
 * @returns {string}
 */
function horaCorta(valor) {
  if (!valor) return '';
  return String(valor).slice(0, 5);
}

/**
 * @param {{ nombres?: string, apellidos?: string }} fila
 * @returns {string}
 */
function nombreCompleto(fila) {
  return [fila.nombres, fila.apellidos].filter(Boolean).join(' ').trim();
}

/**
 * Separa "Laura Gómez" en nombres y apellidos. El último término es el apellido.
 * @param {string} nombre
 * @returns {{ nombres: string, apellidos: string }}
 */
function partirNombre(nombre) {
  const partes = String(nombre || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!partes.length) return { nombres: '', apellidos: '' };
  if (partes.length === 1) return { nombres: partes[0], apellidos: '' };
  return { nombres: partes.slice(0, -1).join(' '), apellidos: partes[partes.length - 1] };
}

module.exports = { fechaIso, horaCorta, nombreCompleto, partirNombre };
