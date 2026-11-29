const turnoRepo = require('../repositories/turno.repository');
const usuarioRepo = require('../repositories/usuario.repository');
const AppError = require('../utils/app-error');
const { horaCorta } = require('../utils/presentar');

/**
 * @param {object} fila
 */
function presentar(fila) {
  const fecha = fila.fecha instanceof Date ? fila.fecha.toISOString().slice(0, 10) : String(fila.fecha).slice(0, 10);
  return {
    id_turno: fila.id_turno,
    id_usuario: fila.id_usuario,
    fecha,
    hora_inicio: horaCorta(fila.hora_inicio),
    hora_fin: horaCorta(fila.hora_fin),
    empleado: fila.empleado
  };
}

/**
 * @param {{ id_usuario: number, fecha: string, hora_inicio: string, hora_fin: string }} datos
 */
async function validar(datos) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha)) {
    throw new AppError('La fecha no es válida', 400, { campo: 'fecha' });
  }
  if (!/^\d{2}:\d{2}$/.test(datos.hora_inicio) || !/^\d{2}:\d{2}$/.test(datos.hora_fin)) {
    throw new AppError('La hora no es válida', 400, { campo: 'hora_inicio' });
  }
  if (datos.hora_fin <= datos.hora_inicio) {
    throw new AppError('La hora de fin debe ser posterior a la hora de inicio', 400, {
      campo: 'hora_fin',
      detalles: { hora_fin: 'La hora de fin debe ser posterior a la hora de inicio' }
    });
  }
  const usuario = await usuarioRepo.buscarPorId(datos.id_usuario);
  if (!usuario) {
    throw new AppError('El empleado no existe', 400, {
      campo: 'usuario_id',
      detalles: { usuario_id: 'El empleado no existe' }
    });
  }
}

function aDatos(datos) {
  return {
    idUsuario: datos.id_usuario,
    fecha: datos.fecha,
    horaInicio: datos.hora_inicio,
    horaFin: datos.hora_fin
  };
}

async function listar() {
  const filas = await turnoRepo.listar();
  return filas.map(presentar);
}

async function obtener(id) {
  const fila = await turnoRepo.buscarPorId(id);
  if (!fila) throw new AppError('Turno no encontrado', 404);
  return presentar(fila);
}

/** @param {object} datos */
async function crear(datos) {
  await validar(datos);
  const id = await turnoRepo.insertar(aDatos(datos));
  return { mensaje: 'Turno creado', id_turno: id, turno: await obtener(id) };
}

/** @param {number} id @param {object} datos */
async function actualizar(id, datos) {
  await obtener(id);
  await validar(datos);
  await turnoRepo.actualizar(id, aDatos(datos));
  return { mensaje: 'Turno actualizado', turno: await obtener(id) };
}

/** @param {number} id */
async function eliminar(id) {
  await obtener(id);
  await turnoRepo.eliminar(id);
  return { mensaje: 'Turno eliminado' };
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
