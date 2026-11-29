const db = require('../config/db');

const COLUMNAS = `u.id_usuario, u.id_rol, u.nombres, u.apellidos, u.documento, u.correo,
  u.telefono, u.estado, u.fecha_registro, r.codigo AS rol_codigo, r.nombre AS rol_nombre`;

const DESDE = `FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol`;

/** @param {string} correo */
async function buscarPorCorreo(correo) {
  const filas = await db.query(
    `SELECT ${COLUMNAS}, u.contrasena ${DESDE} WHERE u.correo = ? LIMIT 1`,
    [correo]
  );
  return filas[0] || null;
}

async function listar() {
  return db.query(`SELECT ${COLUMNAS} ${DESDE} ORDER BY u.id_usuario`);
}

/** @param {number} id */
async function buscarPorId(id) {
  const filas = await db.query(`SELECT ${COLUMNAS} ${DESDE} WHERE u.id_usuario = ?`, [id]);
  return filas[0] || null;
}

/**
 * @param {string} correo
 * @param {number|null} idExcluir
 */
async function existeCorreo(correo, idExcluir = null) {
  const filas = await db.query(
    'SELECT id_usuario FROM usuarios WHERE correo = ? AND (? IS NULL OR id_usuario <> ?) LIMIT 1',
    [correo, idExcluir, idExcluir]
  );
  return filas.length > 0;
}

/**
 * @param {object} datos
 * @param {Function} [queryFn]
 */
async function insertar(datos, queryFn = db.query) {
  const resultado = await queryFn(
    `INSERT INTO usuarios (id_rol, nombres, apellidos, documento, correo, telefono, contrasena, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      datos.idRol,
      datos.nombres,
      datos.apellidos,
      datos.documento,
      datos.correo,
      datos.telefono,
      datos.contrasena,
      datos.estado
    ]
  );
  return resultado.insertId;
}

/** @param {number} id @param {object} datos */
async function actualizar(id, datos) {
  const resultado = await db.query(
    `UPDATE usuarios
     SET id_rol = ?, nombres = ?, apellidos = ?, documento = ?, correo = ?, telefono = ?, estado = ?
     WHERE id_usuario = ?`,
    [
      datos.idRol,
      datos.nombres,
      datos.apellidos,
      datos.documento,
      datos.correo,
      datos.telefono,
      datos.estado,
      id
    ]
  );
  return resultado.affectedRows;
}

/** @param {number} id */
async function eliminar(id) {
  const resultado = await db.query('DELETE FROM usuarios WHERE id_usuario = ?', [id]);
  return resultado.affectedRows;
}

/** @param {number} id */
async function contarPedidos(id) {
  const filas = await db.query(
    'SELECT COUNT(*) AS total FROM pedidos WHERE id_usuario = ?',
    [id]
  );
  return Number(filas[0].total);
}

/** @param {number} id */
async function contarTurnos(id) {
  const filas = await db.query('SELECT COUNT(*) AS total FROM turnos WHERE id_usuario = ?', [id]);
  return Number(filas[0].total);
}

module.exports = {
  buscarPorCorreo,
  listar,
  buscarPorId,
  existeCorreo,
  insertar,
  actualizar,
  eliminar,
  contarPedidos,
  contarTurnos
};
