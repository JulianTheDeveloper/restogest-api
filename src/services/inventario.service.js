const inventarioRepo = require('../repositories/inventario.repository');
const AppError = require('../utils/app-error');

/**
 * @param {object} fila
 */
function presentar(fila) {
  return {
    id_inventario: fila.id_inventario,
    id_producto: fila.id_producto,
    stock: Number(fila.stock),
    stock_minimo: Number(fila.stock_minimo),
    nombre: fila.nombre,
    imagen: fila.imagen || '🍽️',
    precio: Number(fila.precio)
  };
}

async function listar() {
  const filas = await inventarioRepo.listar();
  return filas.map(presentar);
}

async function obtener(id) {
  const fila = await inventarioRepo.buscarPorId(id);
  if (!fila) throw new AppError('Registro de inventario no encontrado', 404);
  return presentar(fila);
}

/**
 * @param {number} id
 * @param {{ stock: number, stock_minimo: number }} datos
 */
async function ajustar(id, datos) {
  await obtener(id);
  await inventarioRepo.actualizar(id, {
    stock: datos.stock,
    stockMinimo: datos.stock_minimo
  });
  return { mensaje: 'Inventario actualizado', inventario: await obtener(id) };
}

module.exports = { listar, obtener, ajustar };
