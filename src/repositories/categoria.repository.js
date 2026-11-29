const db = require('../config/db');

async function listar() {
  return db.query('SELECT id_categoria, nombre, descripcion FROM categorias ORDER BY id_categoria');
}

/** @param {number} id */
async function buscarPorId(id) {
  const filas = await db.query(
    'SELECT id_categoria, nombre, descripcion FROM categorias WHERE id_categoria = ?',
    [id]
  );
  return filas[0] || null;
}

/**
 * @param {string} nombre
 * @param {number|null} [idExcluir]
 */
async function buscarPorNombre(nombre, idExcluir = null) {
  const filas = await db.query(
    `SELECT id_categoria FROM categorias
     WHERE LOWER(nombre) = LOWER(?) AND (? IS NULL OR id_categoria <> ?) LIMIT 1`,
    [nombre, idExcluir, idExcluir]
  );
  return filas[0] || null;
}

/** @param {{ nombre: string, descripcion: string }} datos */
async function insertar(datos) {
  const resultado = await db.query(
    'INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)',
    [datos.nombre, datos.descripcion]
  );
  return resultado.insertId;
}

/** @param {number} id @param {{ nombre: string, descripcion: string }} datos */
async function actualizar(id, datos) {
  const resultado = await db.query(
    'UPDATE categorias SET nombre = ?, descripcion = ? WHERE id_categoria = ?',
    [datos.nombre, datos.descripcion, id]
  );
  return resultado.affectedRows;
}

/** @param {number} id */
async function eliminar(id) {
  const resultado = await db.query('DELETE FROM categorias WHERE id_categoria = ?', [id]);
  return resultado.affectedRows;
}

/** @param {number} id */
async function contarProductos(id) {
  const filas = await db.query(
    'SELECT COUNT(*) AS total FROM productos WHERE id_categoria = ?',
    [id]
  );
  return Number(filas[0].total);
}

module.exports = {
  listar,
  buscarPorId,
  buscarPorNombre,
  insertar,
  actualizar,
  eliminar,
  contarProductos
};
