const rolRepo = require('../repositories/rol.repository');

/** Lista los roles para el formulario de ingreso y el de usuarios. */
async function listar() {
  return rolRepo.listar();
}

module.exports = { listar };
