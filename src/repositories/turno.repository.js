const db = require('../config/db');

const SELECT = `SELECT t.id_turno, t.id_usuario, t.fecha, t.hora_inicio, t.hora_fin,
  TRIM(CONCAT(u.nombres, ' ', IFNULL(u.apellidos, ''))) AS empleado
  FROM turnos t
  JOIN usuarios u ON u.id_usuario = t.id_usuario`;

async function listar() {
  return db.query(`${SELECT} ORDER BY t.fecha DESC, t.hora_inicio`);
}

/** @param {number} id */
async function buscarPorId(id) {
  const filas = await db.query(`${SELECT} WHERE t.id_turno = ?`, [id]);
  return filas[0] || null;
}

/** @param {{ idUsuario: number, fecha: string, horaInicio: string, horaFin: string }} datos */
async function insertar(datos) {
  const resultado = await db.query(
    'INSERT INTO turnos (id_usuario, fecha, hora_inicio, hora_fin) VALUES (?, ?, ?, ?)',
    [datos.idUsuario, datos.fecha, datos.horaInicio, datos.horaFin]
  );
  return resultado.insertId;
}

/** @param {number} id @param {{ idUsuario: number, fecha: string, horaInicio: string, horaFin: string }} datos */
async function actualizar(id, datos) {
  const resultado = await db.query(
    'UPDATE turnos SET id_usuario = ?, fecha = ?, hora_inicio = ?, hora_fin = ? WHERE id_turno = ?',
    [datos.idUsuario, datos.fecha, datos.horaInicio, datos.horaFin, id]
  );
  return resultado.affectedRows;
}

/** @param {number} id */
async function eliminar(id) {
  const resultado = await db.query('DELETE FROM turnos WHERE id_turno = ?', [id]);
  return resultado.affectedRows;
}

module.exports = { listar, buscarPorId, insertar, actualizar, eliminar };
