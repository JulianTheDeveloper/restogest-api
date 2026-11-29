const jwt = require('jsonwebtoken');

/**
 * Firma un token de prueba con el secreto del entorno de Jest.
 * @param {string} rol
 * @param {object} [extras]
 * @returns {string}
 */
function tokenDe(rol, extras = {}) {
  return jwt.sign(
    {
      id_usuario: extras.id_usuario || 1,
      correo: extras.correo || `${rol}@restogest.com`,
      rol,
      nombre: extras.nombre || 'Usuario de prueba'
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

module.exports = { tokenDe };
