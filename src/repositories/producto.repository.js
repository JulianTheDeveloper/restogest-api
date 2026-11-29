const db = require('../config/db');

const SELECT = `SELECT p.id_producto, p.id_categoria, p.nombre, p.descripcion, p.precio,
  p.disponible, p.imagen, c.nombre AS categoria
  FROM productos p
  LEFT JOIN categorias c ON c.id_categoria = p.id_categoria`;

/** @param {Function} [queryFn] */
async function listar(queryFn = db.query) {
  return queryFn(`${SELECT} ORDER BY p.id_producto`);
}

/**
 * @param {number} id
 * @param {Function} [queryFn]
 */
async function buscarPorId(id, queryFn = db.query) {
  const filas = await queryFn(`${SELECT} WHERE p.id_producto = ?`, [id]);
  return filas[0] || null;
}

/**
 * @param {string} nombre
 * @param {number|null} [idExcluir]
 */
async function buscarPorNombre(nombre, idExcluir = null) {
  const filas = await db.query(
    `SELECT id_producto FROM productos
     WHERE LOWER(nombre) = LOWER(?) AND (? IS NULL OR id_producto <> ?) LIMIT 1`,
    [nombre, idExcluir, idExcluir]
  );
  return filas[0] || null;
}

/**
 * @param {object} datos
 * @param {Function} [queryFn]
 */
async function insertar(datos, queryFn = db.query) {
  const resultado = await queryFn(
    `INSERT INTO productos (id_categoria, nombre, descripcion, precio, disponible, imagen)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      datos.idCategoria,
      datos.nombre,
      datos.descripcion,
      datos.precio,
      datos.disponible ? 1 : 0,
      datos.imagen
    ]
  );
  return resultado.insertId;
}

/** @param {number} id @param {object} datos */
async function actualizar(id, datos) {
  const resultado = await db.query(
    `UPDATE productos
     SET id_categoria = ?, nombre = ?, descripcion = ?, precio = ?, disponible = ?, imagen = ?
     WHERE id_producto = ?`,
    [
      datos.idCategoria,
      datos.nombre,
      datos.descripcion,
      datos.precio,
      datos.disponible ? 1 : 0,
      datos.imagen,
      id
    ]
  );
  return resultado.affectedRows;
}

/**
 * @param {number} id
 * @param {Function} [queryFn]
 */
async function eliminar(id, queryFn = db.query) {
  const resultado = await queryFn('DELETE FROM productos WHERE id_producto = ?', [id]);
  return resultado.affectedRows;
}

/** @param {number} id */
async function contarEnPedidos(id) {
  const filas = await db.query(
    'SELECT COUNT(*) AS total FROM detalle_pedido WHERE id_producto = ?',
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
  contarEnPedidos
};
