const db = require('../config/db');

/** @returns {Promise<{id_rol: number, codigo: string, nombre: string}[]>} */
async function listar() {
  return db.query('SELECT id_rol, codigo, nombre FROM roles ORDER BY id_rol');
}

/** @param {number} id */
async function buscarPorId(id) {
  const filas = await db.query('SELECT id_rol, codigo, nombre FROM roles WHERE id_rol = ?', [id]);
  return filas[0] || null;
}

module.exports = { listar, buscarPorId };
