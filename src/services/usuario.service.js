const bcrypt = require('bcryptjs');
const usuarioRepo = require('../repositories/usuario.repository');
const rolRepo = require('../repositories/rol.repository');
const AppError = require('../utils/app-error');
const { nombreCompleto, partirNombre, fechaIso } = require('../utils/presentar');

const CLAVE_INICIAL = process.env.CLAVE_INICIAL || '123456';

/**
 * @param {object} fila
 */
function presentar(fila) {
  return {
    id_usuario: fila.id_usuario,
    id_rol: fila.id_rol,
    nombres: fila.nombres,
    apellidos: fila.apellidos || '',
    nombre: nombreCompleto(fila),
    documento: fila.documento,
    correo: fila.correo,
    telefono: fila.telefono,
    estado: fila.estado,
    fecha_registro: fechaIso(fila.fecha_registro),
    rol: fila.rol_codigo,
    rol_nombre: fila.rol_nombre
  };
}

async function listar() {
  const filas = await usuarioRepo.listar();
  return filas.map(presentar);
}

async function obtener(id) {
  const fila = await usuarioRepo.buscarPorId(id);
  if (!fila) throw new AppError('Usuario no encontrado', 404);
  return presentar(fila);
}

/**
 * Arma la fila que se va a guardar. La contraseña inicial queda cifrada.
 * @param {object} datos
 * @param {number|null} idExcluir
 */
async function preparar(datos, idExcluir) {
  const rol = await rolRepo.buscarPorId(datos.id_rol);
  if (!rol) {
    throw new AppError('El rol no existe', 400, {
      campo: 'rol_id',
      detalles: { rol_id: 'El rol no existe' }
    });
  }
  const partes = partirNombre(datos.nombre);
  if (!partes.nombres) {
    throw new AppError('El nombre es obligatorio', 400, { campo: 'nombre' });
  }
  const correo = String(datos.correo).toLowerCase();
  if (await usuarioRepo.existeCorreo(correo, idExcluir)) {
    throw new AppError('Ya existe un usuario con ese correo', 409, {
      campo: 'correo',
      detalles: { correo: 'Ya existe un usuario con ese correo' }
    });
  }
  return {
    idRol: rol.id_rol,
    nombres: partes.nombres,
    apellidos: partes.apellidos,
    documento: datos.documento ? String(datos.documento).trim() : null,
    correo,
    telefono: datos.telefono,
    estado: datos.estado
  };
}

/** @param {object} datos */
async function crear(datos) {
  const preparado = await preparar(datos, null);
  const contrasena = await bcrypt.hash(CLAVE_INICIAL, 10);
  const id = await usuarioRepo.insertar({ ...preparado, contrasena });
  const usuario = await obtener(id);
  return {
    mensaje: 'Usuario creado con la contraseña inicial del sistema',
    id_usuario: id,
    usuario
  };
}

/** @param {number} id @param {object} datos */
async function actualizar(id, datos) {
  await obtener(id);
  const preparado = await preparar(datos, id);
  await usuarioRepo.actualizar(id, preparado);
  return { mensaje: 'Usuario actualizado', usuario: await obtener(id) };
}

/**
 * @param {number} id
 * @param {number} idSolicitante
 */
async function eliminar(id, idSolicitante) {
  await obtener(id);
  if (id === idSolicitante) {
    throw new AppError('No puedes eliminar tu propio usuario', 409);
  }
  const pedidos = await usuarioRepo.contarPedidos(id);
  const turnos = await usuarioRepo.contarTurnos(id);
  if (pedidos > 0 || turnos > 0) {
    throw new AppError('No se puede eliminar: el usuario tiene pedidos o turnos', 409);
  }
  await usuarioRepo.eliminar(id);
  return { mensaje: 'Usuario eliminado' };
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
