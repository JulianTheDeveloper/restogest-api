const categoriaRepo = require('../repositories/categoria.repository');
const AppError = require('../utils/app-error');

/** @param {object} datos @param {number|null} idExcluir */
async function validar(datos, idExcluir) {
  const repetida = await categoriaRepo.buscarPorNombre(datos.nombre, idExcluir);
  if (repetida) {
    throw new AppError('Ya existe una categoría con ese nombre', 409, {
      campo: 'nombre',
      detalles: { nombre: 'Ya existe una categoría con ese nombre' }
    });
  }
}

async function listar() {
  return categoriaRepo.listar();
}

async function obtener(id) {
  const categoria = await categoriaRepo.buscarPorId(id);
  if (!categoria) throw new AppError('Categoría no encontrada', 404);
  return categoria;
}

/** @param {{ nombre: string, descripcion: string }} datos */
async function crear(datos) {
  await validar(datos, null);
  const id = await categoriaRepo.insertar(datos);
  return { mensaje: 'Categoría creada', id_categoria: id, categoria: await obtener(id) };
}

/** @param {number} id @param {{ nombre: string, descripcion: string }} datos */
async function actualizar(id, datos) {
  await obtener(id);
  await validar(datos, id);
  await categoriaRepo.actualizar(id, datos);
  return { mensaje: 'Categoría actualizada', categoria: await obtener(id) };
}

/** @param {number} id */
async function eliminar(id) {
  await obtener(id);
  const productos = await categoriaRepo.contarProductos(id);
  if (productos > 0) {
    throw new AppError('No se puede eliminar: hay productos en esta categoría', 409);
  }
  await categoriaRepo.eliminar(id);
  return { mensaje: 'Categoría eliminada' };
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
