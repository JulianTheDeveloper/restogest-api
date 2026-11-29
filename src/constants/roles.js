/** Código interno del JWT y nombre que muestra la interfaz. */
const ROLES = {
  admin: 'Administrador',
  mesero: 'Mesero',
  cocina: 'Cocina',
  cajero: 'Cajero'
};

/**
 * Acepta el código (`admin`) o el nombre visible (`Administrador`).
 * @param {string} valor
 * @returns {string|null}
 */
function codigoDeRol(valor) {
  const limpio = String(valor || '')
    .trim()
    .toLowerCase();
  if (Object.prototype.hasOwnProperty.call(ROLES, limpio)) return limpio;
  const encontrado = Object.entries(ROLES).find(([, nombre]) => nombre.toLowerCase() === limpio);
  return encontrado ? encontrado[0] : null;
}

/**
 * @param {string} codigo
 * @returns {string}
 */
function nombreDeRol(codigo) {
  return ROLES[codigo] || codigo;
}

module.exports = { ROLES, codigoDeRol, nombreDeRol };
